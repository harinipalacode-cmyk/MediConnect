import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  MapPin,
  Phone,
  Stethoscope,
  ArrowRight,
  Building2,
  FilterX,
} from 'lucide-react';
import { hospitalApi, specializationApi } from '../services/api';
import { AppLayout } from '../components/layout/AppLayout';
import { Card } from '../components/ui/card';
import { Input, Select } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';

export function HospitalsPage() {
  const [hospitals, setHospitals] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [specialization, setSpecialization] = useState('');

  useEffect(() => {
    specializationApi
      .list()
      .then((res) => setSpecializations(res.data.specializations || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await hospitalApi.list({ search, location, specialization });
        if (active) setHospitals(res.data.hospitals || []);
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    }
    const t = setTimeout(load, 200);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [search, location, specialization]);

  const reset = () => {
    setSearch('');
    setLocation('');
    setSpecialization('');
  };

  return (
    <AppLayout
      title="Hospital Discovery"
      subtitle="Discover healthcare facilities through connected doctors, specializations, and services"
    >
      <div className="space-y-6">
        <Card className="p-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search hospital name..."
                className="pl-9"
              />
            </div>

            <Select value={location} onChange={(e) => setLocation(e.target.value)}>
              <option value="">All Locations</option>
              <option value="Coimbatore">Coimbatore</option>
              <option value="Chennai">Chennai</option>
              <option value="Bengaluru">Bengaluru</option>
              <option value="Kochi">Kochi</option>
              <option value="Hyderabad">Hyderabad</option>
            </Select>

            <Select value={specialization} onChange={(e) => setSpecialization(e.target.value)}>
              <option value="">Filter by Connected Specialization</option>
              {specializations.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </Select>

            <Button variant="outline" onClick={reset} className="gap-2">
              <FilterX className="h-4 w-4" /> Reset Filters
            </Button>
          </div>
        </Card>

        {loading ? (
          <div className="grid md:grid-cols-2 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="h-56 animate-pulse bg-sky-50/40" />
            ))}
          </div>
        ) : hospitals.length === 0 ? (
          <Card className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-navy-800">
              No hospitals matched your filters.
            </p>
            <Button variant="outline" size="sm" onClick={reset}>
              Show All Hospitals
            </Button>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {hospitals.map((hosp) => (
              <Card key={hosp.id} className="p-6 flex flex-col justify-between hover:shadow-soft transition-all">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="h-11 w-11 rounded-xl bg-navy-800 text-cyan-300 flex items-center justify-center shrink-0">
                        <Building2 className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-bold text-navy-900">
                          {hosp.name}
                        </h3>
                        <p className="text-xs text-slate-500">{hosp.type}</p>
                      </div>
                    </div>
                    {hosp.isDemo && <Badge variant="slate">Demo Data</Badge>}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-teal-600" />
                      {hosp.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-teal-600" />
                      {hosp.phone}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Available Specializations ({hosp.specializations?.length || 0})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(hosp.specializations || []).map((sp) => (
                        <Badge key={sp.id} variant="teal">
                          {sp.name}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Key Facilities & Services
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(hosp.facilities || []).slice(0, 4).map((fac) => (
                        <Badge key={fac} variant="slate">
                          {fac}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-sky-100 flex items-center justify-between">
                  <span className="text-xs font-medium text-navy-800 inline-flex items-center gap-1.5">
                    <Stethoscope className="h-3.5 w-3.5 text-teal-600" />
                    {hosp.doctors?.length || 0} Associated Doctor(s)
                  </span>
                  <Button asChild size="sm" variant="accent">
                    <Link to={`/hospitals/${hosp.id}`}>
                      View Hospital Profile <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
