import {
  SPECIALIZATIONS,
  SYMPTOMS,
  MEDICAL_SERVICES,
  HOSPITALS,
  DOCTORS,
  PATIENTS,
  DEMO_USERS,
} from '../data/seedData.js';
import {
  initNeo4j,
  isNeo4jConnected,
  getNeo4jStatus,
  runCypher,
  toNative,
} from '../config/neo4j.js';
import { SCHEMA_CONSTRAINTS, CYPHER_QUERIES } from './cypherQueries.js';

// In-memory graph store mirroring the exact Neo4j node/edge schema for Demo Graph Mode
const store = {
  users: [],
  patients: [],
  doctors: [],
  hospitals: [],
  specializations: [],
  symptoms: [],
  medicalServices: [],
  searchLogs: [],
};

function cloneSeedIntoMemory() {
  store.users = DEMO_USERS.map((u) => ({ ...u }));
  store.patients = PATIENTS.map((p) => ({
    ...p,
    seeksCareFor: [...p.seeksCareFor],
    recentSearches: [...(p.recentSearches || [])],
  }));
  store.doctors = DOCTORS.map((d) => ({ ...d, languages: [...(d.languages || [])] }));
  store.hospitals = HOSPITALS.map((h) => ({
    ...h,
    facilities: [...(h.facilities || [])],
    services: [...(h.services || [])],
  }));
  store.specializations = SPECIALIZATIONS.map((s) => ({ ...s }));
  store.symptoms = SYMPTOMS.map((sym) => ({
    ...sym,
    relatedSpecializations: [...sym.relatedSpecializations],
  }));
  store.medicalServices = MEDICAL_SERVICES.map((ms) => ({ ...ms }));
  store.searchLogs = [
    { id: 'log-1', query: 'Cardiologists in Coimbatore', source: 'ai-assistant', userId: 'pat-1', timestamp: '2026-12-10T09:30:00Z', resultCount: 2, isDemo: true },
    { id: 'log-2', query: 'Hospitals with dermatologists', source: 'ai-assistant', userId: 'pat-2', timestamp: '2026-12-10T11:15:00Z', resultCount: 3, isDemo: true },
    { id: 'log-3', query: 'Apollo Specialty Hospital doctors', source: 'directory', userId: 'pat-1', timestamp: '2026-12-10T14:20:00Z', resultCount: 4, isDemo: true },
    { id: 'log-4', query: 'Neurologist > 10 years experience', source: 'ai-assistant', userId: 'pat-1', timestamp: '2026-12-11T08:20:00Z', resultCount: 3, isDemo: true },
  ];
}

async function seedNeo4jDatabase() {
  for (const constraint of SCHEMA_CONSTRAINTS) {
    await runCypher(constraint, {}, 'WRITE');
  }

  const countRecords = await runCypher('MATCH (d:Doctor) RETURN count(d) AS count');
  const existingCount = countRecords.length ? toNative(countRecords[0].get('count')) : 0;
  if (existingCount > 0) {
    return;
  }

  for (const spec of SPECIALIZATIONS) {
    await runCypher(
      `MERGE (s:Specialization {id: $id})
       SET s.name = $name, s.description = $description, s.icon = $icon, s.isDemo = $isDemo`,
      spec,
      'WRITE'
    );
  }

  for (const ms of MEDICAL_SERVICES) {
    await runCypher(
      `MERGE (m:MedicalService {id: $id})
       SET m.name = $name, m.category = $category, m.isDemo = $isDemo`,
      ms,
      'WRITE'
    );
  }

  for (const sym of SYMPTOMS) {
    await runCypher(
      `MERGE (sym:Symptom {id: $id})
       SET sym.name = $name, sym.category = $category, sym.description = $description, sym.isDemo = $isDemo`,
      sym,
      'WRITE'
    );
    for (const specId of sym.relatedSpecializations) {
      await runCypher(
        `MATCH (sym:Symptom {id: $symId}), (s:Specialization {id: $specId})
         MERGE (sym)-[:MAY_RELATE_TO]->(s)`,
        { symId: sym.id, specId },
        'WRITE'
      );
    }
  }

  for (const hosp of HOSPITALS) {
    await runCypher(
      `MERGE (h:Hospital {id: $id})
       SET h.name = $name, h.location = $location, h.address = $address,
           h.phone = $phone, h.email = $email, h.type = $type,
           h.beds = $beds, h.accreditation = $accreditation,
           h.facilities = $facilities, h.isDemo = $isDemo`,
      hosp,
      'WRITE'
    );
    for (const srvId of hosp.services) {
      await runCypher(
        `MATCH (h:Hospital {id: $hospId}), (m:MedicalService {id: $srvId})
         MERGE (h)-[:OFFERS]->(m)`,
        { hospId: hosp.id, srvId },
        'WRITE'
      );
    }
  }

  for (const doc of DOCTORS) {
    await runCypher(
      `MERGE (d:Doctor {id: $id})
       SET d.name = $name, d.email = $email, d.phone = $phone,
           d.qualifications = $qualifications, d.experienceYears = $experienceYears,
           d.verified = $verified, d.consultationMode = $consultationMode,
           d.languages = $languages, d.bio = $bio, d.avatarColor = $avatarColor,
           d.isDemo = $isDemo`,
      doc,
      'WRITE'
    );
    await runCypher(
      `MATCH (d:Doctor {id: $docId}), (s:Specialization {id: $specId})
       MERGE (d)-[:SPECIALIZES_IN]->(s)`,
      { docId: doc.id, specId: doc.specializationId },
      'WRITE'
    );
    await runCypher(
      `MATCH (d:Doctor {id: $docId}), (h:Hospital {id: $hospId})
       MERGE (d)-[:WORKS_AT]->(h)`,
      { docId: doc.id, hospId: doc.hospitalId },
      'WRITE'
    );
  }

  for (const pat of PATIENTS) {
    await runCypher(
      `MERGE (p:Patient {id: $id})
       SET p.name = $name, p.email = $email, p.phone = $phone, p.city = $city, p.isDemo = $isDemo`,
      pat,
      'WRITE'
    );
    for (const symId of pat.seeksCareFor) {
      await runCypher(
        `MATCH (p:Patient {id: $patId}), (sym:Symptom {id: $symId})
         MERGE (p)-[:SEEKS_CARE_FOR]->(sym)`,
        { patId: pat.id, symId },
        'WRITE'
      );
    }
  }

  for (const user of DEMO_USERS) {
    await runCypher(
      `MERGE (u:User {email: $email})
       SET u.id = $id, u.name = $name, u.phone = $phone, u.role = $role,
           u.passwordHash = $passwordHash, u.patientId = $patientId,
           u.doctorId = $doctorId, u.isDemo = $isDemo`,
      {
        ...user,
        patientId: user.patientId || null,
        doctorId: user.doctorId || null,
      },
      'WRITE'
    );
  }
}

export async function initializeDatabase() {
  cloneSeedIntoMemory();
  const status = await initNeo4j();
  if (status.connected) {
    try {
      await seedNeo4jDatabase();
      console.log('[MediConnect] Neo4j connected and schema/seed verified.');
    } catch (err) {
      console.error('[MediConnect] Error seeding Neo4j, using Demo Graph Store fallback:', err.message);
    }
  } else {
    console.log(`[MediConnect] ${status.message}`);
  }
  return status;
}

export function getDatabaseStatus() {
  return getNeo4jStatus();
}

// Helper to enrich a doctor record in memory
function enrichDoctorMemory(doc) {
  const specialization = store.specializations.find((s) => s.id === doc.specializationId) || null;
  const hospital = store.hospitals.find((h) => h.id === doc.hospitalId) || null;
  const relatedSymptoms = store.symptoms.filter((sym) =>
    sym.relatedSpecializations.includes(doc.specializationId)
  );
  const hospitalServices = hospital
    ? store.medicalServices.filter((ms) => hospital.services.includes(ms.id))
    : [];

  return {
    ...doc,
    specialization: specialization ? { id: specialization.id, name: specialization.name } : null,
    hospital: hospital
      ? { id: hospital.id, name: hospital.name, location: hospital.location, phone: hospital.phone }
      : null,
    relatedSymptoms: relatedSymptoms.map((s) => ({ id: s.id, name: s.name })),
    hospitalServices: hospitalServices.map((ms) => ({ id: ms.id, name: ms.name })),
  };
}

function enrichHospitalMemory(hosp) {
  const doctors = store.doctors
    .filter((d) => d.hospitalId === hosp.id)
    .map((d) => {
      const spec = store.specializations.find((s) => s.id === d.specializationId);
      return {
        id: d.id,
        name: d.name,
        qualifications: d.qualifications,
        experienceYears: d.experienceYears,
        verified: d.verified,
        avatarColor: d.avatarColor,
        specialization: spec ? { id: spec.id, name: spec.name } : null,
        isDemo: d.isDemo,
      };
    });

  const specMap = new Map();
  for (const doc of doctors) {
    if (doc.specialization) {
      specMap.set(doc.specialization.id, doc.specialization);
    }
  }

  const services = store.medicalServices.filter((ms) => hosp.services.includes(ms.id));

  return {
    ...hosp,
    doctors,
    specializations: Array.from(specMap.values()),
    servicesList: services,
  };
}

// ---------------- AUTH & USERS ----------------

export async function findUserByEmail(email) {
  const normalized = email.trim().toLowerCase();
  if (isNeo4jConnected()) {
    const recs = await runCypher('MATCH (u:User {email: $email}) RETURN u', { email: normalized });
    if (recs.length) {
      return toNative(recs[0].get('u').properties);
    }
    return null;
  }
  return store.users.find((u) => u.email.toLowerCase() === normalized) || null;
}

export async function findUserById(id) {
  if (isNeo4jConnected()) {
    const recs = await runCypher('MATCH (u:User {id: $id}) RETURN u', { id });
    if (recs.length) {
      return toNative(recs[0].get('u').properties);
    }
    return null;
  }
  return store.users.find((u) => u.id === id) || null;
}

export async function registerUserAccount(payload) {
  const {
    name,
    email,
    phone,
    passwordHash,
    role,
    city = 'Coimbatore',
    specializationId,
    hospitalId,
    qualifications,
    experienceYears,
  } = payload;

  const normalizedEmail = email.trim().toLowerCase();
  const timestampId = Date.now().toString(36);
  const userId = `user-${timestampId}`;

  let patientId = null;
  let doctorId = null;

  if (role === 'patient') {
    patientId = `pat-${timestampId}`;
    const newPatient = {
      id: patientId,
      name,
      email: normalizedEmail,
      phone,
      city,
      seeksCareFor: [],
      recentSearches: [],
      isDemo: false,
    };
    store.patients.push(newPatient);

    if (isNeo4jConnected()) {
      await runCypher(
        `CREATE (p:Patient {id: $id, name: $name, email: $email, phone: $phone, city: $city, isDemo: false})`,
        newPatient,
        'WRITE'
      );
    }
  } else if (role === 'doctor') {
    doctorId = `doc-${timestampId}`;
    const newDoctor = {
      id: doctorId,
      name,
      email: normalizedEmail,
      phone,
      specializationId,
      hospitalId,
      qualifications: qualifications || 'MBBS, MD',
      experienceYears: Number(experienceYears) || 1,
      verified: false, // New doctor registrations require admin verification
      consultationMode: 'In-Person & Teleconsult',
      languages: ['English'],
      bio: `Registered ${role} profile awaiting admin verification.`,
      avatarColor: '#0f2942',
      isDemo: false,
    };
    store.doctors.push(newDoctor);

    if (isNeo4jConnected()) {
      await runCypher(
        `CREATE (d:Doctor {
           id: $id, name: $name, email: $email, phone: $phone,
           qualifications: $qualifications, experienceYears: $experienceYears,
           verified: false, consultationMode: $consultationMode,
           languages: $languages, bio: $bio, avatarColor: $avatarColor, isDemo: false
         })
         WITH d
         MATCH (s:Specialization {id: $specializationId})
         MATCH (h:Hospital {id: $hospitalId})
         MERGE (d)-[:SPECIALIZES_IN]->(s)
         MERGE (d)-[:WORKS_AT]->(h)`,
        newDoctor,
        'WRITE'
      );
    }
  }

  const newUser = {
    id: userId,
    name,
    email: normalizedEmail,
    phone,
    role,
    passwordHash,
    patientId,
    doctorId,
    isDemo: false,
  };
  store.users.push(newUser);

  if (isNeo4jConnected()) {
    await runCypher(
      `CREATE (u:User {
         id: $id, name: $name, email: $email, phone: $phone, role: $role,
         passwordHash: $passwordHash, patientId: $patientId, doctorId: $doctorId, isDemo: false
       })`,
      newUser,
      'WRITE'
    );
  }

  return newUser;
}

// ---------------- DOCTORS ----------------

export async function getDoctors(filters = {}) {
  const {
    search = '',
    specialization = '',
    hospital = '',
    location = '',
    minExperience = 0,
    verifiedOnly = false,
  } = filters;

  if (isNeo4jConnected()) {
    const recs = await runCypher(CYPHER_QUERIES.findDoctors, {
      search: search.trim(),
      specialization: specialization.trim(),
      hospital: hospital.trim(),
      location: location.trim(),
      minExperience: Number(minExperience) || 0,
      verifiedOnly: Boolean(verifiedOnly),
    });

    return recs.map((r) => {
      const d = toNative(r.get('d').properties);
      const s = toNative(r.get('s').properties);
      const h = toNative(r.get('h').properties);
      return {
        ...d,
        specializationId: s.id,
        hospitalId: h.id,
        specialization: { id: s.id, name: s.name },
        hospital: { id: h.id, name: h.name, location: h.location, phone: h.phone },
      };
    });
  }

  const q = search.trim().toLowerCase();
  const specFilter = specialization.trim().toLowerCase();
  const hospFilter = hospital.trim().toLowerCase();
  const locFilter = location.trim().toLowerCase();
  const minExp = Number(minExperience) || 0;

  return store.doctors
    .map(enrichDoctorMemory)
    .filter((d) => {
      if (q && !d.name.toLowerCase().includes(q) && !d.qualifications.toLowerCase().includes(q)) {
        return false;
      }
      if (
        specFilter &&
        d.specializationId.toLowerCase() !== specFilter &&
        !(d.specialization?.name || '').toLowerCase().includes(specFilter)
      ) {
        return false;
      }
      if (
        hospFilter &&
        d.hospitalId.toLowerCase() !== hospFilter &&
        !(d.hospital?.name || '').toLowerCase().includes(hospFilter)
      ) {
        return false;
      }
      if (locFilter && !(d.hospital?.location || '').toLowerCase().includes(locFilter)) {
        return false;
      }
      if (minExp > 0 && d.experienceYears < minExp) {
        return false;
      }
      if (verifiedOnly && !d.verified) {
        return false;
      }
      return true;
    })
    .sort((a, b) => Number(b.verified) - Number(a.verified) || b.experienceYears - a.experienceYears);
}

export async function getDoctorById(id) {
  if (isNeo4jConnected()) {
    const recs = await runCypher(CYPHER_QUERIES.findDoctorById, { id });
    if (!recs.length) return null;
    const r = recs[0];
    const d = toNative(r.get('d').properties);
    const s = toNative(r.get('s').properties);
    const h = toNative(r.get('h').properties);
    const symptoms = r.get('symptoms').map((n) => toNative(n.properties));
    const services = r.get('services').map((n) => toNative(n.properties));
    return {
      ...d,
      specializationId: s.id,
      hospitalId: h.id,
      specialization: { id: s.id, name: s.name, description: s.description },
      hospital: h,
      relatedSymptoms: symptoms.map((sym) => ({ id: sym.id, name: sym.name })),
      hospitalServices: services.map((ms) => ({ id: ms.id, name: ms.name })),
    };
  }

  const doc = store.doctors.find((d) => d.id === id);
  return doc ? enrichDoctorMemory(doc) : null;
}

export async function createDoctor(data) {
  const id = `doc-${Date.now().toString(36)}`;
  const doc = {
    id,
    name: data.name,
    email: data.email,
    phone: data.phone || '+91 98400 00000',
    specializationId: data.specializationId,
    hospitalId: data.hospitalId,
    qualifications: data.qualifications,
    experienceYears: Number(data.experienceYears) || 1,
    verified: Boolean(data.verified),
    consultationMode: data.consultationMode || 'In-Person & Teleconsult',
    languages: data.languages || ['English'],
    bio: data.bio || 'Healthcare specialist registered via MediConnect.',
    avatarColor: data.avatarColor || '#0f2942',
    isDemo: false,
  };
  store.doctors.push(doc);

  if (isNeo4jConnected()) {
    await runCypher(
      `CREATE (d:Doctor {
         id: $id, name: $name, email: $email, phone: $phone,
         qualifications: $qualifications, experienceYears: $experienceYears,
         verified: $verified, consultationMode: $consultationMode,
         languages: $languages, bio: $bio, avatarColor: $avatarColor, isDemo: false
       })
       WITH d
       MATCH (s:Specialization {id: $specializationId})
       MATCH (h:Hospital {id: $hospitalId})
       MERGE (d)-[:SPECIALIZES_IN]->(s)
       MERGE (d)-[:WORKS_AT]->(h)`,
      doc,
      'WRITE'
    );
  }
  return enrichDoctorMemory(doc);
}

export async function updateDoctor(id, data) {
  const idx = store.doctors.findIndex((d) => d.id === id);
  if (idx === -1 && !isNeo4jConnected()) return null;

  if (idx !== -1) {
    store.doctors[idx] = { ...store.doctors[idx], ...data, id };
  }

  if (isNeo4jConnected()) {
    await runCypher(
      `MATCH (d:Doctor {id: $id})
       SET d.name = COALESCE($name, d.name),
           d.qualifications = COALESCE($qualifications, d.qualifications),
           d.experienceYears = COALESCE($experienceYears, d.experienceYears),
           d.phone = COALESCE($phone, d.phone),
           d.verified = COALESCE($verified, d.verified),
           d.bio = COALESCE($bio, d.bio)
       RETURN d`,
      {
        id,
        name: data.name ?? null,
        qualifications: data.qualifications ?? null,
        experienceYears: data.experienceYears !== undefined ? Number(data.experienceYears) : null,
        phone: data.phone ?? null,
        verified: data.verified !== undefined ? Boolean(data.verified) : null,
        bio: data.bio ?? null,
      },
      'WRITE'
    );
    if (data.specializationId) {
      await runCypher(
        `MATCH (d:Doctor {id: $id})-[r:SPECIALIZES_IN]->() DELETE r
         WITH d MATCH (s:Specialization {id: $specId}) MERGE (d)-[:SPECIALIZES_IN]->(s)`,
        { id, specId: data.specializationId },
        'WRITE'
      );
    }
    if (data.hospitalId) {
      await runCypher(
        `MATCH (d:Doctor {id: $id})-[r:WORKS_AT]->() DELETE r
         WITH d MATCH (h:Hospital {id: $hospId}) MERGE (d)-[:WORKS_AT]->(h)`,
        { id, hospId: data.hospitalId },
        'WRITE'
      );
    }
    return getDoctorById(id);
  }

  return enrichDoctorMemory(store.doctors[idx]);
}

export async function verifyDoctorProfile(id, verified) {
  return updateDoctor(id, { verified: Boolean(verified) });
}

export async function deleteDoctor(id) {
  const before = store.doctors.length;
  store.doctors = store.doctors.filter((d) => d.id !== id);
  if (isNeo4jConnected()) {
    await runCypher('MATCH (d:Doctor {id: $id}) DETACH DELETE d', { id }, 'WRITE');
    return true;
  }
  return store.doctors.length < before;
}

// ---------------- HOSPITALS ----------------

export async function getHospitals(filters = {}) {
  const { search = '', location = '', specialization = '', service = '' } = filters;

  if (isNeo4jConnected()) {
    const recs = await runCypher(CYPHER_QUERIES.findHospitals, {
      search: search.trim(),
      location: location.trim(),
      specialization: specialization.trim(),
      service: service.trim(),
    });
    return recs.map((r) => {
      const h = toNative(r.get('h').properties);
      const doctors = r.get('doctors').map((d) => toNative(d.properties));
      const specializations = r.get('specializations').map((s) => toNative(s.properties));
      const servicesList = r.get('services').map((ms) => toNative(ms.properties));
      return {
        ...h,
        doctors,
        specializations,
        servicesList,
      };
    });
  }

  const q = search.trim().toLowerCase();
  const loc = location.trim().toLowerCase();
  const spec = specialization.trim().toLowerCase();
  const srv = service.trim().toLowerCase();

  return store.hospitals
    .map(enrichHospitalMemory)
    .filter((h) => {
      if (q && !h.name.toLowerCase().includes(q) && !h.location.toLowerCase().includes(q)) {
        return false;
      }
      if (loc && !h.location.toLowerCase().includes(loc)) {
        return false;
      }
      if (
        spec &&
        !h.specializations.some(
          (s) => s.id.toLowerCase() === spec || s.name.toLowerCase().includes(spec)
        )
      ) {
        return false;
      }
      if (
        srv &&
        !h.servicesList.some(
          (ms) => ms.id.toLowerCase() === srv || ms.name.toLowerCase().includes(srv)
        )
      ) {
        return false;
      }
      return true;
    });
}

export async function getHospitalById(id) {
  if (isNeo4jConnected()) {
    const recs = await runCypher(CYPHER_QUERIES.findHospitalById, { id });
    if (!recs.length) return null;
    const r = recs[0];
    const h = toNative(r.get('h').properties);
    const doctorEntries = r
      .get('doctorEntries')
      .filter((entry) => entry.doctor !== null)
      .map((entry) => ({
        ...toNative(entry.doctor.properties),
        specialization: entry.specialization ? toNative(entry.specialization.properties) : null,
      }));
    const specializations = r.get('specializations').map((s) => toNative(s.properties));
    const servicesList = r.get('services').map((ms) => toNative(ms.properties));
    return {
      ...h,
      doctors: doctorEntries,
      specializations,
      servicesList,
    };
  }

  const hosp = store.hospitals.find((h) => h.id === id);
  return hosp ? enrichHospitalMemory(hosp) : null;
}

export async function createHospital(data) {
  const id = `hosp-${Date.now().toString(36)}`;
  const hosp = {
    id,
    name: data.name,
    location: data.location,
    address: data.address || `${data.location}, India`,
    phone: data.phone || '+91 422 200 0000',
    email: data.email || 'info@hospital.mediconnect.example',
    type: data.type || 'Multispecialty Hospital',
    beds: Number(data.beds) || 150,
    accreditation: data.accreditation || 'Registered Facility',
    facilities: Array.isArray(data.facilities) ? data.facilities : ['Emergency Care', 'Diagnostics'],
    services: Array.isArray(data.services) ? data.services : ['srv-emergency', 'srv-telehealth'],
    isDemo: false,
  };
  store.hospitals.push(hosp);

  if (isNeo4jConnected()) {
    await runCypher(
      `CREATE (h:Hospital {
         id: $id, name: $name, location: $location, address: $address,
         phone: $phone, email: $email, type: $type, beds: $beds,
         accreditation: $accreditation, facilities: $facilities, isDemo: false
       })`,
      hosp,
      'WRITE'
    );
    for (const srvId of hosp.services) {
      await runCypher(
        `MATCH (h:Hospital {id: $hospId}), (m:MedicalService {id: $srvId})
         MERGE (h)-[:OFFERS]->(m)`,
        { hospId: hosp.id, srvId },
        'WRITE'
      );
    }
  }
  return enrichHospitalMemory(hosp);
}

export async function updateHospital(id, data) {
  const idx = store.hospitals.findIndex((h) => h.id === id);
  if (idx === -1 && !isNeo4jConnected()) return null;

  if (idx !== -1) {
    store.hospitals[idx] = { ...store.hospitals[idx], ...data, id };
  }
  if (isNeo4jConnected()) {
    await runCypher(
      `MATCH (h:Hospital {id: $id})
       SET h.name = COALESCE($name, h.name),
           h.location = COALESCE($location, h.location),
           h.address = COALESCE($address, h.address),
           h.phone = COALESCE($phone, h.phone),
           h.type = COALESCE($type, h.type)
       RETURN h`,
      {
        id,
        name: data.name ?? null,
        location: data.location ?? null,
        address: data.address ?? null,
        phone: data.phone ?? null,
        type: data.type ?? null,
      },
      'WRITE'
    );
    return getHospitalById(id);
  }
  return enrichHospitalMemory(store.hospitals[idx]);
}

export async function deleteHospital(id) {
  const before = store.hospitals.length;
  store.hospitals = store.hospitals.filter((h) => h.id !== id);
  if (isNeo4jConnected()) {
    await runCypher('MATCH (h:Hospital {id: $id}) DETACH DELETE h', { id }, 'WRITE');
    return true;
  }
  return store.hospitals.length < before;
}

// ---------------- SPECIALIZATIONS, SYMPTOMS, SERVICES ----------------

export async function getSpecializations() {
  if (isNeo4jConnected()) {
    const recs = await runCypher(`
      MATCH (s:Specialization)
      OPTIONAL MATCH (d:Doctor)-[:SPECIALIZES_IN]->(s)
      OPTIONAL MATCH (sym:Symptom)-[:MAY_RELATE_TO]->(s)
      RETURN s, count(DISTINCT d) AS doctorCount, collect(DISTINCT sym) AS symptoms
      ORDER BY s.name ASC
    `);
    return recs.map((r) => ({
      ...toNative(r.get('s').properties),
      doctorCount: toNative(r.get('doctorCount')),
      relatedSymptoms: r.get('symptoms').map((n) => toNative(n.properties)),
    }));
  }

  return store.specializations.map((s) => ({
    ...s,
    doctorCount: store.doctors.filter((d) => d.specializationId === s.id).length,
    relatedSymptoms: store.symptoms
      .filter((sym) => sym.relatedSpecializations.includes(s.id))
      .map((sym) => ({ id: sym.id, name: sym.name })),
  }));
}

export async function createSpecialization(data) {
  const id = `spec-${Date.now().toString(36)}`;
  const spec = {
    id,
    name: data.name,
    description: data.description || 'Specialized clinical care.',
    icon: data.icon || 'Stethoscope',
    isDemo: false,
  };
  store.specializations.push(spec);

  if (isNeo4jConnected()) {
    await runCypher(
      `CREATE (s:Specialization {id: $id, name: $name, description: $description, icon: $icon, isDemo: false})`,
      spec,
      'WRITE'
    );
  }
  return { ...spec, doctorCount: 0, relatedSymptoms: [] };
}

export async function deleteSpecialization(id) {
  const before = store.specializations.length;
  store.specializations = store.specializations.filter((s) => s.id !== id);
  if (isNeo4jConnected()) {
    await runCypher('MATCH (s:Specialization {id: $id}) DETACH DELETE s', { id }, 'WRITE');
    return true;
  }
  return store.specializations.length < before;
}

export async function getSymptoms() {
  if (isNeo4jConnected()) {
    const recs = await runCypher(`
      MATCH (sym:Symptom)
      OPTIONAL MATCH (sym)-[:MAY_RELATE_TO]->(s:Specialization)
      RETURN sym, collect(DISTINCT s) AS specs
      ORDER BY sym.name ASC
    `);
    return recs.map((r) => ({
      ...toNative(r.get('sym').properties),
      specializations: r.get('specs').map((s) => toNative(s.properties)),
    }));
  }

  return store.symptoms.map((sym) => ({
    ...sym,
    specializations: store.specializations.filter((s) => sym.relatedSpecializations.includes(s.id)),
  }));
}

export async function getMedicalServices() {
  if (isNeo4jConnected()) {
    const recs = await runCypher('MATCH (ms:MedicalService) RETURN ms ORDER BY ms.name ASC');
    return recs.map((r) => toNative(r.get('ms').properties));
  }
  return store.medicalServices;
}

// ---------------- PATIENTS & SEARCH TRACKING ----------------

export async function getPatients() {
  if (isNeo4jConnected()) {
    const recs = await runCypher(`
      MATCH (p:Patient)
      OPTIONAL MATCH (p)-[:SEEKS_CARE_FOR]->(sym:Symptom)
      RETURN p, collect(DISTINCT sym) AS symptoms
      ORDER BY p.name ASC
    `);
    return recs.map((r) => ({
      ...toNative(r.get('p').properties),
      symptoms: r.get('symptoms').map((s) => toNative(s.properties)),
    }));
  }

  return store.patients.map((p) => ({
    ...p,
    symptoms: store.symptoms.filter((sym) => p.seeksCareFor.includes(sym.id)),
  }));
}

export async function recordDiscoverySearch({ userId, query, source = 'search', resultCount = 0 }) {
  if (!query || !query.trim()) return;
  const entry = {
    id: `log-${Date.now().toString(36)}`,
    query: query.trim(),
    source,
    userId: userId || 'anonymous',
    timestamp: new Date().toISOString(),
    resultCount,
    isDemo: false,
  };
  store.searchLogs.unshift(entry);
  if (store.searchLogs.length > 100) {
    store.searchLogs = store.searchLogs.slice(0, 100);
  }

  const patient = store.patients.find((p) => p.id === userId || p.email === userId);
  if (patient) {
    patient.recentSearches = [
      { query: entry.query, timestamp: entry.timestamp, resultCount },
      ...(patient.recentSearches || []),
    ].slice(0, 8);
  }
}

export async function linkPatientSymptom(patientId, symptomId) {
  const patient = store.patients.find((p) => p.id === patientId);
  if (patient && !patient.seeksCareFor.includes(symptomId)) {
    patient.seeksCareFor.push(symptomId);
  }
  if (isNeo4jConnected()) {
    await runCypher(
      `MATCH (p:Patient {id: $patientId}), (sym:Symptom {id: $symptomId})
       MERGE (p)-[:SEEKS_CARE_FOR]->(sym)`,
      { patientId, symptomId },
      'WRITE'
    );
  }
  return true;
}

export async function getPatientDashboardData(user) {
  const doctors = await getDoctors({});
  const hospitals = await getHospitals({});
  const specializations = await getSpecializations();
  const symptoms = await getSymptoms();

  const patient =
    store.patients.find((p) => p.id === user.patientId || p.email === user.email) || null;

  const recentSearches = patient?.recentSearches?.length
    ? patient.recentSearches
    : store.searchLogs.slice(0, 5);

  // Recommend doctors connected to patient's sought symptoms if any, else top verified doctors
  let recommendedDoctors = doctors.filter((d) => d.verified).slice(0, 4);
  if (patient && patient.seeksCareFor?.length) {
    const targetSpecs = new Set();
    for (const symId of patient.seeksCareFor) {
      const sym = store.symptoms.find((s) => s.id === symId);
      sym?.relatedSpecializations.forEach((sp) => targetSpecs.add(sp));
    }
    const matched = doctors.filter((d) => targetSpecs.has(d.specializationId));
    if (matched.length) {
      recommendedDoctors = matched.slice(0, 4);
    }
  }

  return {
    patient,
    recommendedDoctors,
    recommendedHospitals: hospitals.slice(0, 4),
    specializations,
    symptoms,
    recentSearches,
    stats: {
      totalDoctors: doctors.length,
      totalHospitals: hospitals.length,
      totalSpecializations: specializations.length,
      totalSearches: store.searchLogs.length,
    },
  };
}

// ---------------- GRAPH EXPLORER & EXPLAINABLE PATHS ----------------

function buildMemoryGraphSnapshot() {
  const nodes = [];
  const edges = [];

  for (const p of store.patients) {
    nodes.push({ id: p.id, type: 'Patient', label: p.name, properties: p });
    for (const symId of p.seeksCareFor) {
      edges.push({
        id: `${p.id}-SEEKS_CARE_FOR-${symId}`,
        source: p.id,
        target: symId,
        type: 'SEEKS_CARE_FOR',
      });
    }
  }

  for (const sym of store.symptoms) {
    nodes.push({ id: sym.id, type: 'Symptom', label: sym.name, properties: sym });
    for (const specId of sym.relatedSpecializations) {
      edges.push({
        id: `${sym.id}-MAY_RELATE_TO-${specId}`,
        source: sym.id,
        target: specId,
        type: 'MAY_RELATE_TO',
      });
    }
  }

  for (const s of store.specializations) {
    nodes.push({ id: s.id, type: 'Specialization', label: s.name, properties: s });
  }

  for (const d of store.doctors) {
    nodes.push({ id: d.id, type: 'Doctor', label: d.name, properties: d });
    if (d.specializationId) {
      edges.push({
        id: `${d.id}-SPECIALIZES_IN-${d.specializationId}`,
        source: d.id,
        target: d.specializationId,
        type: 'SPECIALIZES_IN',
      });
    }
    if (d.hospitalId) {
      edges.push({
        id: `${d.id}-WORKS_AT-${d.hospitalId}`,
        source: d.id,
        target: d.hospitalId,
        type: 'WORKS_AT',
      });
    }
  }

  for (const h of store.hospitals) {
    nodes.push({ id: h.id, type: 'Hospital', label: h.name, properties: h });
    for (const srvId of h.services) {
      edges.push({
        id: `${h.id}-OFFERS-${srvId}`,
        source: h.id,
        target: srvId,
        type: 'OFFERS',
      });
    }
  }

  for (const ms of store.medicalServices) {
    nodes.push({ id: ms.id, type: 'MedicalService', label: ms.name, properties: ms });
  }

  return { nodes, edges };
}

export async function getGraphData({ types = [], search = '' } = {}) {
  let snapshot;

  if (isNeo4jConnected()) {
    const recs = await runCypher(CYPHER_QUERIES.getFullGraph);
    const nodeMap = new Map();
    const edgeMap = new Map();

    for (const r of recs) {
      const n = r.get('n');
      if (n) {
        const props = toNative(n.properties);
        const type = n.labels[0];
        nodeMap.set(props.id, {
          id: props.id,
          type,
          label: props.name || props.id,
          properties: props,
        });
      }
      const m = r.get('m');
      const rel = r.get('r');
      if (m && rel && n) {
        const mProps = toNative(m.properties);
        const nProps = toNative(n.properties);
        nodeMap.set(mProps.id, {
          id: mProps.id,
          type: m.labels[0],
          label: mProps.name || mProps.id,
          properties: mProps,
        });
        const edgeId = `${nProps.id}-${rel.type}-${mProps.id}`;
        edgeMap.set(edgeId, {
          id: edgeId,
          source: nProps.id,
          target: mProps.id,
          type: rel.type,
        });
      }
    }

    snapshot = {
      nodes: Array.from(nodeMap.values()),
      edges: Array.from(edgeMap.values()),
    };
  } else {
    snapshot = buildMemoryGraphSnapshot();
  }

  let filteredNodes = snapshot.nodes;
  if (types.length > 0) {
    const allowed = new Set(types);
    filteredNodes = filteredNodes.filter((n) => allowed.has(n.type));
  }
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    const matchingIds = new Set(
      filteredNodes
        .filter(
          (n) =>
            n.label.toLowerCase().includes(q) ||
            n.type.toLowerCase().includes(q) ||
            JSON.stringify(n.properties).toLowerCase().includes(q)
        )
        .map((n) => n.id)
    );
    // Include 1-hop neighbors for context
    for (const e of snapshot.edges) {
      if (matchingIds.has(e.source)) matchingIds.add(e.target);
      if (matchingIds.has(e.target)) matchingIds.add(e.source);
    }
    filteredNodes = filteredNodes.filter((n) => matchingIds.has(n.id));
  }

  const visibleIds = new Set(filteredNodes.map((n) => n.id));
  const filteredEdges = snapshot.edges.filter(
    (e) => visibleIds.has(e.source) && visibleIds.has(e.target)
  );

  return {
    nodes: filteredNodes,
    edges: filteredEdges,
    dataSource: isNeo4jConnected() ? 'neo4j' : 'demo-graph',
    totalNodes: snapshot.nodes.length,
    totalEdges: snapshot.edges.length,
  };
}

export async function findConnectionPath(sourceId, targetId) {
  const graph = await getGraphData();
  const nodeById = new Map(graph.nodes.map((n) => [n.id, n]));
  if (!nodeById.has(sourceId) || !nodeById.has(targetId)) {
    return null;
  }

  if (isNeo4jConnected()) {
    const recs = await runCypher(CYPHER_QUERIES.getShortestPathBetween, { sourceId, targetId });
    if (recs.length) {
      const pathNodes = recs[0].get('pathNodes').map((n) => {
        const props = toNative(n.properties);
        return { id: props.id, type: n.labels[0], label: props.name || props.id, properties: props };
      });
      const pathRels = recs[0].get('pathRels').map((r, i) => ({
        type: r.type,
        from: pathNodes[i]?.id,
        to: pathNodes[i + 1]?.id,
      }));
      return { nodes: pathNodes, relationships: pathRels, dataSource: 'neo4j' };
    }
    return null;
  }

  // Undirected BFS on graph edges for Demo Graph Mode
  const adj = new Map();
  for (const n of graph.nodes) adj.set(n.id, []);
  for (const e of graph.edges) {
    adj.get(e.source)?.push({ neighbor: e.target, edge: e, reverse: false });
    adj.get(e.target)?.push({ neighbor: e.source, edge: e, reverse: true });
  }

  const queue = [[sourceId]];
  const edgeTrack = new Map();
  const visited = new Set([sourceId]);

  while (queue.length > 0) {
    const path = queue.shift();
    const curr = path[path.length - 1];
    if (curr === targetId) {
      const pathNodes = path.map((id) => nodeById.get(id));
      const pathRels = [];
      for (let i = 0; i < path.length - 1; i++) {
        const step = edgeTrack.get(`${path[i]}->${path[i + 1]}`);
        pathRels.push({
          type: step.edge.type,
          from: step.edge.source,
          to: step.edge.target,
        });
      }
      return { nodes: pathNodes, relationships: pathRels, dataSource: 'demo-graph' };
    }

    for (const next of adj.get(curr) || []) {
      if (!visited.has(next.neighbor)) {
        visited.add(next.neighbor);
        edgeTrack.set(`${curr}->${next.neighbor}`, next);
        queue.push([...path, next.neighbor]);
      }
    }
  }

  return null;
}

// ---------------- RAG GRAPH QUERY FOR AI ASSISTANT ----------------

export async function queryGraphForAssistant(entities = {}) {
  const {
    specialization = '',
    location = '',
    hospital = '',
    symptom = '',
    minExperience = 0,
    doctorName = '',
    service = '',
  } = entities;

  let matchedDoctors = [];
  let matchedHospitals = [];
  let matchedSymptoms = [];
  const explanationPaths = [];

  // 1. If a symptom is mentioned, traverse Symptom -> Specialization -> Doctor -> Hospital
  if (symptom) {
    const allSymptoms = await getSymptoms();
    matchedSymptoms = allSymptoms.filter(
      (s) =>
        s.name.toLowerCase().includes(symptom.toLowerCase()) ||
        s.category.toLowerCase().includes(symptom.toLowerCase())
    );
  }

  // Derive specialization names from symptom if specialization wasn't explicitly named
  const specTargets = new Set();
  if (specialization) specTargets.add(specialization.toLowerCase());
  for (const sym of matchedSymptoms) {
    for (const sp of sym.specializations || []) {
      specTargets.add(sp.name.toLowerCase());
    }
  }

  const allDoctors = await getDoctors({
    search: doctorName,
    hospital,
    location,
    minExperience,
  });

  if (specTargets.size > 0) {
    matchedDoctors = allDoctors.filter((d) =>
      Array.from(specTargets).some((target) =>
        (d.specialization?.name || '').toLowerCase().includes(target)
      )
    );
  } else {
    matchedDoctors = allDoctors;
  }

  // Filter hospitals matching location, hospital name, specialization, or service
  const allHospitals = await getHospitals({
    search: hospital,
    location,
    service,
  });

  if (specTargets.size > 0) {
    matchedHospitals = allHospitals.filter((h) =>
      h.specializations?.some((s) =>
        Array.from(specTargets).some((target) => s.name.toLowerCase().includes(target))
      )
    );
  } else if (doctorName && matchedDoctors.length > 0) {
    const hospIds = new Set(matchedDoctors.map((d) => d.hospital?.id));
    matchedHospitals = allHospitals.filter((h) => hospIds.has(h.id));
  } else {
    matchedHospitals = allHospitals;
  }

  // Build explicit, human-readable graph relationship paths explaining every recommendation
  for (const doc of matchedDoctors.slice(0, 8)) {
    const steps = [];
    if (matchedSymptoms.length > 0) {
      const relevantSym = matchedSymptoms.find((sym) =>
        sym.specializations?.some((sp) => sp.id === doc.specialization?.id)
      );
      if (relevantSym) {
        steps.push(`(Symptom: ${relevantSym.name})-[:MAY_RELATE_TO]->(Specialization: ${doc.specialization?.name})`);
      }
    }
    steps.push(
      `(Doctor: ${doc.name})-[:SPECIALIZES_IN]->(Specialization: ${doc.specialization?.name})`
    );
    steps.push(
      `(Doctor: ${doc.name})-[:WORKS_AT]->(Hospital: ${doc.hospital?.name} [${doc.hospital?.location}])`
    );

    explanationPaths.push({
      entityType: 'Doctor',
      entityId: doc.id,
      entityName: doc.name,
      summary: `${doc.name} (${doc.experienceYears} yrs exp) specializes in ${doc.specialization?.name} and practices at ${doc.hospital?.name} in ${doc.hospital?.location}.`,
      cypherChain: steps,
    });
  }

  if (matchedDoctors.length === 0 && matchedHospitals.length > 0) {
    for (const h of matchedHospitals.slice(0, 5)) {
      const specNames = (h.specializations || []).map((s) => s.name).join(', ') || 'General Care';
      explanationPaths.push({
        entityType: 'Hospital',
        entityId: h.id,
        entityName: h.name,
        summary: `${h.name} (${h.location}) connects to specializations: ${specNames}.`,
        cypherChain: [
          `(Hospital: ${h.name})<-[:WORKS_AT]-(Doctors: ${h.doctors?.length || 0})`,
          `(Hospital: ${h.name})-[:OFFERS]->(Services: ${(h.servicesList || []).map((s) => s.name).slice(0, 3).join(', ')})`,
        ],
      });
    }
  }

  return {
    doctors: matchedDoctors.slice(0, 10),
    hospitals: matchedHospitals.slice(0, 8),
    symptoms: matchedSymptoms,
    explanationPaths,
    dataSource: isNeo4jConnected() ? 'neo4j' : 'demo-graph',
  };
}

// ---------------- ANALYTICS ----------------

export async function getAnalyticsData() {
  const doctors = await getDoctors({});
  const hospitals = await getHospitals({});
  const specializations = await getSpecializations();
  const patients = await getPatients();

  const demoDoctors = doctors.filter((d) => d.isDemo).length;
  const realDoctors = doctors.length - demoDoctors;
  const verifiedDoctors = doctors.filter((d) => d.verified).length;

  const demoHospitals = hospitals.filter((h) => h.isDemo).length;
  const realHospitals = hospitals.length - demoHospitals;

  const demoSearches = store.searchLogs.filter((l) => l.isDemo).length;
  const liveSearches = store.searchLogs.length - demoSearches;

  const doctorsBySpecialization = specializations.map((s) => ({
    name: s.name,
    count: doctors.filter((d) => d.specialization?.id === s.id || d.specializationId === s.id).length,
    verifiedCount: doctors.filter(
      (d) => (d.specialization?.id === s.id || d.specializationId === s.id) && d.verified
    ).length,
  }));

  const locationMap = new Map();
  for (const h of hospitals) {
    locationMap.set(h.location, (locationMap.get(h.location) || 0) + 1);
  }
  const hospitalsByLocation = Array.from(locationMap.entries()).map(([location, count]) => ({
    location,
    count,
  }));

  return {
    dataSource: isNeo4jConnected() ? 'neo4j' : 'demo-graph',
    summary: {
      totalDoctors: doctors.length,
      verifiedDoctors,
      demoDoctors,
      realDoctors,
      totalHospitals: hospitals.length,
      demoHospitals,
      realHospitals,
      totalSpecializations: specializations.length,
      totalPatients: patients.length,
      totalSearches: store.searchLogs.length,
      demoSearches,
      liveSearches,
    },
    doctorsBySpecialization,
    hospitalsByLocation,
    recentSearches: store.searchLogs.slice(0, 10),
  };
}
