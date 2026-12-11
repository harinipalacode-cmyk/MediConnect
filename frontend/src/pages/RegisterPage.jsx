import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { specializationApi, hospitalApi } from '../services/api';
import { Logo } from '../components/layout/Logo';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Input, Select } from '../components/ui/input';
import { Button } from '../components/ui/button';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('patient');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [city, setCity] = useState('Coimbatore');

  // Doctor fields
  const [specializationId, setSpecializationId] = useState('');
  const [hospitalId, setHospitalId] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [experienceYears, setExperienceYears] = useState('5');

  const [specializations, setSpecializations] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadOptions() {
      try {
        const [specRes, hospRes] = await Promise.all([
          specializationApi.list(),
          hospitalApi.list({}),
        ]);
        const specs = specRes.data.specializations || [];
        const hosps = hospRes.data.hospitals || [];
        setSpecializations(specs);
        setHospitals(hosps);
        if (specs.length) setSpecializationId(specs[0].id);
        if (hosps.length) setHospitalId(hosps[0].id);
      } catch {
        // handled silently
      }
    }
    loadOptions();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register({
        name,
        email,
        phone,
        password,
        role,
        city,
        ...(role === 'doctor'
          ? {
              specializationId,
              hospitalId,
              qualifications,
              experienceYears: Number(experienceYears) || 1,
            }
          : {}),
      });
      navigate('/dashboard');
    } catch (err) {
      const details = err.response?.data?.details;
      setError(
        details?.[0]?.message ||
          err.response?.data?.error ||
          'Registration failed. Please check your inputs.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f7ff] via-white to-[#ecfeff] flex flex-col justify-center py-10 px-4">
      <div className="max-w-lg w-full mx-auto space-y-6">
        <div className="flex justify-center">
          <Logo to="/" />
        </div>

        <Card className="p-2 shadow-soft border-sky-100">
          <CardHeader>
            <CardTitle className="text-2xl">Create your MediConnect account</CardTitle>
            <CardDescription>
              Join as a Patient to explore care networks or as a Doctor to connect your practice.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <div className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-sky-50 border border-sky-100">
              {['patient', 'doctor'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`py-2 rounded-lg text-sm font-semibold capitalize transition-all ${
                    role === r
                      ? 'bg-navy-800 text-white shadow-sm'
                      : 'text-slate-600 hover:text-navy-800'
                  }`}
                >
                  {r} Registration
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-navy-800">Full Name</label>
                  <Input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={role === 'doctor' ? 'Dr. Maya Patel' : 'Aarav Sharma'}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-navy-800">Phone Number</label>
                  <Input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98400 12345"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-navy-800">Email</label>
                  <Input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-navy-800">Password</label>
                  <Input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                  />
                </div>
              </div>

              {role === 'patient' && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-navy-800">City</label>
                  <Input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Coimbatore"
                  />
                </div>
              )}

              {role === 'doctor' && (
                <div className="space-y-3 pt-2 border-t border-sky-100">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-navy-800">Specialization</label>
                      <Select
                        value={specializationId}
                        onChange={(e) => setSpecializationId(e.target.value)}
                        required
                      >
                        {specializations.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-navy-800">Hospital Affiliation</label>
                      <Select
                        value={hospitalId}
                        onChange={(e) => setHospitalId(e.target.value)}
                        required
                      >
                        {hospitals.map((h) => (
                          <option key={h.id} value={h.id}>
                            {h.name} ({h.location})
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-navy-800">Qualifications</label>
                      <Input
                        required
                        value={qualifications}
                        onChange={(e) => setQualifications(e.target.value)}
                        placeholder="MBBS, MD, DM"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-navy-800">Experience (Years)</label>
                      <Input
                        type="number"
                        min="0"
                        max="60"
                        required
                        value={experienceYears}
                        onChange={(e) => setExperienceYears(e.target.value)}
                      />
                    </div>
                  </div>
                  <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    New doctor profiles are created as unverified until reviewed and verified by an
                    administrator.
                  </p>
                </div>
              )}

              <Button type="submit" className="w-full" disabled={submitting}>
                <UserPlus className="h-4 w-4" />
                {submitting ? 'Creating account...' : `Register as ${role}`}
              </Button>
            </form>

            <p className="text-center text-xs text-slate-500">
              Already registered?{' '}
              <Link to="/login" className="font-semibold text-teal-600 hover:underline">
                Sign in here
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
