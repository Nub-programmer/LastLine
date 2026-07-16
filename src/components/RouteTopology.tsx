import React, { useState, useEffect } from 'react';
import { PeerNode, Packet } from '../types';
import { Server, Battery, Signal, Radio, AlertTriangle } from 'lucide-react';

interface RouteTopologyProps {
  nodes: PeerNode[];
  activePacket: Packet | null;
  routingStep: number; // For WOW moment animation step
  isDegradedMode: boolean;
}

export default function RouteTopology({
  nodes,
  activePacket,
  routingStep,
  isDegradedMode
}: RouteTopologyProps) {
  const [selectedNode, setSelectedNode] = useState<PeerNode | null>(null);
  const [pulseKey, setPulseKey] = useState(0);

  // Trigger radar pulses when routing starts or degraded mode toggles
  useEffect(() => {
    setPulseKey(prev => prev + 1);
  }, [activePacket, isDegradedMode]);

  // Coordinates of our nodes (for path drawing). simple grid math, keeping it responsive.
  const nodeCoords = nodes.reduce((acc, node) => {
    acc[node.name] = { x: node.x, y: node.y };
    return acc;
  }, {} as Record<string, { x: number; y: number }>);

  // Define potential links in the mesh network. we mapped out the physical layout here.
  const meshLinks = [
    { from: 'FIELD-CHARLIE', to: 'RELAY-ALPHA', type: 'MESH_RF' },
    { from: 'RELAY-ALPHA', to: 'BASE-STATION-01', type: 'MESH_RF' },
    { from: 'BASE-STATION-01', to: 'RELAY-BRAVO', type: 'INTERNET' },
    { from: 'RELAY-BRAVO', to: 'FIELD-DELTA', type: 'MESH_RF' },
    { from: 'FIELD-DELTA', to: 'BASE-STATION-01', type: 'LORA_TELEMETRY' },
    { from: 'BASE-STATION-01', to: 'OBS-ECHO-UP', type: 'INTERNET' },
    { from: 'RELAY-ALPHA', to: 'FIELD-DELTA', type: 'MESH_RF' }
  ];

  // checks if two nodes are currently talking to each other for the active packet
  const isLinkActive = (from: string, to: string) => {
    if (!activePacket) return false;
    const chain = activePacket.hopChain;
    for (let i = 0; i < chain.length - 1; i++) {
      if (
        (chain[i] === from && chain[i + 1] === to) ||
        (chain[i] === to && chain[i + 1] === from)
      ) {
        return true;
      }
    }
    return false;
  };

  // animating the packet position along the hop chain so the judges see a live transfer
  let packetPos: { x: number; y: number } | null = null;
  if (activePacket && activePacket.hopChain.length > 0) {
    const chain = activePacket.hopChain;
    // Route step goes from 0 to chain.length - 1
    const currentHopIdx = Math.min(routingStep, chain.length - 1);
    const startNodeName = chain[Math.max(0, currentHopIdx - 1)];
    const endNodeName = chain[currentHopIdx];

    const startCoord = nodeCoords[startNodeName];
    const endCoord = nodeCoords[endNodeName];

    if (startCoord && endCoord) {
      if (startNodeName === endNodeName) {
        packetPos = { x: startCoord.x, y: startCoord.y };
      } else {
        // Interpolate between start and end (let's assume we are halfway or using sub-steps)
        packetPos = {
          x: startCoord.x + (endCoord.x - startCoord.x) * 0.5,
          y: startCoord.y + (endCoord.y - startCoord.y) * 0.5
        };
      }
    }
  }

  return (
    <div className="bg-white border-3 border-black brutalist-shadow p-5 relative flex flex-col h-full min-h-[480px]">
      {/* Title */}
      <div className="flex justify-between items-center border-b-2 border-black pb-3 mb-4">
        <div>
          <h4 className="font-sans font-black text-lg tracking-tight uppercase">
            🛰️ TOPOLOGY MAP & RELAY MATRIX
          </h4>
          <p className="text-[11px] font-mono text-gray-500 uppercase mt-0.5">
            Active Multi-Hop Route Telemetry Grid
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isDegradedMode ? 'bg-amber-500' : 'bg-[#bfff00]'}`}></span>
            <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isDegradedMode ? 'bg-amber-500' : 'bg-[#bfff00]'}`}></span>
          </span>
          <span className="text-xs font-mono font-bold uppercase px-2 py-0.5 border border-black bg-black text-white">
            {isDegradedMode ? 'STANDBY RF MESH' : 'ONLINE GATEWAYS'}
          </span>
        </div>
      </div>

      {/* SVG Canvas Stage */}
      <div className="flex-1 border-2 border-black relative overflow-hidden bg-slate-50 min-h-[300px]">
        {/* Tech Grid Overlay */}
        <div 
          className="absolute inset-0 opacity-15 pointer-events-none" 
          style={{
            backgroundImage: `linear-gradient(to right, #000 1px, transparent 1px), linear-gradient(to bottom, #000 1px, transparent 1px)`,
            backgroundSize: '24px 24px'
          }}
        />

        {/* Scanline Animation */}
        <div className="absolute inset-x-0 h-0.5 bg-black/10 animate-scanline pointer-events-none" />

        <svg className="w-full h-full absolute inset-0 z-10" viewBox="0 0 100 100" preserveAspectRatio="none">
          {/* Draw Connection Links */}
          {meshLinks.map((link, idx) => {
            const start = nodeCoords[link.from];
            const end = nodeCoords[link.to];
            if (!start || !end) return null;

            const active = isLinkActive(link.from, link.to);
            const isLora = link.type === 'LORA_TELEMETRY';
            const isInternet = link.type === 'INTERNET';
            const isMesh = link.type === 'MESH_RF';

            // Visual properties based on state
            let strokeColor = '#000000';
            let strokeWidth = '0.6';
            let strokeDash = '';

            if (isInternet && isDegradedMode) {
              // Internet is broken in degraded mode!
              strokeColor = '#ef4444';
              strokeWidth = '0.5';
              strokeDash = '2,2';
            } else if (active) {
              strokeColor = '#bfff00';
              strokeWidth = '1.4';
            } else if (isLora) {
              strokeColor = '#a855f7';
              strokeWidth = '0.5';
              strokeDash = '3,3';
            } else if (isMesh) {
              strokeColor = '#94a3b8';
              strokeWidth = '0.5';
            }

            return (
              <g key={`link-${idx}`}>
                {/* Thick underlying shadow for active path */}
                {active && (
                  <line
                    x1={`${start.x}%`}
                    y1={`${start.y}%`}
                    x2={`${end.x}%`}
                    y2={`${end.y}%`}
                    stroke="#000000"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                )}
                <line
                  x1={`${start.x}%`}
                  y1={`${start.y}%`}
                  x2={`${end.x}%`}
                  y2={`${end.y}%`}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  strokeDasharray={strokeDash}
                  strokeLinecap="round"
                  className={active ? 'stroke-pulse animate-dash' : ''}
                />
              </g>
            );
          })}

          {/* Animate packet transmission point */}
          {packetPos && activePacket && (
            <g key={`packet-${pulseKey}`}>
              <circle
                cx={`${packetPos.x}%`}
                cy={`${packetPos.y}%`}
                r="3"
                fill="#bfff00"
                stroke="#000000"
                strokeWidth="1"
              />
              <circle
                cx={`${packetPos.x}%`}
                cy={`${packetPos.y}%`}
                r="5"
                fill="none"
                stroke="#bfff00"
                strokeWidth="0.8"
                className="animate-ping"
              />
            </g>
          )}
        </svg>

        {/* HTML Node Elements over the SVG */}
        {nodes.map(node => {
          const isSelected = selectedNode?.id === node.id;
          const isActiveHop = activePacket?.hopChain.includes(node.name);

          // Get color theme based on node status
          let nodeBg = 'bg-white';
          let nodeIndicator = 'bg-[#bfff00]';
          if (node.status === 'OFFLINE') {
            nodeBg = 'bg-gray-100';
            nodeIndicator = 'bg-red-500';
          } else if (node.status === 'DEGRADED' || (isDegradedMode && node.isHub)) {
            nodeBg = 'bg-white';
            nodeIndicator = 'bg-amber-500';
          }

          return (
            <div
              key={node.id}
              className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer ${nodeBg} border-2 border-black transition-all brutalist-shadow-sm hover:brutalist-shadow`}
              style={{ left: `${node.x}%`, top: `${node.y}%` }}
              onClick={() => setSelectedNode(node)}
            >
              {/* Box container */}
              <div className={`p-1.5 flex flex-col items-center justify-center relative min-w-[75px] ${isActiveHop ? 'ring-3 ring-black bg-[#eaff99]' : ''}`}>
                {/* Node type representation */}
                {node.isHub ? (
                  <Server className="w-4 h-4 text-black mb-0.5 stroke-[2.5]" />
                ) : (
                  <Radio className="w-3.5 h-3.5 text-black mb-0.5 stroke-[2.5]" />
                )}

                {/* Name */}
                <span className="text-[8px] font-black font-mono tracking-tight text-black truncate max-w-[70px]">
                  {node.name.replace('BASE-STATION-01', 'BASE-HUB')}
                </span>

                {/* Status Dot */}
                <span className={`absolute -top-1.5 -right-1.5 w-2.5 h-2.5 rounded-full border border-black ${nodeIndicator}`} />

                {/* active packet marker */}
                {isActiveHop && (
                  <span className="absolute -bottom-2 px-1 border border-black bg-black text-[#bfff00] text-[6px] font-mono font-extrabold uppercase">
                    ACTIVE HOP
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Node Spec Panel (Brutalist style footer) */}
      <div className="mt-4 border-2 border-black p-3 bg-slate-50 relative">
        <div className="absolute top-0 right-0 h-full w-2 bg-black" />
        {selectedNode ? (
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-xs font-black font-mono uppercase tracking-wide text-black">
                📡 SPECIFICATION NODE: {selectedNode.name}
              </span>
              <span className={`text-[9px] font-mono font-bold px-1.5 border border-black uppercase ${
                selectedNode.status === 'ONLINE' ? 'bg-[#bfff00]' : selectedNode.status === 'DEGRADED' ? 'bg-amber-400' : 'bg-red-400'
              }`}>
                {selectedNode.status}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-[10px] font-mono">
              <div className="flex items-center gap-1 bg-white p-1 border border-black">
                <Signal className="w-3.5 h-3.5 text-slate-500" />
                <div>
                  <span className="text-gray-500 block text-[8px] uppercase">Latency</span>
                  <span className="font-bold text-black">{selectedNode.latency === 0 ? 'INF' : `${selectedNode.latency} ms`}</span>
                </div>
              </div>
              <div className="flex items-center gap-1 bg-white p-1 border border-black">
                <Battery className="w-3.5 h-3.5 text-slate-500" />
                <div>
                  <span className="text-gray-500 block text-[8px] uppercase">Battery</span>
                  <span className="font-bold text-black">{selectedNode.battery}%</span>
                </div>
              </div>
              <div className="flex items-center gap-1 bg-white p-1 border border-black">
                <Radio className="w-3.5 h-3.5 text-slate-500" />
                <div>
                  <span className="text-gray-500 block text-[8px] uppercase">RF Mode</span>
                  <span className="font-bold text-black">{selectedNode.isHub ? 'GW HUB' : 'MESH RELAY'}</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-2">
            <p className="text-xs font-mono text-gray-500 uppercase">
              🖱️ Select any network node on the topology grid to inspect telemetry
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
