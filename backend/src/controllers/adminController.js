import {
  getPatients,
  getDoctors,
  createDoctor,
  updateDoctor,
  verifyDoctorProfile,
  deleteDoctor,
  getHospitals,
  createHospital,
  updateHospital,
  deleteHospital,
  getSpecializations,
  createSpecialization,
  deleteSpecialization,
  getAnalyticsData,
} from '../services/graphService.js';

export async function getAdminOverview(_req, res, next) {
  try {
    const [patients, doctors, hospitals, specializations, analytics] = await Promise.all([
      getPatients(),
      getDoctors({}),
      getHospitals({}),
      getSpecializations(),
      getAnalyticsData(),
    ]);
    return res.json({ patients, doctors, hospitals, specializations, analytics });
  } catch (err) {
    return next(err);
  }
}

export async function adminCreateDoctor(req, res, next) {
  try {
    const doctor = await createDoctor(req.body);
    return res.status(201).json({ doctor });
  } catch (err) {
    return next(err);
  }
}

export async function adminUpdateDoctor(req, res, next) {
  try {
    const doctor = await updateDoctor(req.params.id, req.body);
    if (!doctor) return res.status(404).json({ error: 'Doctor not found.' });
    return res.json({ doctor });
  } catch (err) {
    return next(err);
  }
}

export async function adminVerifyDoctor(req, res, next) {
  try {
    const verified = req.body.verified !== undefined ? Boolean(req.body.verified) : true;
    const doctor = await verifyDoctorProfile(req.params.id, verified);
    if (!doctor) return res.status(404).json({ error: 'Doctor not found.' });
    return res.json({ message: `Doctor verification set to ${verified}.`, doctor });
  } catch (err) {
    return next(err);
  }
}

export async function adminDeleteDoctor(req, res, next) {
  try {
    const ok = await deleteDoctor(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Doctor not found.' });
    return res.json({ message: 'Doctor removed.' });
  } catch (err) {
    return next(err);
  }
}

export async function adminCreateHospital(req, res, next) {
  try {
    const hospital = await createHospital(req.body);
    return res.status(201).json({ hospital });
  } catch (err) {
    return next(err);
  }
}

export async function adminUpdateHospital(req, res, next) {
  try {
    const hospital = await updateHospital(req.params.id, req.body);
    if (!hospital) return res.status(404).json({ error: 'Hospital not found.' });
    return res.json({ hospital });
  } catch (err) {
    return next(err);
  }
}

export async function adminDeleteHospital(req, res, next) {
  try {
    const ok = await deleteHospital(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Hospital not found.' });
    return res.json({ message: 'Hospital removed.' });
  } catch (err) {
    return next(err);
  }
}

export async function adminCreateSpecialization(req, res, next) {
  try {
    const specialization = await createSpecialization(req.body);
    return res.status(201).json({ specialization });
  } catch (err) {
    return next(err);
  }
}

export async function adminDeleteSpecialization(req, res, next) {
  try {
    const ok = await deleteSpecialization(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Specialization not found.' });
    return res.json({ message: 'Specialization removed.' });
  } catch (err) {
    return next(err);
  }
}
