import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  Stethoscope,
  Building2,
  HeartPulse,
  Search,
  Database,
  Info,
} from 'lucide-react';
import { analyticsApi } from '../services/api';
import { AppLayout } from '../components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Badge } from '../components/ui/badge';

const PIE_COLORS = ['#0f2942', '#0d9488', '#0284c7', '#0891b2', '#6366f1'];

export function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi
      .get()
      .then((res) => setData(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const summary = data?.summary || {};

  return (
    <AppLayout
      title="Healthcare Graph Analytics"
      subtitle="Distribution metrics across specializations, hospital locations, and discovery activity"
    >
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="h-28 animate-pulse bg-sky-50/40" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Demo vs Live Data Distinction Banner */}
          <Card className="p-4 bg-sky-50/80 border-sky-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs text-navy-800">
              <Info className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">Data Transparency:</span> Metrics below distinguish{' '}
                <strong>fictional demonstration seed records</strong> from{' '}
                <strong>newly registered/live user records & searches</strong>.
              </div>
            </div>
            <Badge variant={data?.dataSource === 'neo4j' ? 'verified' : 'cyan'} className="shrink-0">
              <Database className="h-3 w-3" />
              {data?.dataSource === 'neo4j' ? 'Neo4j Live Metrics' : 'Demo Graph Store Metrics'}
            </Badge>
          </Card>

          {/* KPI Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">Total Registered Doctors</p>
                  <p className="font-display text-3xl font-bold text-navy-900 mt-1">
                    {summary.totalDoctors ?? 0}
                  </p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-navy-50 text-navy-800 flex items-center justify-center">
                  <Stethoscope className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                <Badge variant="verified">{summary.verifiedDoctors ?? 0} Verified</Badge>
                <Badge variant="slate">{summary.demoDoctors ?? 0} Demo</Badge>
                <Badge variant="teal">{summary.realDoctors ?? 0} Live Added</Badge>
              </div>
            </Card>

            <Card className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">Total Hospitals</p>
                  <p className="font-display text-3xl font-bold text-navy-900 mt-1">
                    {summary.totalHospitals ?? 0}
                  </p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center">
                  <Building2 className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                <Badge variant="slate">{summary.demoHospitals ?? 0} Demo</Badge>
                <Badge variant="teal">{summary.realHospitals ?? 0} Live Added</Badge>
              </div>
            </Card>

            <Card className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">Specializations</p>
                  <p className="font-display text-3xl font-bold text-navy-900 mt-1">
                    {summary.totalSpecializations ?? 0}
                  </p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                  <HeartPulse className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-[11px] text-slate-500">
                Connected to {summary.totalPatients ?? 0} patient node(s)
              </p>
            </Card>

            <Card className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">Healthcare Discovery Searches</p>
                  <p className="font-display text-3xl font-bold text-navy-900 mt-1">
                    {summary.totalSearches ?? 0}
                  </p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                  <Search className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                <Badge variant="slate">{summary.demoSearches ?? 0} Demo</Badge>
                <Badge variant="cyan">{summary.liveSearches ?? 0} Live Session</Badge>
              </div>
            </Card>
          </div>

          {/* Recharts Grid */}
          <div className="grid lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>Doctor Distribution by Specialization</CardTitle>
                <CardDescription>
                  Total specialists vs verified profiles across Neo4j Specialization nodes
                </CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data?.doctorsBySpecialization || []}
                    margin={{ top: 10, right: 16, left: -10, bottom: 30 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11, fill: '#475569' }}
                      angle={-20}
                      textAnchor="end"
                    />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="count" name="Total Doctors" fill="#0f2942" radius={[6, 6, 0, 0]} />
                    <Bar
                      dataKey="verifiedCount"
                      name="Verified Profiles"
                      fill="#0d9488"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle>Hospital Distribution by Location</CardTitle>
                <CardDescription>Regional spread across connected hospital hubs</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data?.hospitalsByLocation || []}
                      dataKey="count"
                      nameKey="location"
                      cx="50%"
                      cy="45%"
                      outerRadius={90}
                      label={({ location, count }) => `${location} (${count})`}
                    >
                      {(data?.hospitalsByLocation || []).map((_entry, index) => (
                        <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Recent Discovery Log */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recent Discovery Query Log</CardTitle>
              <CardDescription>
                Shows live session searches alongside initial demonstration entries
              </CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-sky-100 text-slate-500">
                    <th className="py-2 pr-4 font-semibold">Query</th>
                    <th className="py-2 pr-4 font-semibold">Source</th>
                    <th className="py-2 pr-4 font-semibold">Matches</th>
                    <th className="py-2 font-semibold">Classification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(data?.recentSearches || []).map((log) => (
                    <tr key={log.id}>
                      <td className="py-2.5 pr-4 font-medium text-navy-800">{log.query}</td>
                      <td className="py-2.5 pr-4 text-slate-600">{log.source}</td>
                      <td className="py-2.5 pr-4 text-slate-600">{log.resultCount}</td>
                      <td className="py-2.5">
                        <Badge variant={log.isDemo ? 'slate' : 'teal'}>
                          {log.isDemo ? 'Demo Seed' : 'Live Session'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      )}
    </AppLayout>
  );
}
