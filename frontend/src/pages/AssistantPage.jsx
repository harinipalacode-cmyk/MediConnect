import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Bot,
  Send,
  AlertTriangle,
  GitBranch,
  BadgeCheck,
  Building2,
  MapPin,
  Sparkles,
  Network,
} from 'lucide-react';
import { assistantApi } from '../services/api';
import { AppLayout } from '../components/layout/AppLayout';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { DoctorAvatar } from '../components/DoctorAvatar';

const DEFAULT_SUGGESTIONS = [
  'Find cardiologists in Coimbatore.',
  'Which hospitals have dermatologists?',
  'Show doctors associated with Apollo Hospital.',
  'I want to find a neurologist with more than 10 years of experience.',
];

export function AssistantPage() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [suggestions, setSuggestions] = useState(DEFAULT_SUGGESTIONS);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hello! I am the MediConnect AI Healthcare Discovery Assistant. Ask me about doctors, specializations, hospitals, locations, or experience levels—and I will query our Neo4j knowledge graph and explain the exact relationships behind each recommendation.',
      disclaimer:
        'Medical Disclaimer: MediConnect provides informational healthcare discovery only. It does not diagnose diseases, prescribe medications, or replace professional medical consultation.',
    },
  ]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    assistantApi
      .suggestions()
      .then((res) => {
        if (res.data?.suggestions?.length) setSuggestions(res.data.suggestions);
      })
      .catch(() => {});
  }, []);

  const submitQuery = async (textToAsk) => {
    const q = (textToAsk ?? query).trim();
    if (!q || loading) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: q };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToAsk) setQuery('');
    setLoading(true);

    try {
      const res = await assistantApi.query(q);
      const data = res.data;
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.answer,
          disclaimer: data.disclaimer,
          aiMode: data.aiMode,
          dataSource: data.dataSource,
          extractedEntities: data.extractedEntities,
          doctors: data.doctors || [],
          hospitals: data.hospitals || [],
          explanationPaths: data.explanationPaths || [],
          safetyBlocked: data.safetyBlocked,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text:
            err.response?.data?.error ||
            'Unable to reach the AI discovery service right now. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initialQ = searchParams.get('q');
    if (initialQ) {
      submitQuery(initialQ);
      setQuery('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AppLayout
      title="AI Healthcare Discovery Assistant"
      subtitle="Natural-language RAG search powered by Gemini AI and Neo4j graph traversals"
    >
      <div className="space-y-5">
        {/* Prominent Medical Disclaimer */}
        <div className="rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 flex items-start gap-3 text-xs text-amber-900">
          <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Informational Discovery Only:</span> MediConnect does
            not diagnose diseases, prescribe medications, or replace professional medical advice. In
            an emergency, contact local emergency services immediately.
          </div>
        </div>

        {/* Example Prompts */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 inline-flex items-center gap-1 mr-1">
            <Sparkles className="h-3.5 w-3.5 text-teal-600" /> Try asking:
          </span>
          {suggestions.map((sug) => (
            <button
              key={sug}
              type="button"
              onClick={() => submitQuery(sug)}
              disabled={loading}
              className="rounded-full border border-sky-200 bg-white px-3 py-1.5 text-xs font-medium text-navy-800 hover:bg-sky-50 hover:border-teal-300 transition-colors"
            >
              {sug}
            </button>
          ))}
        </div>

        {/* Chat Thread */}
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'user' ? (
                <div className="max-w-xl rounded-2xl rounded-tr-sm bg-navy-800 text-white px-4 py-3 text-sm shadow-sm">
                  {msg.text}
                </div>
              ) : (
                <Card className="w-full p-5 space-y-4 border-sky-100">
                  <div className="flex items-start gap-3">
                    <div className="h-9 w-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
                      <Bot className="h-5 w-5" />
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-navy-800">
                          MediConnect AI Graph Assistant
                        </span>
                        {msg.aiMode && (
                          <Badge variant={msg.aiMode === 'gemini' ? 'verified' : 'cyan'}>
                            {msg.aiMode === 'gemini' ? 'Gemini AI' : 'Local Graph NLP Demo'}
                          </Badge>
                        )}
                        {msg.dataSource && (
                          <Badge variant="slate">
                            {msg.dataSource === 'neo4j' ? 'Neo4j Live' : 'Demo Graph'}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                        {msg.text}
                      </p>

                      {/* Extracted Intent Entities */}
                      {msg.extractedEntities &&
                        Object.values(msg.extractedEntities).some(
                          (v) => v && v !== 0 && v !== ''
                        ) && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            <span className="text-[11px] font-semibold text-slate-400">
                              Extracted Graph Filters:
                            </span>
                            {Object.entries(msg.extractedEntities)
                              .filter(([, val]) => val && val !== 0 && val !== '')
                              .map(([key, val]) => (
                                <Badge key={key} variant="teal" className="text-[11px]">
                                  {key}: {String(val)}
                                </Badge>
                              ))}
                          </div>
                        )}
                    </div>
                  </div>

                  {/* Matched Doctors */}
                  {msg.doctors?.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-sky-100">
                      <p className="text-xs font-bold text-navy-800 uppercase tracking-wider">
                        Matched Doctors ({msg.doctors.length})
                      </p>
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {msg.doctors.map((doc) => (
                          <div
                            key={doc.id}
                            className="rounded-xl border border-sky-100 bg-[#f8fbff] p-3.5 space-y-2"
                          >
                            <div className="flex items-start gap-2.5">
                              <DoctorAvatar doctor={doc} size="sm" />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1">
                                  <p className="text-xs font-bold text-navy-900 truncate">
                                    {doc.name}
                                  </p>
                                  {doc.verified === true && (
                                    <BadgeCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                                  )}
                                </div>
                                <p className="text-[11px] font-semibold text-teal-700">
                                  {doc.specialization?.name} • {doc.experienceYears} yrs
                                </p>
                              </div>
                            </div>
                            <p className="text-[11px] text-slate-500 line-clamp-1">
                              {doc.qualifications}
                            </p>
                            <div className="flex items-center justify-between text-[11px] text-slate-600 pt-1">
                              <span className="inline-flex items-center gap-1 truncate">
                                <Building2 className="h-3 w-3 text-teal-600 shrink-0" />
                                {doc.hospital?.name}
                              </span>
                              <Link
                                to={`/explorer?focus=${encodeURIComponent(doc.id)}`}
                                className="text-teal-700 font-semibold hover:underline shrink-0 ml-2"
                              >
                                Graph →
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Matched Hospitals */}
                  {msg.hospitals?.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-sky-100">
                      <p className="text-xs font-bold text-navy-800 uppercase tracking-wider">
                        Connected Hospitals ({msg.hospitals.length})
                      </p>
                      <div className="grid sm:grid-cols-2 gap-3">
                        {msg.hospitals.map((h) => (
                          <Link
                            key={h.id}
                            to={`/hospitals/${h.id}`}
                            className="rounded-xl border border-sky-100 bg-white p-3 hover:border-teal-300 transition-colors flex items-center justify-between gap-2"
                          >
                            <div>
                              <p className="text-xs font-bold text-navy-900">{h.name}</p>
                              <p className="text-[11px] text-slate-500 inline-flex items-center gap-1 mt-0.5">
                                <MapPin className="h-3 w-3 text-teal-600" /> {h.location}
                              </p>
                            </div>
                            <Badge variant="cyan">{h.doctors?.length || 0} Doctors</Badge>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Explainable Graph Relationship Paths */}
                  {msg.explanationPaths?.length > 0 && (
                    <div className="rounded-xl bg-navy-900 text-sky-50 p-4 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-cyan-300 inline-flex items-center gap-1.5">
                          <GitBranch className="h-4 w-4" />
                          Explainable Graph Paths (Why These Match)
                        </span>
                        <Link
                          to="/explorer"
                          className="text-[11px] text-cyan-300 hover:underline inline-flex items-center gap-1"
                        >
                          <Network className="h-3 w-3" /> Visualize Full Graph
                        </Link>
                      </div>
                      <div className="space-y-2">
                        {msg.explanationPaths.slice(0, 4).map((path, i) => (
                          <div
                            key={i}
                            className="rounded-lg bg-white/5 border border-white/10 p-2.5 space-y-1"
                          >
                            <p className="text-xs font-medium text-white">{path.summary}</p>
                            <div className="flex flex-wrap gap-1.5">
                              {path.cypherChain.map((step, idx) => (
                                <code
                                  key={idx}
                                  className="text-[10px] font-mono bg-teal-500/20 text-cyan-200 px-2 py-0.5 rounded"
                                >
                                  {step}
                                </code>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {msg.disclaimer && (
                    <p className="text-[11px] text-slate-400 pt-1">{msg.disclaimer}</p>
                  )}
                </Card>
              )}
            </div>
          ))}

          {loading && (
            <Card className="p-4 text-xs text-navy-700 animate-pulse">
              Extracting entities and traversing Neo4j healthcare graph...
            </Card>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitQuery();
          }}
          className="sticky bottom-4 bg-white/95 backdrop-blur-md border border-sky-200 rounded-2xl p-2 shadow-soft flex gap-2"
        >
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask e.g., Find cardiologists in Coimbatore or doctors at Apollo Hospital..."
            className="border-0 focus:ring-0 text-sm"
            disabled={loading}
          />
          <Button type="submit" variant="accent" disabled={loading || !query.trim()}>
            <Send className="h-4 w-4" /> Send
          </Button>
        </form>
      </div>
    </AppLayout>
  );
}
