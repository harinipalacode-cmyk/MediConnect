import React, { useEffect, useState } from 'react';
import {
  BadgeCheck,
  ShieldCheck,
  Trash2,
  Plus,
  Building2,
  Stethoscope,
  Users,
  HeartPulse,
  XCircle,
} from 'lucide-react';
import { adminApi } from '../services/api';
import { AppLayout } from '../components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/tabs';
import { Input, Select } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';

export function AdminPage() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  // New Doctor Form
  const [docForm, setDocForm] = useState({
    name: '',
    email: '',
    phone: '+91 98400 33333',
    specializationId: '',
    hospitalId: '',
    qualifications: 'MBBS, MD',
    experienceYears: '5',
    verified: true,
  });

  // New Hospital Form
  const [hospForm, setHospForm] = useState({
    name: '',
    location: 'Coimbatore',
    address: '',
    phone: '+91 422 250 1111',
    type: 'Multispecialty Hospital',
    beds: '200',
  });

  // New Specialization Form
  const [specForm, setSpecForm] = useState({
    name: '',
    description: '',
  });

  const loadOverview = async () => {
    setLoading(true);
    try {
      const res = await adminApi.overview();
      setOverview(res.data);
      setDocForm((prev) => ({
        ...prev,
        specializationId: prev.specializationId || res.data.specializations?.[0]?.id || '',
        hospitalId: prev.hospitalId || res.data.hospitals?.[0]?.id || '',
      }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const notify = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const handleToggleVerify = async (doc) => {
    try {
      await adminApi.verifyDoctor(doc.id, !doc.verified);
      notify(`${doc.name} verification updated.`);
      await loadOverview();
    } catch (err) {
      notify(err.response?.data?.error || 'Failed to update verification.');
    }
  };

  const handleCreateDoctor = async (e) => {
    e.preventDefault();
    try {
      await adminApi.createDoctor({
        ...docForm,
        experienceYears: Number(docForm.experienceYears) || 1,
      });
      setDocForm((prev) => ({ ...prev, name: '', email: '' }));
      notify('Doctor added to healthcare graph.');
      await loadOverview();
    } catch (err) {
      notify(err.response?.data?.error || 'Failed to add doctor.');
    }
  };

  const handleDeleteDoctor = async (id) => {
    await adminApi.deleteDoctor(id);
    notify('Doctor removed.');
    await loadOverview();
  };

  const handleCreateHospital = async (e) => {
    e.preventDefault();
    try {
      await adminApi.createHospital({ ...hospForm, beds: Number(hospForm.beds) || 150 });
      setHospForm((prev) => ({ ...prev, name: '', address: '' }));
      notify('Hospital added to healthcare graph.');
      await loadOverview();
    } catch (err) {
      notify(err.response?.data?.error || 'Failed to add hospital.');
    }
  };

  const handleDeleteHospital = async (id) => {
    await adminApi.deleteHospital(id);
    notify('Hospital removed.');
    await loadOverview();
  };

  const handleCreateSpec = async (e) => {
    e.preventDefault();
    try {
      await adminApi.createSpecialization(specForm);
      setSpecForm({ name: '', description: '' });
      notify('Specialization created.');
      await loadOverview();
    } catch (err) {
      notify(err.response?.data?.error || 'Failed to create specialization.');
    }
  };

  const handleDeleteSpec = async (id) => {
    await adminApi.deleteSpecialization(id);
    notify('Specialization removed.');
    await loadOverview();
  };

  const summary = overview?.analytics?.summary || {};

  return (
    <AppLayout
      title="Admin Governance Console"
      subtitle="Verify doctor profiles, manage healthcare entities, and oversee graph statistics"
    >
      <div className="space-y-6">
        {feedback && (
          <div className="rounded-xl bg-teal-50 border border-teal-200 px-4 py-2.5 text-xs font-semibold text-teal-800">
            {feedback}
          </div>
        )}

        {/* Platform Statistics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Doctors', val: summary.totalDoctors ?? 0, icon: Stethoscope },
            { label: 'Verified Doctors', val: summary.verifiedDoctors ?? 0, icon: ShieldCheck },
            { label: 'Hospitals', val: summary.totalHospitals ?? 0, icon: Building2 },
            { label: 'Patients', val: summary.totalPatients ?? 0, icon: Users },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <Card key={s.label} className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500">{s.label}</p>
                  <p className="font-display text-2xl font-bold text-navy-900">{s.val}</p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-sky-50 text-teal-700 flex items-center justify-center">
                  <Icon className="h-5 w-5" />
                </div>
              </Card>
            );
          })}
        </div>

        {loading && !overview ? (
          <Card className="h-64 animate-pulse bg-sky-50/40" />
        ) : (
          <Tabs defaultValue="doctors">
            <TabsList>
              <TabsTrigger value="doctors">Manage Doctors</TabsTrigger>
              <TabsTrigger value="hospitals">Manage Hospitals</TabsTrigger>
              <TabsTrigger value="specializations">Specializations</TabsTrigger>
              <TabsTrigger value="patients">Patients</TabsTrigger>
            </TabsList>

            {/* Doctors Management */}
            <TabsContent value="doctors" className="space-y-5">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Add New Doctor</CardTitle>
                  <CardDescription>Creates a Doctor node with SPECIALIZES_IN and WORKS_AT edges.</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateDoctor} className="grid sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    <Input
                      required
                      placeholder="Dr. Full Name"
                      value={docForm.name}
                      onChange={(e) => setDocForm({ ...docForm, name: e.target.value })}
                    />
                    <Input
                      required
                      type="email"
                      placeholder="Email"
                      value={docForm.email}
                      onChange={(e) => setDocForm({ ...docForm, email: e.target.value })}
                    />
                    <Select
                      value={docForm.specializationId}
                      onChange={(e) => setDocForm({ ...docForm, specializationId: e.target.value })}
                    >
                      {(overview?.specializations || []).map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </Select>
                    <Select
                      value={docForm.hospitalId}
                      onChange={(e) => setDocForm({ ...docForm, hospitalId: e.target.value })}
                    >
                      {(overview?.hospitals || []).map((h) => (
                        <option key={h.id} value={h.id}>{h.name}</option>
                      ))}
                    </Select>
                    <Input
                      required
                      placeholder="Qualifications"
                      value={docForm.qualifications}
                      onChange={(e) => setDocForm({ ...docForm, qualifications: e.target.value })}
                    />
                    <Button type="submit" variant="accent">
                      <Plus className="h-4 w-4" /> Add Doctor
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-5 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-sky-100 text-slate-500">
                        <th className="py-2 pr-3 font-semibold">Doctor</th>
                        <th className="py-2 pr-3 font-semibold">Specialization</th>
                        <th className="py-2 pr-3 font-semibold">Hospital</th>
                        <th className="py-2 pr-3 font-semibold">Experience</th>
                        <th className="py-2 pr-3 font-semibold">Verification</th>
                        <th className="py-2 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(overview?.doctors || []).map((doc) => (
                        <tr key={doc.id}>
                          <td className="py-3 pr-3">
                            <p className="font-semibold text-navy-900">{doc.name}</p>
                            <p className="text-[11px] text-slate-500">{doc.qualifications}</p>
                          </td>
                          <td className="py-3 pr-3">{doc.specialization?.name}</td>
                          <td className="py-3 pr-3">{doc.hospital?.name}</td>
                          <td className="py-3 pr-3">{doc.experienceYears} yrs</td>
                          <td className="py-3 pr-3">
                            {doc.verified ? (
                              <Badge variant="verified">
                                <BadgeCheck className="h-3 w-3" /> Verified
                              </Badge>
                            ) : (
                              <Badge variant="amber">Unverified</Badge>
                            )}
                          </td>
                          <td className="py-3 text-right space-x-2 whitespace-nowrap">
                            <Button
                              size="sm"
                              variant={doc.verified ? 'outline' : 'accent'}
                              onClick={() => handleToggleVerify(doc)}
                            >
                              {doc.verified ? (
                                <>
                                  <XCircle className="h-3.5 w-3.5" /> Unverify
                                </>
                              ) : (
                                <>
                                  <BadgeCheck className="h-3.5 w-3.5" /> Verify
                                </>
                              )}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeleteDoctor(doc.id)}
                              className="text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Hospitals Management */}
            <TabsContent value="hospitals" className="space-y-5">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Add New Hospital</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateHospital} className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    <Input
                      required
                      placeholder="Hospital Name"
                      value={hospForm.name}
                      onChange={(e) => setHospForm({ ...hospForm, name: e.target.value })}
                    />
                    <Input
                      required
                      placeholder="City / Location"
                      value={hospForm.location}
                      onChange={(e) => setHospForm({ ...hospForm, location: e.target.value })}
                    />
                    <Input
                      placeholder="Street Address"
                      value={hospForm.address}
                      onChange={(e) => setHospForm({ ...hospForm, address: e.target.value })}
                    />
                    <Input
                      placeholder="Type (e.g. Multispecialty)"
                      value={hospForm.type}
                      onChange={(e) => setHospForm({ ...hospForm, type: e.target.value })}
                    />
                    <Button type="submit" variant="accent">
                      <Plus className="h-4 w-4" /> Add Hospital
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <div className="grid md:grid-cols-2 gap-4">
                {(overview?.hospitals || []).map((h) => (
                  <Card key={h.id} className="p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-sm text-navy-900">{h.name}</p>
                      <p className="text-xs text-slate-500">
                        {h.location} • {h.doctors?.length || 0} connected doctors
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDeleteHospital(h.id)}
                      className="text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* Specializations Management */}
            <TabsContent value="specializations" className="space-y-5">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Add Specialization</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateSpec} className="grid sm:grid-cols-3 gap-3">
                    <Input
                      required
                      placeholder="Specialization Name"
                      value={specForm.name}
                      onChange={(e) => setSpecForm({ ...specForm, name: e.target.value })}
                    />
                    <Input
                      placeholder="Description"
                      value={specForm.description}
                      onChange={(e) => setSpecForm({ ...specForm, description: e.target.value })}
                    />
                    <Button type="submit" variant="accent">
                      <Plus className="h-4 w-4" /> Add Specialization
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {(overview?.specializations || []).map((s) => (
                  <Card key={s.id} className="p-4 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm text-navy-900 inline-flex items-center gap-1.5">
                          <HeartPulse className="h-4 w-4 text-teal-600" />
                          {s.name}
                        </span>
                        <Badge variant="cyan">{s.doctorCount} docs</Badge>
                      </div>
                      <p className="text-xs text-slate-500 mt-1.5">{s.description}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteSpec(s.id)}
                      className="text-rose-600 border-rose-200 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </Button>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* Patients Management */}
            <TabsContent value="patients">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Registered Patients</CardTitle>
                </CardHeader>
                <CardContent className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-sky-100 text-slate-500">
                        <th className="py-2 pr-4 font-semibold">Patient Name</th>
                        <th className="py-2 pr-4 font-semibold">Email</th>
                        <th className="py-2 pr-4 font-semibold">City</th>
                        <th className="py-2 font-semibold">Care Needs ([:SEEKS_CARE_FOR])</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(overview?.patients || []).map((p) => (
                        <tr key={p.id}>
                          <td className="py-3 pr-4 font-semibold text-navy-900">{p.name}</td>
                          <td className="py-3 pr-4 text-slate-600">{p.email}</td>
                          <td className="py-3 pr-4 text-slate-600">{p.city}</td>
                          <td className="py-3">
                            <div className="flex flex-wrap gap-1">
                              {(p.symptoms || []).length === 0 ? (
                                <span className="text-slate-400">None linked</span>
                              ) : (
                                p.symptoms.map((sym) => (
                                  <Badge key={sym.id} variant="amber">
                                    {sym.name}
                                  </Badge>
                                ))
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </AppLayout>
  );
}
