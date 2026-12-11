import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import {
  findUserByEmail,
  findUserById,
  registerUserAccount,
  getDoctorById,
} from '../services/graphService.js';

function signUserToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      patientId: user.patientId || null,
      doctorId: user.doctorId || null,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    patientId: user.patientId || null,
    doctorId: user.doctorId || null,
    isDemo: Boolean(user.isDemo),
  };
}

export async function register(req, res, next) {
  try {
    const {
      name,
      email,
      phone,
      password,
      role,
      city,
      specializationId,
      hospitalId,
      qualifications,
      experienceYears,
    } = req.body;

    if (!['patient', 'doctor'].includes(role)) {
      return res.status(400).json({ error: 'Public registration is allowed for patient or doctor roles only.' });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    if (role === 'doctor' && (!specializationId || !hospitalId || !qualifications)) {
      return res.status(400).json({
        error: 'Doctors must provide specialization, hospital affiliation, and qualifications.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const createdUser = await registerUserAccount({
      name,
      email,
      phone,
      passwordHash,
      role,
      city,
      specializationId,
      hospitalId,
      qualifications,
      experienceYears,
    });

    const token = signUserToken(createdUser);
    return res.status(201).json({
      message: 'Registration successful.',
      token,
      user: sanitizeUser(createdUser),
    });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signUserToken(user);
    let doctorProfile = null;
    if (user.role === 'doctor' && user.doctorId) {
      doctorProfile = await getDoctorById(user.doctorId);
    }

    return res.json({
      message: 'Login successful.',
      token,
      user: sanitizeUser(user),
      doctorProfile,
    });
  } catch (err) {
    return next(err);
  }
}

export async function logout(_req, res) {
  return res.json({ message: 'Logged out successfully.' });
}

export async function me(req, res, next) {
  try {
    const user = await findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User account not found.' });
    }
    let doctorProfile = null;
    if (user.role === 'doctor' && user.doctorId) {
      doctorProfile = await getDoctorById(user.doctorId);
    }
    return res.json({ user: sanitizeUser(user), doctorProfile });
  } catch (err) {
    return next(err);
  }
}
