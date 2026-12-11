import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  MapPin,
  Phone,
  Mail,
  BadgeCheck,
  Network,
  ClipboardList,
} from 'lucide-react';
import { hospitalApi } from '../services/api';
import { AppLayout } from '../components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { DoctorAvatar } from '../components/DoctorAvatar';

export function HospitalProfilePage() {
  const { id } = useParams();
  const [hospital, setHospital] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await hospitalApi.get(id);
        setHospital(res.data.hospital);
      } catch {
        setHospital(null);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  return (
    <AppLayout
      title={hospital?.name || 'Hospital Profile'}
      subtitle="Connected specialists, medical services, and facility details"
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Button asChild variant="outline" size="sm">
            <Link to="/hospitals">
              <ArrowLeft className="h-4 w-4" /> Back to Hospitals
            </Link>
          </Button>
          {hospital && (
            <Button asChild variant="accent" size="sm">
              <Link to={`/explorer?focus=${encodeURIComponent(hospital.id)}`}>
                <Network className="h-4 w-4" /> Open in Graph Explorer
              </Link>
            </Button>
          )}
        </div>

        {loading ? (
          <Card className="h-64 animate-pulse bg-sky-50/40" />
        ) : !hospital ? (
          <Card className="p-8 text-center text-sm text-slate-600">Hospital not found.</Card>
        ) : (
          <>
            <Card className="p-6">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="h-14 w-14 rounded-2xl bg-navy-800 text-cyan-300 flex items-center justify-center shrink-0">
                    <Building2 className="h-7 w-7" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="font-display text-2xl font-bold text-navy-900">
                        {hospital.name}
                      </h2>
                      {hospital.isDemo && <Badge variant="slate">Demo Data</Badge>}
                    </div>
                    <p className="text-sm text-teal-700 font-medium mt-0.5">
                      {hospital.type} • {hospital.beds} Beds • {hospital.accreditation}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-teal-600" />
                        {hospital.address}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="h-4 w-4 text-teal-600" />
                        {hospital.phone}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Mail className="h-4 w-4 text-teal-600" />
                        {hospital.email}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            <div className="grid lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-4">
                <h3 className="font-display text-lg font-bold text-navy-900">
                  Associated Doctors ({hospital.doctors?.length || 0})
                </h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  {(hospital.doctors || []).map((doc) => (
                    <Card key={doc.id} className="p-4">
                      <div className="flex items-start gap-3">
                        <DoctorAvatar doctor={doc} size="sm" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <p className="font-semibold text-sm text-navy-900 truncate">
                              {doc.name}
                            </p>
                            {doc.verified === true && (
                              <BadgeCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                            )}
                          </div>
                          <p className="text-xs font-medium text-teal-700">
                            {doc.specialization?.name}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-1">{doc.qualifications}</p>
                          <p className="text-[11px] text-slate-600 mt-1">
                            {doc.experienceYears} years experience
                          </p>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 space-y-5">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Connected Specializations</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-wrap gap-2">
                    {(hospital.specializations || []).map((sp) => (
                      <Badge key={sp.id} variant="teal">
                        {sp.name}
                      </Badge>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <ClipboardList className="h-4 w-4 text-teal-600" />
                      Medical Services ([:OFFERS])
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {(hospital.servicesList || []).map((srv) => (
                      <div
                        key={srv.id}
                        className="flex items-center justify-between rounded-xl bg-sky-50/70 border border-sky-100 px-3 py-2 text-xs"
                      >
                        <span className="font-medium text-navy-800">{srv.name}</span>
                        <Badge variant="cyan">{srv.category}</Badge>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Facilities</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-wrap gap-2">
                    {(hospital.facilities || []).map((fac) => (
                      <Badge key={fac} variant="slate">
                        {fac}
                      </Badge>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
