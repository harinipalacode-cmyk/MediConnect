import React, { useMemo, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
  useNodesState,
  useEdgesState,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  User,
  Stethoscope,
  Building2,
  HeartPulse,
  AlertCircle,
  ClipboardList,
} from 'lucide-react';

export const NODE_STYLE_MAP = {
  Patient: {
    bg: 'bg-sky-50',
    border: 'border-sky-400',
    badge: 'bg-sky-600 text-white',
    hex: '#0284c7',
    icon: User,
    column: 0,
  },
  Symptom: {
    bg: 'bg-amber-50',
    border: 'border-amber-400',
    badge: 'bg-amber-600 text-white',
    hex: '#d97706',
    icon: AlertCircle,
    column: 1,
  },
  Specialization: {
    bg: 'bg-teal-50',
    border: 'border-teal-500',
    badge: 'bg-teal-600 text-white',
    hex: '#0d9488',
    icon: HeartPulse,
    column: 2,
  },
  Doctor: {
    bg: 'bg-white',
    border: 'border-navy-700',
    badge: 'bg-navy-800 text-white',
    hex: '#0f2942',
    icon: Stethoscope,
    column: 3,
  },
  Hospital: {
    bg: 'bg-cyan-50',
    border: 'border-cyan-500',
    badge: 'bg-cyan-700 text-white',
    hex: '#0891b2',
    icon: Building2,
    column: 4,
  },
  MedicalService: {
    bg: 'bg-indigo-50',
    border: 'border-indigo-400',
    badge: 'bg-indigo-600 text-white',
    hex: '#4f46e5',
    icon: ClipboardList,
    column: 5,
  },
};

function HealthcareNode({ data }) {
  const style = NODE_STYLE_MAP[data.nodeType] || NODE_STYLE_MAP.Doctor;
  const Icon = style.icon;
  const isDimmed = data.isDimmed;
  const isHighlighted = data.isHighlighted;
  const isSelected = data.isSelected;

  return (
    <div
      className={`min-w-[170px] max-w-[210px] rounded-xl border-2 px-3 py-2 shadow-sm transition-all cursor-pointer ${
        style.bg
      } ${
        isSelected
          ? 'border-teal-500 ring-4 ring-teal-500/25 scale-105'
          : isHighlighted
          ? 'border-cyan-500 ring-2 ring-cyan-400/40'
          : style.border
      } ${isDimmed ? 'opacity-25' : 'opacity-100'}`}
    >
      <Handle type="target" position={Position.Left} className="!bg-slate-400 !w-2 !h-2" />
      <div className="flex items-center justify-between gap-1.5 mb-1">
        <span className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${style.badge}`}>
          <Icon className="h-3 w-3" />
          {data.nodeType}
        </span>
        {data.nodeType === 'Doctor' && data.properties?.verified && (
          <span className="text-[9px] font-semibold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-full">
            Verified
          </span>
        )}
      </div>
      <div className="text-xs font-semibold text-navy-900 leading-snug line-clamp-2">
        {data.label}
      </div>
      {data.properties?.location && (
        <div className="text-[10px] text-slate-500 mt-0.5">{data.properties.location}</div>
      )}
      <Handle type="source" position={Position.Right} className="!bg-slate-400 !w-2 !h-2" />
    </div>
  );
}

const nodeTypes = { healthcare: HealthcareNode };

export function RelationshipGraphCanvas({
  rawNodes,
  rawEdges,
  selectedNodeId,
  highlightIds,
  pathEdgeIds,
  onSelectNode,
}) {
  const layouted = useMemo(() => {
    const columns = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [] };
    for (const n of rawNodes) {
      const col = NODE_STYLE_MAP[n.type]?.column ?? 3;
      columns[col].push(n);
    }

    const activeHighlight = highlightIds && highlightIds.size > 0;

    const flowNodes = [];
    Object.entries(columns).forEach(([colIdx, list]) => {
      const x = Number(colIdx) * 280;
      list.forEach((n, rowIdx) => {
        const y = rowIdx * 105;
        const isSelected = n.id === selectedNodeId;
        const isHighlighted = activeHighlight && highlightIds.has(n.id);
        const isDimmed = activeHighlight && !highlightIds.has(n.id);
        flowNodes.push({
          id: n.id,
          type: 'healthcare',
          position: { x, y },
          data: {
            label: n.label,
            nodeType: n.type,
            properties: n.properties,
            isSelected,
            isHighlighted,
            isDimmed,
          },
        });
      });
    });

    const flowEdges = rawEdges.map((e) => {
      const inPath = pathEdgeIds && pathEdgeIds.has(e.id);
      const isConnected =
        activeHighlight && highlightIds.has(e.source) && highlightIds.has(e.target);
      const dimmed = activeHighlight && !isConnected && !inPath;

      return {
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.type,
        animated: inPath || isConnected,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: inPath ? '#0d9488' : isConnected ? '#0891b2' : '#94a3b8',
        },
        style: {
          stroke: inPath ? '#0d9488' : isConnected ? '#0891b2' : '#cbd5e1',
          strokeWidth: inPath ? 3 : isConnected ? 2.2 : 1.2,
          opacity: dimmed ? 0.18 : 1,
        },
        labelStyle: {
          fontSize: 9,
          fontWeight: 600,
          fill: inPath ? '#0f766e' : '#475569',
          opacity: dimmed ? 0.2 : 1,
        },
        labelBgStyle: {
          fill: '#ffffff',
          fillOpacity: dimmed ? 0.2 : 0.85,
        },
      };
    });

    return { flowNodes, flowEdges };
  }, [rawNodes, rawEdges, selectedNodeId, highlightIds, pathEdgeIds]);

  const [nodes, setNodes, onNodesChange] = useNodesState(layouted.flowNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(layouted.flowEdges);

  useEffect(() => {
    setNodes(layouted.flowNodes);
    setEdges(layouted.flowEdges);
  }, [layouted, setNodes, setEdges]);

  return (
    <div className="h-[600px] w-full rounded-2xl border border-sky-100 bg-gradient-to-br from-white to-sky-50/40 overflow-hidden shadow-card">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={(_evt, node) => {
          const found = rawNodes.find((rn) => rn.id === node.id);
          if (found) onSelectNode(found);
        }}
        fitView
        fitViewOptions={{ padding: 0.18 }}
        minZoom={0.25}
        maxZoom={1.6}
      >
        <Background color="#cbd5e1" gap={20} size={1} />
        <Controls className="!bg-white !border-sky-100 !rounded-xl !shadow-sm" />
        <MiniMap
          nodeColor={(n) => NODE_STYLE_MAP[n.data?.nodeType]?.hex || '#0f2942'}
          maskColor="rgba(240, 247, 255, 0.7)"
          className="!bg-white !border-sky-100 !rounded-xl"
        />
      </ReactFlow>
    </div>
  );
}
