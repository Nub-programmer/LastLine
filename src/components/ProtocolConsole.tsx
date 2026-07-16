import React, { useState } from 'react';
import { SystemLog } from '../types';
import { Terminal, Shield, RefreshCw, Trash2, Radio } from 'lucide-react';

interface ProtocolConsoleProps {
  logs: SystemLog[];
  onClearLogs: () => void;
}

export default function ProtocolConsole({ logs, onClearLogs }: ProtocolConsoleProps) {
  const [filter, setFilter] = useState<'ALL' | 'ROUTING' | 'FALLBACK' | 'SECURITY' | 'SYSTEM'>('ALL');

  // filter logs based on category. simple array filter, standard react state.
  const filteredLogs = logs.filter(log => {
    if (filter === 'ALL') return true;
    return log.category === filter;
  });

  return (
    <div className="bg-black border-3 border-black text-white brutalist-shadow p-5 flex flex-col h-full min-h-[480px]">
      {/* Console Header */}
      <div className="flex justify-between items-center border-b border-gray-800 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <Terminal className="w-5 h-5 text-[#bfff00] stroke-[2.5]" />
          <div>
            <h4 className="font-mono font-bold text-sm tracking-tight uppercase text-white">
              LASTLINE DIAGNOSTIC CONSOLE
            </h4>
            <p className="text-[10px] font-mono text-gray-500 uppercase mt-0.5">
              Secure Multi-Hop Routing State-Machine
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#bfff00] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#bfff00]"></span>
          </span>
          <span className="text-[10px] font-mono text-[#bfff00] uppercase font-bold tracking-wider">
            LIVE FEED
          </span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {(['ALL', 'ROUTING', 'FALLBACK', 'SECURITY', 'SYSTEM'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`text-[10px] font-mono font-bold px-2 py-1 border transition-all uppercase ${
              filter === tab
                ? 'bg-[#bfff00] text-black border-[#bfff00]'
                : 'bg-zinc-900 text-gray-400 border-zinc-800 hover:border-gray-500 hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Logs Scrollbox */}
      <div className="flex-1 bg-[#09090b] border border-zinc-800 p-3 font-mono text-xs overflow-y-auto max-h-[300px] flex flex-col-reverse gap-2 min-h-[240px]">
        {filteredLogs.length === 0 ? (
          <div className="text-center text-gray-600 py-10 uppercase text-[10px]">
            &lt; NO DIAGNOSTIC RECORDS FOUND IN CURRENT SESSION &gt;
          </div>
        ) : (
          filteredLogs.map((log) => {
            // Pick color according to log level
            let logColor = 'text-gray-300';
            let labelSymbol = '[-]';
            if (log.type === 'SUCCESS') {
              logColor = 'text-[#bfff00]';
              labelSymbol = '[+]';
            } else if (log.type === 'WARNING') {
              logColor = 'text-amber-400';
              labelSymbol = '[!]';
            } else if (log.type === 'ERROR') {
              logColor = 'text-red-400';
              labelSymbol = '[X]';
            }

            return (
              <div
                key={log.id}
                className="border-b border-zinc-950 pb-2 last:border-b-0 hover:bg-zinc-900/50 p-1 transition-colors"
              >
                <div className="flex justify-between items-center text-[10px] text-gray-500 mb-0.5">
                  <span className="font-semibold text-zinc-400">
                    {labelSymbol} {log.category}
                  </span>
                  <span>
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <p className={`${logColor} font-mono break-all leading-relaxed`}>
                  {log.message}
                </p>
              </div>
            );
          })
        )}
      </div>

      {/* Actions Bar */}
      <div className="mt-4 pt-3 border-t border-gray-800 flex justify-between items-center">
        <span className="text-[10px] font-mono text-gray-500 uppercase">
          Total Buffer: {logs.length} Frames
        </span>
        <button
          onClick={onClearLogs}
          className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-gray-400 hover:text-red-400 border border-zinc-800 hover:border-red-400 px-2.5 py-1 bg-zinc-900 transition-colors uppercase"
        >
          <Trash2 className="w-3 h-3" />
          Clear Console
        </button>
      </div>
    </div>
  );
}
