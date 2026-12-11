import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Stethoscope,
  Building2,
  HeartPulse,
  Clock,
  ArrowRight,
  BadgeCheck,
  Bot,
  Activity,
  PlusCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { patientApi } from '../services/api';
import { AppLayout } from '../components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Input, Select } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { DoctorAvatar } from '../components/DoctorAvatar';

export function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSymptom, setSelectedSymptom] = useState('');
  const [savingSymptom, setSavingSymptom] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await patientApi.getDashboard();
        setData(res.data);
        if (res.data?.symptoms?.length) {
          setSelectedSymptom(res.data.symptoms[0].id);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    navigate(`/assistant?q=${encodeURIComponent(searchTerm.trim())}`);
  };

  const handleLinkSymptom = async () => {
    if (!selectedSymptom) return;
    setSavingSymptom(true);
    try {
      const res = await patientApi.addSymptom(selectedSymptom);
      setData(res.data);
    } catch {
      // ignore if non-patient role
    } finally {
      setSavingSymptom(false);
    }
  };

  return (
    <AppLayout
      title={`Welcome back, ${user?.name || 'Guest'}`}
      subtitle="Your personalized Neo4j healthcare discovery hub"
    >
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="h-28 animate-pulse bg-sky-50/50" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Search Healthcare Services Hero Bar */}
          <Card className="p-6 bg-gradient-to-r from-navy-900 to-navy-800 text-white border-0 shadow-soft">
            <div className="grid lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-2">
                <Badge className="bg-teal-500/20 text-cyan-300 border border-teal-400/30">
                  Graph-Powered Healthcare Search
                </Badge>
                <h2 className="font-display text-2xl font-bold">
                  Search Doctors, Hospitals & Healthcare Services
                </h2>
                <p className="text-xs sm:text-sm text-sky-100/80">
                  Ask in plain language (e.g., “Find cardiologists in Coimbatore”) or browse
                  connected specializations below.
                </p>
              </div>
              <form onSubmit={handleQuickSearch} className="lg:col-span-5 flex gap-2">
                <div className="relative flex-1">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Ask AI or search specialty, city..."
                    className="pl-9 bg-white text-slate-900 border-0 h-11 rounded-xl"
                  />
                </div>
                <Button type="submit" variant="accent" size="lg" className="shrink-0">
                  <Bot className="h-4 w-4" /> Ask AI
                </Button>
              </form>
            </div>
          </Card>

          {/* Healthcare Discovery Statistics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: 'Registered Doctors',
                value: data?.stats?.totalDoctors ?? 0,
                icon: Stethoscope,
                color: 'text-navy-800 bg-sky-50',
              },
              {
                label: 'Connected Hospitals',
                value: data?.stats?.totalHospitals ?? 0,
                icon: Building2,
                color: 'text-teal-700 bg-teal-50',
              },
              {
                label: 'Specializations',
                value: data?.stats?.totalSpecializations ?? 0,
                icon: HeartPulse,
                color: 'text-cyan-700 bg-cyan-50',
              },
              {
                label: 'Discovery Searches',
                value: data?.stats?.totalSearches ?? 0,
                icon: Activity,
                color: 'text-indigo-700 bg-indigo-50',
              },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <Card key={stat.label} className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-slate-500">{stat.label}</p>
                      <p className="font-display text-2xl font-bold text-navy-900 mt-1">
                        {stat.value}
                      </p>
                    </div>
                    <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${stat.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Main Grid: Recommended Doctors & Hospitals */}
          <div className="grid lg:grid-cols-12 gap-6">
            {/* Recommended Doctors */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-navy-900">
                  Recommended Doctors
                </h2>
                <Link
                  to="/doctors"
                  className="text-xs font-semibold text-teal-600 hover:underline inline-flex items-center gap-1"
                >
                  View All <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {(data?.recommendedDoctors || []).map((doc) => (
                  <Card key={doc.id} className="p-4 hover:shadow-soft transition-shadow">
                    <div className="flex items-start gap-3">
                      <DoctorAvatar doctor={doc} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-semibold text-sm text-navy-900 truncate">
                            {doc.name}
                          </h3>
                          {doc.verified && (
                            <BadgeCheck
                              className="h-4 w-4 text-emerald-600 shrink-0"
                              title="Verified Profile"
                            />
                          )}
                        </div>
                        <p className="text-xs font-medium text-teal-700">
                          {doc.specialization?.name}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                          {doc.qualifications}
                        </p>
                        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-600">
                          <span className="truncate">{doc.hospital?.name}</span>
                          <Badge variant="slate" className="shrink-0 ml-1">
                            {doc.experienceYears} yrs
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              {/* Recommended Hospitals */}
              <div className="flex items-center justify-between pt-2">
                <h2 className="font-display text-lg font-bold text-navy-900">
                  Recommended Hospitals
                </h2>
                <Link
                  to="/hospitals"
                  className="text-xs font-semibold text-teal-600 hover:underline inline-flex items-center gap-1"
                >
                  Explore Directory <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {(data?.recommendedHospitals || []).map((hosp) => (
                  <Card key={hosp.id} className="p-4 hover:shadow-soft transition-shadow">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          to={`/hospitals/${hosp.id}`}
                          className="font-semibold text-sm text-navy-900 hover:text-teal-700"
                        >
                          {hosp.name}
                        </Link>
                        <p className="text-xs text-slate-500 mt-0.5">{hosp.location}</p>
                      </div>
                      <Badge variant="cyan">{hosp.doctors?.length || 0} Doctors</Badge>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {(hosp.specializations || []).slice(0, 3).map((sp) => (
                        <Badge key={sp.id} variant="slate" className="text-[10px]">
                          {sp.name}
                        </Badge>
                      ))}
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            {/* Right Sidebar: Specializations, Symptoms & Recent Searches */}
            <div className="lg:col-span-5 space-y-5">
              {user?.role === 'patient' && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Track Informational Care Needs</CardTitle>
                    <CardDescription>
                      Connect a symptom node to update your graph-based specialist recommendations.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex gap-2">
                      <Select
                        value={selectedSymptom}
                        onChange={(e) => setSelectedSymptom(e.target.value)}
                      >
                        {(data?.symptoms || []).map((sym) => (
                          <option key={sym.id} value={sym.id}>
                            {sym.name}
                          </option>
                        ))}
                      </Select>
                      <Button
                        size="sm"
                        variant="accent"
                        onClick={handleLinkSymptom}
                        disabled={savingSymptom}
                        className="shrink-0"
                      >
                        <PlusCircle className="h-4 w-4" /> Link
                      </Button>
                    </div>
                    {data?.patient?.seeksCareFor?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {data.patient.seeksCareFor.map((symId) => {
                          const sym = data.symptoms.find((s) => s.id === symId);
                          return sym ? (
                            <Badge key={symId} variant="amber">
                              {sym.name}
                            </Badge>
                          ) : null;
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Available Specializations</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  {(data?.specializations || []).map((spec) => (
                    <Link
                      key={spec.id}
                      to={`/doctors?specialization=${encodeURIComponent(spec.name)}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-sky-100 bg-sky-50/70 px-3 py-1.5 text-xs font-medium text-navy-800 hover:bg-teal-50 hover:border-teal-200 transition-colors"
                    >
                      <span>{spec.name}</span>
                      <span className="text-[10px] font-semibold text-teal-700">
                        ({spec.doctorCount})
                      </span>
                    </Link>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Clock className="h-4 w-4 text-teal-600" />
                    Recent Discovery Searches
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  {(data?.recentSearches || []).length === 0 ? (
                    <p className="text-xs text-slate-500">No recent searches yet.</p>
                  ) : (
                    data.recentSearches.map((item, idx) => (
                      <button
                        key={idx}
                        onClick={() => navigate(`/assistant?q=${encodeURIComponent(item.query)}`)}
                        className="w-full text-left flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 hover:bg-sky-50 transition-colors"
                      >
                        <span className="text-xs font-medium text-navy-800 truncate pr-2">
                          {item.query}
                        </span>
                        <Badge variant="slate" className="shrink-0">
                          {item.resultCount ?? 0} hits
                        </Badge>
                      </button>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
