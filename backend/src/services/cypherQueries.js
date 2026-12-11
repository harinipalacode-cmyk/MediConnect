export const SCHEMA_CONSTRAINTS = [
  'CREATE CONSTRAINT patient_id_unique IF NOT EXISTS FOR (p:Patient) REQUIRE p.id IS UNIQUE',
  'CREATE CONSTRAINT doctor_id_unique IF NOT EXISTS FOR (d:Doctor) REQUIRE d.id IS UNIQUE',
  'CREATE CONSTRAINT hospital_id_unique IF NOT EXISTS FOR (h:Hospital) REQUIRE h.id IS UNIQUE',
  'CREATE CONSTRAINT specialization_id_unique IF NOT EXISTS FOR (s:Specialization) REQUIRE s.id IS UNIQUE',
  'CREATE CONSTRAINT symptom_id_unique IF NOT EXISTS FOR (sym:Symptom) REQUIRE sym.id IS UNIQUE',
  'CREATE CONSTRAINT service_id_unique IF NOT EXISTS FOR (ms:MedicalService) REQUIRE ms.id IS UNIQUE',
  'CREATE CONSTRAINT user_email_unique IF NOT EXISTS FOR (u:User) REQUIRE u.email IS UNIQUE',
];

export const CYPHER_QUERIES = {
  findDoctors: `
    MATCH (d:Doctor)-[:SPECIALIZES_IN]->(s:Specialization)
    MATCH (d)-[:WORKS_AT]->(h:Hospital)
    WHERE ($search = '' OR toLower(d.name) CONTAINS toLower($search) OR toLower(d.qualifications) CONTAINS toLower($search))
      AND ($specialization = '' OR toLower(s.name) CONTAINS toLower($specialization) OR s.id = $specialization)
      AND ($hospital = '' OR toLower(h.name) CONTAINS toLower($hospital) OR h.id = $hospital)
      AND ($location = '' OR toLower(h.location) CONTAINS toLower($location))
      AND ($minExperience = 0 OR d.experienceYears >= $minExperience)
      AND ($verifiedOnly = false OR d.verified = true)
    RETURN d, s, h
    ORDER BY d.verified DESC, d.experienceYears DESC, d.name ASC
  `,

  findDoctorById: `
    MATCH (d:Doctor {id: $id})-[:SPECIALIZES_IN]->(s:Specialization)
    MATCH (d)-[:WORKS_AT]->(h:Hospital)
    OPTIONAL MATCH (sym:Symptom)-[:MAY_RELATE_TO]->(s)
    OPTIONAL MATCH (h)-[:OFFERS]->(ms:MedicalService)
    RETURN d, s, h, collect(DISTINCT sym) AS symptoms, collect(DISTINCT ms) AS services
  `,

  findHospitals: `
    MATCH (h:Hospital)
    OPTIONAL MATCH (d:Doctor)-[:WORKS_AT]->(h)
    OPTIONAL MATCH (d)-[:SPECIALIZES_IN]->(s:Specialization)
    OPTIONAL MATCH (h)-[:OFFERS]->(ms:MedicalService)
    WITH h,
         collect(DISTINCT d) AS doctors,
         collect(DISTINCT s) AS specializations,
         collect(DISTINCT ms) AS services
    WHERE ($search = '' OR toLower(h.name) CONTAINS toLower($search) OR toLower(h.location) CONTAINS toLower($search))
      AND ($location = '' OR toLower(h.location) CONTAINS toLower($location))
      AND ($specialization = '' OR any(sp IN specializations WHERE toLower(sp.name) CONTAINS toLower($specialization) OR sp.id = $specialization))
      AND ($service = '' OR any(srv IN services WHERE toLower(srv.name) CONTAINS toLower($service) OR srv.id = $service))
    RETURN h, doctors, specializations, services
    ORDER BY h.name ASC
  `,

  findHospitalById: `
    MATCH (h:Hospital {id: $id})
    OPTIONAL MATCH (d:Doctor)-[:WORKS_AT]->(h)
    OPTIONAL MATCH (d)-[:SPECIALIZES_IN]->(s:Specialization)
    OPTIONAL MATCH (h)-[:OFFERS]->(ms:MedicalService)
    RETURN h, collect(DISTINCT {doctor: d, specialization: s}) AS doctorEntries, collect(DISTINCT s) AS specializations, collect(DISTINCT ms) AS services
  `,

  findSymptomToDoctorPaths: `
    MATCH (sym:Symptom)-[:MAY_RELATE_TO]->(s:Specialization)<-[:SPECIALIZES_IN]-(d:Doctor)-[:WORKS_AT]->(h:Hospital)
    WHERE ($symptom = '' OR toLower(sym.name) CONTAINS toLower($symptom) OR sym.id = $symptom)
      AND ($location = '' OR toLower(h.location) CONTAINS toLower($location))
    OPTIONAL MATCH (h)-[:OFFERS]->(ms:MedicalService)
    RETURN sym, s, d, h, collect(DISTINCT ms) AS services
    ORDER BY d.verified DESC, d.experienceYears DESC
  `,

  getFullGraph: `
    MATCH (n)
    WHERE NOT n:User AND NOT n:SearchLog
    OPTIONAL MATCH (n)-[r]->(m)
    WHERE m IS NOT NULL AND NOT m:User AND NOT m:SearchLog
    RETURN n, r, m
  `,

  getShortestPathBetween: `
    MATCH (a {id: $sourceId}), (b {id: $targetId})
    MATCH p = shortestPath((a)-[*..6]-(b))
    RETURN nodes(p) AS pathNodes, relationships(p) AS pathRels
  `,

  getAnalyticsSummary: `
    MATCH (d:Doctor)
    WITH count(d) AS totalDoctors,
         sum(CASE WHEN d.verified = true THEN 1 ELSE 0 END) AS verifiedDoctors,
         sum(CASE WHEN d.isDemo = true THEN 1 ELSE 0 END) AS demoDoctors
    MATCH (h:Hospital)
    WITH totalDoctors, verifiedDoctors, demoDoctors,
         count(h) AS totalHospitals,
         sum(CASE WHEN h.isDemo = true THEN 1 ELSE 0 END) AS demoHospitals
    MATCH (s:Specialization)
    WITH totalDoctors, verifiedDoctors, demoDoctors, totalHospitals, demoHospitals,
         count(s) AS totalSpecializations
    MATCH (p:Patient)
    RETURN totalDoctors, verifiedDoctors, demoDoctors, totalHospitals, demoHospitals, totalSpecializations, count(p) AS totalPatients
  `,
};
