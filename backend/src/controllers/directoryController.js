import {
  getDoctors,
  getDoctorById,
  getHospitals,
  getHospitalById,
  getSpecializations,
  getPatientDashboardData,
  recordDiscoverySearch,
  linkPatientSymptom,
  getSymptoms,
  getMedicalServices,
} from '../services/graphService.js';

export async function listDoctors(req, res, next) {
  try {
    const { search, specialization, hospital, location, minExperience, verifiedOnly } = req.query;
    const doctors = await getDoctors({
      search,
      specialization,
      hospital,
      location,
      minExperience: Number(minExperience) || 0,
      verifiedOnly: verifiedOnly === 'true',
    });

    if (search && search.trim()) {
      await recordDiscoverySearch({
        userId: req.user?.patientId || req.user?.id || 'guest',
        query: search,
        source: 'doctor-discovery',
        resultCount: doctors.length,
      });
    }

    return res.json({ count: doctors.length, doctors });
  } catch (err) {
    return next(err);
  }
}

export async function getDoctor(req, res, next) {
  try {
    const doctor = await getDoctorById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found.' });
    }
    return res.json({ doctor });
  } catch (err) {
    return next(err);
  }
}

export async function listHospitals(req, res, next) {
  try {
    const { search, location, specialization, service } = req.query;
    const hospitals = await getHospitals({ search, location, specialization, service });

    if (search && search.trim()) {
      await recordDiscoverySearch({
        userId: req.user?.patientId || req.user?.id || 'guest',
        query: search,
        source: 'hospital-discovery',
        resultCount: hospitals.length,
      });
    }

    return res.json({ count: hospitals.length, hospitals });
  } catch (err) {
    return next(err);
  }
}

export async function getHospital(req, res, next) {
  try {
    const hospital = await getHospitalById(req.params.id);
    if (!hospital) {
      return res.status(404).json({ error: 'Hospital not found.' });
    }
    return res.json({ hospital });
  } catch (err) {
    return next(err);
  }
}

export async function listSpecializations(_req, res, next) {
  try {
    const specializations = await getSpecializations();
    return res.json({ count: specializations.length, specializations });
  } catch (err) {
    return next(err);
  }
}

export async function listSymptoms(_req, res, next) {
  try {
    const symptoms = await getSymptoms();
    return res.json({ count: symptoms.length, symptoms });
  } catch (err) {
    return next(err);
  }
}

export async function listServices(_req, res, next) {
  try {
    const services = await getMedicalServices();
    return res.json({ count: services.length, services });
  } catch (err) {
    return next(err);
  }
}

export async function patientDashboard(req, res, next) {
  try {
    const data = await getPatientDashboardData(req.user);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
}

export async function addPatientSymptom(req, res, next) {
  try {
    const patientId = req.user.patientId || req.user.id;
    const { symptomId } = req.body;
    await linkPatientSymptom(patientId, symptomId);
    const data = await getPatientDashboardData(req.user);
    return res.json({ message: 'Symptom care relationship updated.', ...data });
  } catch (err) {
    return next(err);
  }
}
