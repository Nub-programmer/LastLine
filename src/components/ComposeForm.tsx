import React, { useState } from 'react';
import { CRISIS_MACROS } from '../data/initialState';
import { PriorityLevel, PeerNode } from '../types';
import { Send, AlertOctagon, HelpCircle, Zap } from 'lucide-react';

interface ComposeFormProps {
  nodes: PeerNode[];
  onSend: (data: {
    recipient: string;
    priority: PriorityLevel;
    payload: string;
    simulateFailover: boolean;
  }) => void;
  isSending: boolean;
}

export default function ComposeForm({ nodes, onSend, isSending }: ComposeFormProps) {
  // state for handling the form fields. simple react hooks, keeping it lightweight.
  const [recipient, setRecipient] = useState<string>('BASE-STATION-01');
  const [priority, setPriority] = useState<PriorityLevel>('URGENT');
  const [payload, setPayload] = useState<string>('');
  const [simulateFailover, setSimulateFailover] = useState<boolean>(true);

  // filtering out offline nodes so we only target online nodes fr
  const availableRecipients = nodes.filter(n => n.status !== 'OFFLINE');

  // macro helpers so judges don't have to type out long text when testing
  const handleMacroClick = (text: string) => {
    setPayload(text);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payload.trim()) return;

    onSend({
      recipient,
      priority,
      payload,
      simulateFailover
    });
  };

  return (
    <div className="bg-white border-3 border-black brutalist-shadow p-5 flex flex-col justify-between h-full">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Section Header */}
        <div className="border-b-2 border-black pb-2 flex justify-between items-center">
          <div>
            <h4 className="font-sans font-black text-lg tracking-tight uppercase">
              🚨 COMPOSE DISPATCH RELAY
            </h4>
            <p className="text-[11px] font-mono text-gray-500 uppercase mt-0.5">
              Secure Packet Constructor & Macro Trigger
            </p>
          </div>
          <Zap className="w-5 h-5 text-black stroke-[2.5]" />
        </div>

        {/* Crisis Macros Grid */}
        <div>
          <label className="block text-[10px] font-mono font-bold text-black uppercase tracking-wider mb-2">
            One-Tap Crisis Macros (Demo Helpers):
          </label>
          <div className="grid grid-cols-2 gap-2">
            {CRISIS_MACROS.map(macro => (
              <button
                key={macro.id}
                type="button"
                onClick={() => handleMacroClick(macro.text)}
                className="text-[10px] font-mono font-bold p-2 text-left bg-slate-50 hover:bg-[#bfff00] text-black border-2 border-black brutalist-shadow-sm brutalist-shadow-press transition-all leading-tight truncate uppercase"
                title={macro.text}
              >
                {macro.label}
              </button>
            ))}
          </div>
        </div>

        {/* Inputs row */}
        <div className="grid grid-cols-2 gap-4">
          {/* Recipient */}
          <div>
            <label className="block text-[10px] font-mono font-bold text-black uppercase tracking-wider mb-1.5">
              TARGET RECIPIENT
            </label>
            <select
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              className="w-full bg-white text-xs font-mono font-bold p-2 border-2 border-black brutalist-shadow-sm focus:outline-none uppercase"
            >
              {availableRecipients.map(node => (
                <option key={node.id} value={node.name}>
                  {node.name}
                </option>
              ))}
            </select>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-[10px] font-mono font-bold text-black uppercase tracking-wider mb-1.5">
              PRIORITY LEVEL
            </label>
            <div className="flex gap-1.5">
              {(['NORMAL', 'URGENT', 'CRITICAL'] as PriorityLevel[]).map(lvl => {
                let activeColor = 'bg-gray-300';
                if (lvl === 'URGENT') activeColor = 'bg-amber-400';
                if (lvl === 'CRITICAL') activeColor = 'bg-red-500';

                const isSelected = priority === lvl;

                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setPriority(lvl)}
                    className={`flex-1 text-[9px] font-mono font-black py-2 border-2 border-black uppercase text-center ${
                      isSelected
                        ? `${activeColor} text-black translate-x-0.5 translate-y-0.5 shadow-none`
                        : 'bg-white text-gray-500 hover:text-black brutalist-shadow-sm'
                    } transition-all`}
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Payload Message */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="block text-[10px] font-mono font-bold text-black uppercase tracking-wider">
              MESSAGE ENVELOPE PAYLOAD
            </label>
            <span className="text-[9px] font-mono text-gray-400 font-bold uppercase">
              {payload.length} / 256 CHARS
            </span>
          </div>
          <textarea
            value={payload}
            onChange={(e) => setPayload(e.target.value.substring(0, 256))}
            rows={4}
            placeholder="Type crisis coordination instructions or tap a macro above..."
            className="w-full bg-white text-xs font-mono p-3 border-2 border-black brutalist-shadow-sm focus:outline-none focus:ring-2 focus:ring-black leading-relaxed"
            required
          />
        </div>

        {/* Failover Selector */}
        <div className="bg-slate-50 border-2 border-black p-3 flex items-center justify-between">
          <div className="flex items-start gap-2.5">
            <AlertOctagon className="w-4 h-4 text-black shrink-0 mt-0.5" />
            <div>
              <p className="text-[10px] font-mono font-bold uppercase text-black leading-snug">
                SIMULATE ROUTE FAILOVER IN DEMO
              </p>
              <p className="text-[8px] font-mono text-gray-500 uppercase leading-relaxed">
                Will trigger internet route timeout and auto-fail to localized RF Mesh
              </p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={simulateFailover}
            onChange={(e) => setSimulateFailover(e.target.checked)}
            className="w-4 h-4 accent-black cursor-pointer border-2 border-black"
          />
        </div>
      </form>

      {/* Submit Button */}
      <div className="mt-4">
        <button
          onClick={handleSubmit}
          disabled={isSending || !payload.trim()}
          className={`w-full font-sans font-black text-sm tracking-tight py-3 px-4 border-3 border-black brutalist-shadow brutalist-shadow-press uppercase flex items-center justify-center gap-2 ${
            !payload.trim()
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none'
              : 'bg-[#bfff00] text-black hover:bg-[#aef000]'
          }`}
        >
          <Send className="w-4 h-4 stroke-[2.5]" />
          {isSending ? 'PROCESSING EMERGENCY FAILOVER...' : 'TRANSMIT RELAY PACKET'}
        </button>
      </div>
    </div>
  );
}
