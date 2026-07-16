import React from 'react';
import { Shield, ShieldAlert, Cpu, Share2, Compass, AlertTriangle } from 'lucide-react';

export default function ExplainerSection() {
  // explainer cards to detail why synchronous web sockets fail and store-and-forward mesh is the way, fr.
  return (
    <div className="bg-white border-3 border-black p-6 brutalist-shadow">
      {/* Title block */}
      <div className="border-b-3 border-black pb-3 mb-6">
        <h4 className="font-sans font-black text-xl tracking-tight uppercase">
          📚 THE LASTLINE PROTOCOL DEFINITION
        </h4>
        <p className="text-xs font-mono text-gray-500 uppercase mt-0.5">
          How we survive total infrastructure collapse & preserve critical data lines
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Column 1: The Failure */}
        <div className="border-2 border-black p-4 bg-red-50 relative flex flex-col justify-between">
          <div>
            <div className="bg-black text-white p-2 border-2 border-black inline-block mb-3">
              <ShieldAlert className="w-5 h-5 text-red-400 stroke-[2.5]" />
            </div>
            <h5 className="font-sans font-extrabold text-sm text-black uppercase mb-2">
              WHY TRADITIONAL APPS FAIL
            </h5>
            <p className="text-xs font-mono text-gray-700 leading-relaxed uppercase">
              Consumer chat platforms (WhatsApp, Slack, Signal) rely on continuous synchronous internet handshakes. If a cell tower collapses or a fiber line is cut, the client becomes completely isolated, failing to queue or transmit messages even if peers are 20 meters away.
            </p>
          </div>
          <div className="text-[9px] font-mono font-black text-red-600 uppercase mt-4">
            ❌ SINGLE-POINT CENTRALIZED FAILURE
          </div>
        </div>

        {/* Column 2: The Solution */}
        <div className="border-2 border-black p-4 bg-lime-50 relative flex flex-col justify-between">
          <div>
            <div className="bg-black text-white p-2 border-2 border-black inline-block mb-3">
              <Share2 className="w-5 h-5 text-[#bfff00] stroke-[2.5]" />
            </div>
            <h5 className="font-sans font-extrabold text-sm text-black uppercase mb-2">
              HOW LASTLINE SURVIVES
            </h5>
            <p className="text-xs font-mono text-gray-700 leading-relaxed uppercase">
              LASTLINE uses a transport-agnostic, store-and-forward architecture. When primary internet gateways fail, the state machine automatically degrades and fragments messages into encrypted packets routed over local MESH RF, LoRa grids, or physical QR transfers carried on foot by responders.
            </p>
          </div>
          <div className="text-[9px] font-mono font-black text-emerald-700 uppercase mt-4">
            ✅ ASYNCHRONOUS DELAY-TOLERANT NETWORK (DTN)
          </div>
        </div>

        {/* Column 3: The Roadmap */}
        <div className="border-2 border-black p-4 bg-slate-50 relative flex flex-col justify-between">
          <div>
            <div className="bg-black text-white p-2 border-2 border-black inline-block mb-3">
              <Cpu className="w-5 h-5 text-zinc-300 stroke-[2.5]" />
            </div>
            <h5 className="font-sans font-extrabold text-sm text-black uppercase mb-2">
              ROADMAP & HARDWARE INTEGRATION
            </h5>
            <p className="text-xs font-mono text-gray-700 leading-relaxed uppercase">
              The LASTLINE client can be flash-integrated directly with low-cost $5 ESP32 microcontrollers using ESP-NOW protocols. This enables offline field operators to carry miniature battery-powered relay hubs that receive local packets, store them, and auto-sync coordinates securely via LoRa bands.
            </p>
          </div>
          <div className="text-[9px] font-mono font-black text-gray-600 uppercase mt-4">
            🚀 NEXT UP: $5 OFFLINE ESP32-NOW NODES
          </div>
        </div>
      </div>
    </div>
  );
}
