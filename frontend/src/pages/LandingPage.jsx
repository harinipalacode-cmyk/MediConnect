import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Building2,
  CheckCircle2,
  Database,
  GitBranch,
  HeartPulse,
  Network,
  Search,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { Logo } from '../components/layout/Logo';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { useAuth } from '../context/AuthContext';

export function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#f6fafe] text-slate-800 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-sky-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Logo to="/" />
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <Link to="/doctors" className="hover:text-navy-800 transition-colors">Doctors</Link>
            <Link to="/hospitals" className="hover:text-navy-800 transition-colors">Hospitals</Link>
            <Link to="/assistant" className="hover:text-navy-800 transition-colors">AI Assistant</Link>
            <Link to="/explorer" className="hover:text-navy-800 transition-colors">Graph Explorer</Link>
            <Link to="/analytics" className="hover:text-navy-800 transition-colors">Analytics</Link>
          </nav>
          <div className="flex items-center gap-2.5">
            {user ? (
              <Button asChild variant="accent" size="sm">
                <Link to="/dashboard">Open Dashboard</Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm">
                  <Link to="/login">Login</Link>
                </Button>
                <Button asChild size="sm">
                  <Link to="/register">Get Started</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#f0f7ff] to-[#f6fafe] border-b border-sky-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <Badge variant="teal" className="px-3 py-1 text-xs">
              <Database className="h-3.5 w-3.5" />
              Powered by Neo4j Knowledge Graphs & Gemini AI
            </Badge>

            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-navy-900 leading-[1.12] tracking-tight">
              Connecting Healthcare Through Intelligent Relationships.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
              MediConnect replaces fragmented provider directories with an explainable healthcare
              relationship network—linking patients, symptoms, medical specializations, doctors,
              hospitals, and clinical services in real time.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild size="lg" className="gap-2">
                <Link to="/doctors">
                  <Stethoscope className="h-4 w-4" />
                  Explore Doctors
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="gap-2 bg-white">
                <Link to="/hospitals">
                  <Building2 className="h-4 w-4 text-teal-600" />
                  Discover Hospitals
                </Link>
              </Button>
              <Button asChild size="lg" variant="ghost" className="gap-2 text-teal-700 hover:bg-teal-50">
                <Link to="/explorer">
                  <Network className="h-4 w-4" />
                  Launch Graph Explorer
                </Link>
              </Button>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-600" /> Explainable Graph Paths
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-600" /> Grounded AI Discovery (Zero Hallucinations)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-600" /> Non-Diagnostic Informational Guidance
              </span>
            </div>
          </div>

          {/* Right Graph Preview Card */}
          <div className="lg:col-span-5">
            <Card className="p-6 border-sky-200/80 bg-white/95 shadow-soft">
              <div className="flex items-center justify-between pb-4 border-b border-sky-100">
                <div className="flex items-center gap-2">
                  <GitBranch className="h-4 w-4 text-teal-600" />
                  <span className="text-sm font-semibold text-navy-800">
                    Live Relationship Traversal
                  </span>
                </div>
                <Badge variant="cyan">Neo4j Schema</Badge>
              </div>

              <div className="mt-5 space-y-3">
                {[
                  {
                    from: 'Patient',
                    rel: 'SEEKS_CARE_FOR',
                    to: 'Symptom',
                    color: 'bg-sky-50 border-sky-200 text-sky-800',
                  },
                  {
                    from: 'Symptom',
                    rel: 'MAY_RELATE_TO',
                    to: 'Specialization',
                    color: 'bg-amber-50 border-amber-200 text-amber-800',
                  },
                  {
                    from: 'Doctor',
                    rel: 'SPECIALIZES_IN',
                    to: 'Specialization',
                    color: 'bg-teal-50 border-teal-200 text-teal-800',
                  },
                  {
                    from: 'Doctor',
                    rel: 'WORKS_AT',
                    to: 'Hospital',
                    color: 'bg-navy-50 border-navy-200 text-navy-800',
                  },
                  {
                    from: 'Hospital',
                    rel: 'OFFERS',
                    to: 'MedicalService',
                    color: 'bg-cyan-50 border-cyan-200 text-cyan-800',
                  },
                ].map((edge) => (
                  <div
                    key={edge.rel}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs ${edge.color}`}
                  >
                    <span className="font-semibold">{edge.from}</span>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-white/80 border border-current/20">
                      [:{edge.rel}]→
                    </span>
                    <span className="font-semibold">{edge.to}</span>
                  </div>
                ))}
              </div>

              <div className="mt-5 pt-4 border-t border-sky-100 flex items-center justify-between text-xs text-slate-500">
                <span>Why is Dr. Aravind recommended?</span>
                <Link to="/assistant" className="font-semibold text-teal-600 hover:underline">
                  Try AI Assistant →
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <Badge variant="slate" className="mb-2">How It Works</Badge>
          <h2 className="font-display text-3xl font-bold text-navy-900">
            From Natural Language to Explainable Care Discovery
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Every recommendation is backed by verifiable graph traversals instead of opaque keyword matching.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              title: 'Ask or Filter Needs',
              desc: 'Enter a natural-language question in the AI Assistant or filter doctors and hospitals by specialization, city, and experience.',
              icon: Search,
            },
            {
              step: '02',
              title: 'Neo4j Graph Traversal',
              desc: 'MediConnect executes parameterized Cypher queries traversing Symptom, Specialization, Doctor, Hospital, and MedicalService nodes.',
              icon: Network,
            },
            {
              step: '03',
              title: 'Explainable AI Results',
              desc: 'Gemini synthesizes retrieved graph records into clear guidance and displays the exact relationship paths behind each match.',
              icon: Bot,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.step} className="p-6 hover:shadow-soft transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-11 w-11 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center text-teal-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-display text-2xl font-bold text-sky-200">{item.step}</span>
                </div>
                <h3 className="font-display text-lg font-semibold text-navy-800">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Key Platform Features */}
      <section className="py-14 bg-white border-y border-sky-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <Badge variant="teal" className="mb-2">Platform Capabilities</Badge>
              <h2 className="font-display text-3xl font-bold text-navy-900">
                Built for Patients, Clinicians & Administrators
              </h2>
            </div>
            <Button asChild variant="outline">
              <Link to="/register">Create Free Account</Link>
            </Button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: Bot,
                title: 'AI Healthcare Assistant',
                desc: 'RAG-powered natural-language search grounded strictly in Neo4j records with medical safety guardrails.',
              },
              {
                icon: Network,
                title: 'Relationship Explorer',
                desc: 'Interactive React Flow graph canvas with node inspection, neighborhood highlighting, and path finder.',
              },
              {
                icon: HeartPulse,
                title: 'Doctor & Hospital Discovery',
                desc: 'Multi-criteria filtering by specialization, hospital, city, and years of experience with verified badges.',
              },
              {
                icon: ShieldCheck,
                title: 'Role-Based Governance',
                desc: 'Dedicated Patient, Doctor, and Admin workflows with JWT security and doctor profile verification.',
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <Card key={feat.title} className="p-5 bg-[#f8fbff] border-sky-100">
                  <CardContent className="p-0 space-y-2.5">
                    <div className="h-10 w-10 rounded-xl bg-navy-800 text-cyan-300 flex items-center justify-center">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-display font-semibold text-navy-800">{feat.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{feat.desc}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Neo4j Explanation Section */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <Card className="p-8 bg-navy-900 text-white border-0 overflow-hidden relative">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <Badge className="bg-teal-500/20 text-cyan-300 border border-teal-400/30">
                Why Neo4j Graph Technology?
              </Badge>
              <h2 className="font-display text-2xl sm:text-3xl font-bold">
                Healthcare Is a Connected Network, Not Isolated Tables
              </h2>
              <p className="text-sm text-sky-100/90 leading-relaxed">
                Relational joins struggle when tracing multi-hop paths from a patient’s symptom to
                relevant medical specializations, experienced specialists, and hospitals offering
                diagnostic services. In Neo4j, these connections are first-class relationships—making
                recommendations instant, multi-hop, and transparent.
              </p>
            </div>
            <div className="lg:col-span-5 flex flex-wrap gap-3 lg:justify-end">
              <Button asChild variant="accent" size="lg">
                <Link to="/explorer">Explore Live Graph</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="bg-white/10 text-white border-white/20 hover:bg-white/20">
                <Link to="/analytics">View Analytics</Link>
              </Button>
            </div>
          </div>
        </Card>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-white border-t border-sky-100 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <Logo to="/" size="sm" />
            <span>• Relate by Neo4j Hackathon Project</span>
          </div>
          <p className="text-center sm:text-right max-w-xl">
            Demonstration dataset uses fictional provider profiles. MediConnect is an informational
            healthcare discovery tool and does not diagnose diseases or prescribe medications.
          </p>
        </div>
      </footer>
    </div>
  );
}
