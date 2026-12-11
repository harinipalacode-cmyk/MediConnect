import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  GitBranch,
  RotateCcw,
  Route,
  Info,
  BadgeCheck,
} from 'lucide-react';
import { graphApi } from '../services/api';
import { AppLayout } from '../components/layout/AppLayout';
import {
  RelationshipGraphCanvas,
  NODE_STYLE_MAP,
} from '../components/graph/RelationshipGraphCanvas';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input, Select } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';

const ALL_TYPES = ['Patient', 'Symptom', 'Specialization', 'Doctor', 'Hospital', 'MedicalService'];

export function ExplorerPage() {
  const [searchParams] = useSearchParams();
  const [graph, setGraph] = useState({ nodes: [], edges: [], dataSource: 'demo-graph' });
  const [loading, setLoading] = useState(true);
  const [activeTypes, setActiveTypes] = useState(ALL_TYPES);
  const [search, setSearch] = useState('');

  const [selectedNode, setSelectedNode] = useState(null);
  const [pathSource, setPathSource] = useState('sym-chest-pain');
  const [pathTarget, setPathTarget] = useState('hosp-apollo-cbe');
  const [activePath, setActivePath] = useState(null);
  const [pathError, setPathError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadGraph() {
      setLoading(true);
      try {
        const res = await graphApi.getGraph({
          types: activeTypes.join(','),
          search,
        });
        if (!active) return;
        setGraph(res.data);

        const focusId = searchParams.get('focus');
        if (focusId && !selectedNode) {
          const match = (res.data.nodes || []).find((n) => n.id === focusId);
          if (match) setSelectedNode(match);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    }
    const timer = setTimeout(loadGraph, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [activeTypes, search, searchParams]);

  const toggleType = (type) => {
    setActiveTypes((prev) =>
      prev.includes(type) ? (prev.length > 1 ? prev.filter((t) => t !== type) : prev) : [...prev, type]
    );
  };

  // Compute highlighted node IDs & edge IDs from either selectedNode neighborhood OR activePath
  const { highlightIds, pathEdgeIds } = useMemo(() => {
    const hIds = new Set();
    const pEdgeIds = new Set();

    if (activePath?.nodes?.length) {
      activePath.nodes.forEach((n) => hIds.add(n.id));
      for (const rel of activePath.relationships || []) {
        const foundEdge = graph.edges.find(
          (e) =>
            (e.source === rel.from && e.target === rel.to) ||
            (e.source === rel.to && e.target === rel.from)
        );
        if (foundEdge) pEdgeIds.add(foundEdge.id);
      }
      return { highlightIds: hIds, pathEdgeIds: pEdgeIds };
    }

    if (selectedNode) {
      hIds.add(selectedNode.id);
      for (const e of graph.edges) {
        if (e.source === selectedNode.id) hIds.add(e.target);
        if (e.target === selectedNode.id) hIds.add(e.source);
      }
    }

    return { highlightIds: hIds, pathEdgeIds: pEdgeIds };
  }, [selectedNode, activePath, graph.edges]);

  const connectedEntities = useMemo(() => {
    if (!selectedNode) return [];
    const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));
    const list = [];
    for (const e of graph.edges) {
      if (e.source === selectedNode.id && nodeMap.has(e.target)) {
        list.push({ relation: e.type, direction: 'outgoing', node: nodeMap.get(e.target) });
      } else if (e.target === selectedNode.id && nodeMap.has(e.source)) {
        list.push({ relation: e.type, direction: 'incoming', node: nodeMap.get(e.source) });
      }
    }
    return list;
  }, [selectedNode, graph]);

  const handleFindPath = async () => {
    setPathError('');
    setSelectedNode(null);
    try {
      const res = await graphApi.getPath(pathSource, pathTarget);
      setActivePath(res.data);
    } catch (err) {
      setActivePath(null);
      setPathError(err.response?.data?.error || 'No path found between selected entities.');
    }
  };

  const clearSelection = () => {
    setSelectedNode(null);
    setActivePath(null);
    setPathError('');
  };

  return (
    <AppLayout
      title="Healthcare Relationship Explorer"
      subtitle="Interactive Neo4j graph connecting Patients, Symptoms, Specializations, Doctors, Hospitals & Services"
    >
      <div className="space-y-5">
        {/* Controls Toolbar */}
        <Card className="p-4 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search any node (e.g. Cardiology, Apollo, Coimbatore, Migraine)..."
                className="pl-9"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {ALL_TYPES.map((type) => {
                const active = activeTypes.includes(type);
                const style = NODE_STYLE_MAP[type];
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => toggleType(type)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold border transition-all ${
                      active
                        ? `${style.badge} border-transparent shadow-sm`
                        : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
              <Button variant="outline" size="sm" onClick={clearSelection}>
                <RotateCcw className="h-3.5 w-3.5" /> Reset Focus
              </Button>
            </div>
          </div>

          {/* Connection Path Finder */}
          <div className="pt-3 border-t border-sky-100 grid md:grid-cols-12 gap-2.5 items-center">
            <div className="md:col-span-3 flex items-center gap-1.5 text-xs font-semibold text-navy-800">
              <Route className="h-4 w-4 text-teal-600" />
              <span>Connection Path Finder:</span>
            </div>
            <div className="md:col-span-4">
              <Select value={pathSource} onChange={(e) => setPathSource(e.target.value)}>
                {graph.nodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    [{n.type}] {n.label}
                  </option>
                ))}
              </Select>
            </div>
            <div className="md:col-span-3">
              <Select value={pathTarget} onChange={(e) => setPathTarget(e.target.value)}>
                {graph.nodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    [{n.type}] {n.label}
                  </option>
                ))}
              </Select>
            </div>
            <div className="md:col-span-2">
              <Button variant="accent" size="sm" className="w-full" onClick={handleFindPath}>
                <GitBranch className="h-3.5 w-3.5" /> Trace Path
              </Button>
            </div>
          </div>
          {pathError && <p className="text-xs text-rose-600">{pathError}</p>}
        </Card>

        {/* Graph Canvas + Inspector Sidebar */}
        <div className="grid lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8">
            {loading && graph.nodes.length === 0 ? (
              <Card className="h-[600px] animate-pulse bg-sky-50/40" />
            ) : (
              <RelationshipGraphCanvas
                rawNodes={graph.nodes}
                rawEdges={graph.edges}
                selectedNodeId={selectedNode?.id}
                highlightIds={highlightIds}
                pathEdgeIds={pathEdgeIds}
                onSelectNode={(node) => {
                  setActivePath(null);
                  setSelectedNode(node);
                }}
              />
            )}
            <div className="mt-2 flex items-center justify-between text-xs text-slate-500 px-1">
              <span>
                Rendering {graph.nodes.length} nodes & {graph.edges.length} relationships • Source:{' '}
                <strong>{graph.dataSource === 'neo4j' ? 'Neo4j Live' : 'Demo Graph Store'}</strong>
              </span>
              <span>Click any node to highlight its connected subgraph</span>
            </div>
          </div>

          {/* Right Inspector Panel */}
          <div className="lg:col-span-4 space-y-4">
            {activePath ? (
              <Card className="border-teal-200 bg-white">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2 text-teal-800">
                    <Route className="h-4 w-4" />
                    Explainable Connection Path
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-xs text-slate-600">
                    Shortest graph path showing how these healthcare entities connect:
                  </p>
                  <div className="space-y-2">
                    {activePath.nodes.map((n, idx) => (
                      <div key={n.id} className="space-y-1">
                        <div className="rounded-xl border border-sky-100 bg-sky-50/70 px-3 py-2">
                          <span className="text-[10px] font-bold uppercase text-teal-700">
                            {n.type}
                          </span>
                          <p className="text-xs font-semibold text-navy-900">{n.label}</p>
                        </div>
                        {activePath.relationships[idx] && (
                          <div className="pl-4 text-[11px] font-mono text-teal-700">
                            ↓ [:{activePath.relationships[idx].type}]
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ) : selectedNode ? (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="teal">{selectedNode.type}</Badge>
                    {selectedNode.type === 'Doctor' && selectedNode.properties?.verified && (
                      <Badge variant="verified">
                        <BadgeCheck className="h-3 w-3" /> Verified
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-lg pt-1">{selectedNode.label}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-xl bg-sky-50/70 border border-sky-100 p-3 space-y-1.5 text-xs">
                    {selectedNode.properties?.qualifications && (
                      <p>
                        <strong>Qualifications:</strong> {selectedNode.properties.qualifications}
                      </p>
                    )}
                    {selectedNode.properties?.experienceYears !== undefined && (
                      <p>
                        <strong>Experience:</strong> {selectedNode.properties.experienceYears} years
                      </p>
                    )}
                    {selectedNode.properties?.location && (
                      <p>
                        <strong>Location:</strong> {selectedNode.properties.location}
                      </p>
                    )}
                    {selectedNode.properties?.address && (
                      <p>
                        <strong>Address:</strong> {selectedNode.properties.address}
                      </p>
                    )}
                    {selectedNode.properties?.phone && (
                      <p>
                        <strong>Phone:</strong> {selectedNode.properties.phone}
                      </p>
                    )}
                    {selectedNode.properties?.description && (
                      <p className="text-slate-600">{selectedNode.properties.description}</p>
                    )}
                    {selectedNode.properties?.bio && (
                      <p className="text-slate-600">{selectedNode.properties.bio}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-bold text-navy-800">
                      Connected Relationships ({connectedEntities.length})
                    </p>
                    <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                      {connectedEntities.map((item, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelectedNode(item.node)}
                          className="w-full text-left rounded-lg border border-slate-200 bg-white px-3 py-2 hover:bg-sky-50 transition-colors"
                        >
                          <div className="text-[10px] font-mono text-teal-700">
                            {item.direction === 'outgoing'
                              ? `—[:${item.relation}]→`
                              : `←[:${item.relation}]—`}
                          </div>
                          <div className="text-xs font-semibold text-navy-900">
                            [{item.node.type}] {item.node.label}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="p-5 space-y-3">
                <div className="flex items-center gap-2 text-navy-800 font-semibold text-sm">
                  <Info className="h-4 w-4 text-teal-600" />
                  <span>Node & Path Inspector</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Click any node in the interactive graph to inspect its Neo4j properties, highlight
                  its neighborhood, or use the <strong>Connection Path Finder</strong> above to
                  trace why a doctor or hospital is recommended for a symptom.
                </p>
                <div className="pt-2 border-t border-sky-100 space-y-1.5 text-[11px] text-slate-500">
                  <p>
                    <strong>Schema Edges:</strong>
                  </p>
                  <p>• (Patient)-[:SEEKS_CARE_FOR]→(Symptom)</p>
                  <p>• (Symptom)-[:MAY_RELATE_TO]→(Specialization)</p>
                  <p>• (Doctor)-[:SPECIALIZES_IN]→(Specialization)</p>
                  <p>• (Doctor)-[:WORKS_AT]→(Hospital)</p>
                  <p>• (Hospital)-[:OFFERS]→(MedicalService)</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
