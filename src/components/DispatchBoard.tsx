import React, { useState } from 'react';
import { Packet, PriorityLevel } from '../types';
import { ShieldAlert, ShieldAlert as UrgentIcon, Inbox, Compass, Users, Clock, ArrowRight } from 'lucide-react';

interface DispatchBoardProps {
  packets: Packet[];
  onSelectPacket: (packet: Packet) => void;
  activePacketId: string | null;
  currentMode: 'COMMAND_CENTER' | 'FIELD_UNIT';
  onToggleMode: (mode: 'COMMAND_CENTER' | 'FIELD_UNIT') => void;
}

export default function DispatchBoard({
  packets,
  onSelectPacket,
  activePacketId,
  currentMode,
  onToggleMode
}: DispatchBoardProps) {
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | PriorityLevel>('ALL');

  // Filter packets according to mode and priority filter
  const filteredPackets = packets.filter(p => {
    // Priority filter
    if (priorityFilter !== 'ALL' && p.priority !== priorityFilter) return false;

    // Field Unit vs Commander Center filter
    if (currentMode === 'FIELD_UNIT') {
      // In Field Unit mode, only show packets that belong to FIELD-CHARLIE (the default local view)
      return p.sender === 'FIELD-CHARLIE' || p.recipient === 'FIELD-CHARLIE';
    }

    return true;
  });

  // sorting the packets so critical alerts rise to the top of the queue. absolute must-have feature.
  const sortedPackets = [...filteredPackets].sort((a, b) => {
    const priorityWeights = { CRITICAL: 3, URGENT: 2, NORMAL: 1 };
    if (priorityWeights[a.priority] !== priorityWeights[b.priority]) {
      return priorityWeights[b.priority] - priorityWeights[a.priority];
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <div className="bg-white border-3 border-black p-5 brutalist-shadow flex flex-col h-full">
      {/* Header controls */}
      <div className="border-b-2 border-black pb-3 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 className="font-sans font-black text-lg tracking-tight uppercase">
            📋 DISPATCH TRIAGE & ARCHIVE QUEUE
          </h4>
          <p className="text-[11px] font-mono text-gray-500 uppercase mt-0.5">
            Audit Trail & Active Transport Logs
          </p>
        </div>

        {/* Mode Toggle Switch */}
        <div className="flex border-2 border-black p-0.5 bg-slate-100 shrink-0 self-start sm:self-auto">
          <button
            onClick={() => onToggleMode('COMMAND_CENTER')}
            className={`text-[10px] font-mono font-bold px-3 py-1.5 transition-all flex items-center gap-1 uppercase ${
              currentMode === 'COMMAND_CENTER'
                ? 'bg-black text-[#bfff00]'
                : 'text-gray-500 hover:text-black'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            Commander (Global)
          </button>
          <button
            onClick={() => onToggleMode('FIELD_UNIT')}
            className={`text-[10px] font-mono font-bold px-3 py-1.5 transition-all flex items-center gap-1 uppercase ${
              currentMode === 'FIELD_UNIT'
                ? 'bg-black text-[#bfff00]'
                : 'text-gray-500 hover:text-black'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Field Unit (Local)
          </button>
        </div>
      </div>

      {/* Priority Filters */}
      <div className="flex items-center gap-1.5 mb-4 overflow-x-auto pb-1">
        <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider mr-2 shrink-0">
          Filter Priority:
        </span>
        {(['ALL', 'CRITICAL', 'URGENT', 'NORMAL'] as const).map(prio => (
          <button
            key={prio}
            onClick={() => setPriorityFilter(prio)}
            className={`text-[10px] font-mono font-bold px-2 py-0.5 border-2 border-black transition-all uppercase shrink-0 ${
              priorityFilter === prio
                ? 'bg-black text-[#bfff00] translate-x-[1px] translate-y-[1px] shadow-none'
                : 'bg-white text-gray-600 hover:text-black brutalist-shadow-sm'
            }`}
          >
            {prio}
          </button>
        ))}
      </div>

      {/* Main Table-list layout */}
      <div className="flex-1 overflow-x-auto border-2 border-black">
        <table className="w-full text-left font-mono text-xs border-collapse min-w-[640px]">
          <thead>
            <tr className="bg-black text-white text-[10px] uppercase font-bold tracking-wider">
              <th className="p-2 border-r border-zinc-800">TX REF ID</th>
              <th className="p-2 border-r border-zinc-800">PRIORITY</th>
              <th className="p-2 border-r border-zinc-800">ROUTE (HOPS)</th>
              <th className="p-2 border-r border-zinc-800">STATUS</th>
              <th className="p-2 border-r border-zinc-800">TRANSPORT</th>
              <th className="p-2">EXPIRY TTL</th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-black bg-white">
            {sortedPackets.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-gray-500 uppercase font-bold text-[11px]">
                  <Inbox className="w-6 h-6 mx-auto text-gray-400 mb-1.5" />
                  No matching dispatches found in queue.
                </td>
              </tr>
            ) : (
              sortedPackets.map((packet) => {
                const isActive = activePacketId === packet.id;

                // Priority Badge style
                let prioBadge = 'bg-gray-100 text-gray-700';
                if (packet.priority === 'CRITICAL') prioBadge = 'bg-red-100 text-red-800 border-red-600';
                if (packet.priority === 'URGENT') prioBadge = 'bg-amber-100 text-amber-800 border-amber-600';

                // Status Badge style
                let statusBadge = 'bg-gray-100 text-gray-600';
                if (packet.status === 'CONFIRMED') statusBadge = 'bg-[#eaff99] text-black border-black';
                if (packet.status === 'ROUTING') statusBadge = 'bg-blue-100 text-blue-800 border-blue-500';
                if (packet.status === 'DEGRADED') statusBadge = 'bg-amber-100 text-amber-800 border-amber-500';

                // Format Time
                const createdTime = new Date(packet.createdAt).toLocaleTimeString();
                
                // Expiry countdown
                const minutesLeft = Math.max(0, Math.floor((new Date(packet.expiresAt).getTime() - Date.now()) / 60000));
                const hoursLeft = Math.floor(minutesLeft / 60);
                const expiryStr = hoursLeft > 0 ? `${hoursLeft}h ${minutesLeft % 60}m` : `${minutesLeft}m`;

                return (
                  <tr
                    key={packet.id}
                    onClick={() => onSelectPacket(packet)}
                    className={`cursor-pointer transition-colors group hover:bg-slate-50 ${
                      isActive ? 'bg-[#f4fce0]' : ''
                    }`}
                  >
                    {/* ID */}
                    <td className="p-2 border-r-2 border-black font-black text-black">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-1.5 h-1.5 rounded-full ${packet.status === 'CONFIRMED' ? 'bg-[#bfff00]' : 'bg-amber-500'}`} />
                        TX-{packet.id.replace('TX-', '')}
                      </div>
                    </td>

                    {/* Priority */}
                    <td className="p-2 border-r-2 border-black">
                      <span className={`text-[9px] font-black font-mono tracking-wide px-1.5 py-0.5 border uppercase ${prioBadge}`}>
                        {packet.priority}
                      </span>
                    </td>

                    {/* Route */}
                    <td className="p-2 border-r-2 border-black max-w-[200px] truncate" title={packet.hopChain.join(' → ')}>
                      <div className="flex items-center gap-1 text-[11px] font-medium text-black">
                        <span className="text-gray-400 font-bold">{packet.sender}</span>
                        <ArrowRight className="w-3 h-3 text-gray-500 shrink-0" />
                        <span className="text-gray-900 font-bold truncate">
                          {packet.recipient}
                        </span>
                      </div>
                      <div className="text-[9px] text-gray-400 font-medium truncate mt-0.5">
                        Hops: {packet.hopChain.join(' ➔ ')}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="p-2 border-r-2 border-black">
                      <span className={`text-[9px] font-extrabold px-1.5 py-0.5 border uppercase ${statusBadge}`}>
                        {packet.status}
                      </span>
                    </td>

                    {/* Transport */}
                    <td className="p-2 border-r-2 border-black uppercase text-[10px] font-black text-black">
                      {packet.currentTransport.replace('_', ' ')}
                    </td>

                    {/* Expiry TTL */}
                    <td className="p-2 text-[10px] text-gray-500">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        {expiryStr}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Info helper */}
      <div className="mt-3 text-[10px] font-mono text-gray-500 uppercase flex justify-between items-center bg-slate-50 border border-black p-2.5">
        <span>
          💡 <strong>Tip:</strong> Click any packet row to select it, which automatically updates the topology map and reconstructs the scannable QR relay packet.
        </span>
        {currentMode === 'FIELD_UNIT' && (
          <span className="bg-amber-400 text-black px-1.5 font-bold shrink-0">
            Filtered: FIELD-CHARLIE local traffic
          </span>
        )}
      </div>
    </div>
  );
}
