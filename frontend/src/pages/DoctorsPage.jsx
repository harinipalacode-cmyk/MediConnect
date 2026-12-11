import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  BadgeCheck,
  Building2,
  MapPin,
  BriefcaseMedical,
  Award,
  Network,
  FilterX,
} from 'lucide-react';
import { doctorApi, specializationApi, hospitalApi } from '../services/api';
import { AppLayout } from '../components/layout/AppLayout';
import { Card } from '../components/ui/card';
import { Input, Select } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { DoctorAvatar } from '../components/DoctorAvatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';

export function DoctorsPage() {
  const [searchParams] = useSearchParams();
  const [doctors, setDoctors] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState(searchParams.get('specialization') || '');
  const [hospital, setHospital] = useState('');
  const [minExperience, setMinExperience] = useState('0');

  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [profileDetail, setProfileDetail] = useState(null);

  useEffect(() => {
    async function loadMeta() {
      try {
        const [specRes, hospRes] = await Promise.all([
          specializationApi.list(),
          hospitalApi.list({}),
        ]);
        setSpecializations(specRes.data.specializations || []);
        setHospitals(hospRes.data.hospitals || []);
      } catch {
        // ignore
      }
    }
    loadMeta();
  }, []);

  useEffect(() => {
    let active = true;
    async function fetchDoctors() {
      setLoading(true);
      try {
        const res = await doctorApi.list({
          search,
          specialization,
          hospital,
          minExperience,
        });
        if (active) setDoctors(res.data.doctors || []);
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    }
    const timer = setTimeout(fetchDoctors, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, specialization, hospital, minExperience]);

  const openProfile = async (doc) => {
    setSelectedDoctor(doc);
    setProfileDetail(doc);
    try {
      const res = await doctorApi.get(doc.id);
      setProfileDetail(res.data.doctor);
    } catch {
      // keep summary
    }
  };

  const resetFilters = () => {
    setSearch('');
    setSpecialization('');
    setHospital('');
    setMinExperience('0');
  };

  return (
    <AppLayout
      title="Doctor Discovery"
      subtitle="Search specialists connected across hospitals and medical specializations"
    >
      <div className="space-y-6">
        {/* Filter Bar */}
        <Card className="p-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="relative lg:col-span-2">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search doctor name or qualification..."
                className="pl-9"
              />
            </div>

            <Select value={specialization} onChange={(e) => setSpecialization(e.target.value)}>
              <option value="">All Specializations</option>
              {specializations.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </Select>

            <Select value={hospital} onChange={(e) => setHospital(e.target.value)}>
              <option value="">All Hospitals</option>
              {hospitals.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </Select>

            <div className="flex gap-2">
              <Select value={minExperience} onChange={(e) => setMinExperience(e.target.value)}>
                <option value="0">Any Experience</option>
                <option value="5">5+ Years</option>
                <option value="10">10+ Years</option>
                <option value="15">15+ Years</option>
              </Select>
              <Button variant="outline" size="icon" onClick={resetFilters} title="Reset filters">
                <FilterX className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>

        {/* Results Count */}
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing <strong className="text-navy-800">{doctors.length}</strong> specialist(s)
          </span>
          <Badge variant="slate">Demo records are fictional demonstration profiles</Badge>
        </div>

        {/* Doctor Grid */}
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="h-52 animate-pulse bg-sky-50/40" />
            ))}
          </div>
        ) : doctors.length === 0 ? (
          <Card className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-navy-800">
              No doctors matched your current filter combination.
            </p>
            <Button variant="outline" size="sm" onClick={resetFilters}>
              Clear All Filters
            </Button>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {doctors.map((doc) => (
              <Card
                key={doc.id}
                className="p-5 flex flex-col justify-between hover:shadow-soft transition-all"
              >
                <div>
                  <div className="flex items-start gap-3.5">
                    <DoctorAvatar doctor={doc} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display font-bold text-base text-navy-900 truncate">
                          {doc.name}
                        </h3>
                      </div>
                      <p className="text-xs font-semibold text-teal-700 mt-0.5">
                        {doc.specialization?.name}
                      </p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {doc.verified === true && (
                          <Badge variant="verified">
                            <BadgeCheck className="h-3 w-3" /> Verified Profile
                          </Badge>
                        )}
                        {doc.isDemo && (
                          <Badge variant="slate" className="text-[10px]">
                            Demo Data
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 text-xs text-slate-600 border-t border-sky-50 pt-3">
                    <div className="flex items-start gap-2">
                      <Award className="h-3.5 w-3.5 text-teal-600 shrink-0 mt-0.5" />
                      <span className="line-clamp-1">{doc.qualifications}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <BriefcaseMedical className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                      <span>{doc.experienceYears} years experience</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Building2 className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                      <span className="truncate">{doc.hospital?.name}</span>
                    </div>
                    {doc.hospital?.location && (
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                        <span>{doc.hospital.location}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-sky-100 flex items-center justify-between gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => openProfile(doc)}
                  >
                    View Profile
                  </Button>
                  <Button asChild variant="ghost" size="sm" title="Inspect in Graph Explorer">
                    <Link to={`/explorer?focus=${encodeURIComponent(doc.id)}`}>
                      <Network className="h-4 w-4 text-teal-600" />
                    </Link>
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Doctor Profile Modal */}
      <Dialog open={Boolean(selectedDoctor)} onOpenChange={(open) => !open && setSelectedDoctor(null)}>
        <DialogContent>
          {profileDetail && (
            <div className="space-y-5">
              <DialogHeader>
                <div className="flex items-start gap-4">
                  <DoctorAvatar doctor={profileDetail} size="lg" />
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <DialogTitle>{profileDetail.name}</DialogTitle>
                      {profileDetail.verified === true && (
                        <Badge variant="verified">
                          <BadgeCheck className="h-3.5 w-3.5" /> Verified Profile
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-teal-700 mt-0.5">
                      {profileDetail.specialization?.name} • {profileDetail.experienceYears} yrs experience
                    </p>
                    <p className="text-xs text-slate-500 mt-1">{profileDetail.qualifications}</p>
                  </div>
                </div>
              </DialogHeader>

              {profileDetail.bio && (
                <p className="text-sm text-slate-600 leading-relaxed bg-sky-50/70 rounded-xl p-3.5 border border-sky-100">
                  {profileDetail.bio}
                </p>
              )}

              <div className="grid sm:grid-cols-2 gap-4 text-xs">
                <div className="rounded-xl border border-sky-100 p-3.5 space-y-1.5">
                  <p className="font-semibold text-navy-800">Hospital Affiliation</p>
                  <p className="font-medium text-slate-800">{profileDetail.hospital?.name}</p>
                  <p className="text-slate-500">{profileDetail.hospital?.location}</p>
                  <p className="text-slate-500">{profileDetail.hospital?.phone}</p>
                  {profileDetail.hospital?.id && (
                    <Link
                      to={`/hospitals/${profileDetail.hospital.id}`}
                      className="inline-block pt-1 font-semibold text-teal-600 hover:underline"
                    >
                      View Hospital Profile →
                    </Link>
                  )}
                </div>

                <div className="rounded-xl border border-sky-100 p-3.5 space-y-2">
                  <p className="font-semibold text-navy-800">Consultation & Languages</p>
                  <p className="text-slate-600">Mode: {profileDetail.consultationMode}</p>
                  <div className="flex flex-wrap gap-1">
                    {(profileDetail.languages || ['English']).map((lang) => (
                      <Badge key={lang} variant="slate">
                        {lang}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              {profileDetail.relatedSymptoms?.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-navy-800">
                    Connected Informational Symptom Nodes ([:MAY_RELATE_TO])
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {profileDetail.relatedSymptoms.map((sym) => (
                      <Badge key={sym.id} variant="amber">
                        {sym.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-sky-100">
                <Button asChild variant="accent" size="sm">
                  <Link to={`/explorer?focus=${encodeURIComponent(profileDetail.id)}`}>
                    <Network className="h-4 w-4" /> Explore Graph Relationships
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
