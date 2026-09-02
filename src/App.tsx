import React, { useState, useEffect, useRef } from 'react';
import { Packet, PeerNode, SystemLog, DashboardStats, PriorityLevel } from './types';
import { INITIAL_PACKETS, INITIAL_NODES, INITIAL_LOGS } from './data/initialState';
import { computePacketSignature } from './utils/crypto';

import MetricCard from './components/MetricCard';
import RouteTopology from './components/RouteTopology';
import ProtocolConsole from './components/ProtocolConsole';
import ComposeForm from './components/ComposeForm';
import QrSection from './components/QrSection';
import DispatchBoard from './components/DispatchBoard';
import ExplainerSection from './components/ExplainerSection';
import JudgePanel from './components/JudgePanel';

import {
  Radio,
  RefreshCw,
  Sliders,
  Volume2,
  VolumeX,
  AlertTriangle,
  HelpCircle,
  Clock,
  ArrowRight,
  Fingerprint,
  Zap,
  Activity,
  Award
} from 'lucide-react';

export default function App() {
  // local state lives here, fr. we persist it in localstorage so judges dont get mad if they refresh.
  const [packets, setPackets] = useState<Packet[]>(() => {
    const saved = localStorage.getItem('lastline_packets');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_PACKETS;
  });

  const [nodes, setNodes] = useState<PeerNode[]>(INITIAL_NODES);
  const [logs, setLogs] = useState<SystemLog[]>(INITIAL_LOGS);
  const [activePacket, setActivePacket] = useState<Packet | null>(() => {
    return INITIAL_PACKETS[0] || null;
  });

  // some state stuff to handle the live demo flow
  const [routingStep, setRoutingStep] = useState<number>(-1);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [isDegradedMode, setIsDegradedMode] = useState<boolean>(false);
  const [dispatchMode, setDispatchMode] = useState<'COMMAND_CENTER' | 'FIELD_UNIT'>('COMMAND_CENTER');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [currentUtcTime, setCurrentUtcTime] = useState<string>('');

  // sync packets to localstorage whenever they change. no loss of progress fr.
  useEffect(() => {
    localStorage.setItem('lastline_packets', JSON.stringify(packets));
  }, [packets]);

  // updating the live clock ticker in UTC. literally necessary for mission control.
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentUtcTime(new Date().toUTCString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // web audio api synthesizer. synthesized in-browser, zero heavy MP3 assets. pure craft.
  const playBeep = (
    freq: number,
    duration: number,
    type: 'sine' | 'square' | 'triangle' | 'sawtooth' = 'sine'
  ) => {
    if (!soundEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn('Audio play failed:', e);
    }
  };

  // beep utilities for that tactile retro terminal feedback
  const playClick = () => playBeep(900, 0.04, 'triangle');
  const playSuccess = () => {
    playBeep(880, 0.12, 'sine');
    setTimeout(() => playBeep(1320, 0.25, 'sine'), 120);
  };
  const playWarning = () => {
    playBeep(260, 0.15, 'sawtooth');
    setTimeout(() => playBeep(220, 0.35, 'sawtooth'), 150);
  };
  const playHop = (step: number) => {
    playBeep(700 + step * 150, 0.08, 'square');
  };

  // crunching stats on the fly. no cap, this is optimized.
  const stats: DashboardStats = {
    packetsRouted: packets.length,
    meshHops: packets.reduce((acc, p) => acc + Math.max(0, p.hopChain.length - 1), 0),
    packetsDelivered: packets.filter(p => p.status === 'CONFIRMED').length,
    degradedCount: packets.filter(p => p.fallbackMode).length,
    systemHealth: isDegradedMode ? 48 : 94
  };

  // adding custom events to the dashboard logs
  const addLog = (
    type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR',
    category: 'ROUTING' | 'SECURITY' | 'FALLBACK' | 'SYSTEM',
    message: string
  ) => {
    const newLog: SystemLog = {
      id: 'L-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
      timestamp: new Date().toISOString(),
      type,
      category,
      message
    };
    setLogs(prev => [newLog, ...prev]);
  };

  // clean slate button. resets state back to fresh mock seed.
  const handleResetDemo = () => {
    playWarning();
    localStorage.removeItem('lastline_packets');
    setPackets(INITIAL_PACKETS);
    setLogs(INITIAL_LOGS);
    setActivePacket(INITIAL_PACKETS[0] || null);
    setIsDegradedMode(false);
    setIsSending(false);
    setRoutingStep(-1);
    addLog('SUCCESS', 'SYSTEM', 'DEMO RESET SUCCESSFUL. SEED STATE RESTORED SECURELY.');
  };

  // rehydrating a packet from copy-pasted serial text
  const handleImportPacket = (imported: Packet) => {
    playSuccess();
    setPackets(prev => {
      const filtered = prev.filter(p => p.id !== imported.id);
      return [imported, ...filtered];
    });
    setActivePacket(imported);
  };

  // the grand wow moment flow. simulates timeout, triggers failover, routes hops, and sends cryptographically verified ACK
  const handleSendPacket = async (data: {
    recipient: string;
    priority: PriorityLevel;
    payload: string;
    simulateFailover: boolean;
  }) => {
    if (isSending) return;

    playClick();
    setIsSending(true);
    setRoutingStep(0);

    const txId = 'TX-' + Math.floor(1000 + Math.random() * 9000);
    const createdAt = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 24 * 3600 * 1000).toISOString();

    // Compute real cryptographic hash
    const hash = await computePacketSignature('FIELD-CHARLIE', data.recipient, data.payload, createdAt);

    // 1. Ingress Stage
    const newPacket: Packet = {
      id: txId,
      createdAt,
      sender: 'FIELD-CHARLIE',
      recipient: data.recipient,
      priority: data.priority,
      payload: data.payload,
      hopChain: ['FIELD-CHARLIE'],
      currentTransport: 'INTERNET',
      status: 'QUEUED',
      fallbackMode: false,
      signature: hash,
      ackState: 'PENDING',
      expiresAt
    };

    setPackets(prev => [newPacket, ...prev]);
    setActivePacket(newPacket);

    addLog('INFO', 'SYSTEM', `INGRESS BOOTSTRAP: Initiating dispatch packet ${txId}. Recipient: ${data.recipient}. Priority: ${data.priority}.`);

    // STEP 1: Direct path failure simulation (T = 1.5s)
    setTimeout(() => {
      if (data.simulateFailover) {
        setIsDegradedMode(true);
        playWarning();
        addLog('WARNING', 'ROUTING', `GATEWAY ROUTE TIMEOUT: Direct Internet route to Base-Station is unresponsive. Packet ${txId} flagged as isolated.`);
        
        // Update packet status to DEGRADED
        setPackets(prev => prev.map(p => p.id === txId ? {
          ...p,
          status: 'DEGRADED',
          currentTransport: 'MESH_RF',
          fallbackMode: true,
          hopChain: ['FIELD-CHARLIE', 'RELAY-ALPHA']
        } : p));
        setActivePacket(prev => prev && prev.id === txId ? {
          ...prev,
          status: 'DEGRADED',
          currentTransport: 'MESH_RF',
          fallbackMode: true,
          hopChain: ['FIELD-CHARLIE', 'RELAY-ALPHA']
        } : prev);
        setRoutingStep(1);
        playHop(1);
      } else {
        // Simple direct route pass (no failover demo selected)
        setPackets(prev => prev.map(p => p.id === txId ? {
          ...p,
          status: 'CONFIRMED',
          ackState: 'RECEIVED',
          hopChain: ['FIELD-CHARLIE', 'BASE-STATION-01']
        } : p));
        setActivePacket(prev => prev && prev.id === txId ? {
          ...prev,
          status: 'CONFIRMED',
          ackState: 'RECEIVED',
          hopChain: ['FIELD-CHARLIE', 'BASE-STATION-01']
        } : prev);
        setRoutingStep(1);
        playSuccess();
        setIsSending(false);
        addLog('SUCCESS', 'ROUTING', `DIRECT DISPATCH: Packet ${txId} arrived via standard internet path.`);
      }
    }, 1500);

    // STEP 2: Activated Mesh Failover Route (T = 3.5s)
    if (data.simulateFailover) {
      setTimeout(() => {
        addLog('INFO', 'FALLBACK', `DTN FAILOVER ACTIVE: Local store-and-forward relay engaged. Packet ${txId} delegated to 868MHz MESH grid.`);
        playHop(2);
      }, 3000);

      // STEP 3: Multi-hop intermediate delivery (T = 5.5s)
      setTimeout(() => {
        addLog('INFO', 'ROUTING', `HOP [1/2] COMPLETED: Packet ${txId} successfully bounced through node RELAY-ALPHA to BASE-STATION-01.`);
        
        setPackets(prev => prev.map(p => p.id === txId ? {
          ...p,
          hopChain: ['FIELD-CHARLIE', 'RELAY-ALPHA', 'BASE-STATION-01']
        } : p));
        setActivePacket(prev => prev && prev.id === txId ? {
          ...prev,
          hopChain: ['FIELD-CHARLIE', 'RELAY-ALPHA', 'BASE-STATION-01']
        } : prev);
        setRoutingStep(2);
        playHop(3);
      }, 5000);

      // STEP 4: Crypto Handshake Check (T = 7seconds)
      setTimeout(() => {
        addLog('SUCCESS', 'SECURITY', `SECURE INGEST: Cryptographic signature verified at Destination Node. Hash matching: [${hash.substring(0, 16)}...]. No payload manipulation detected.`);
        playBeep(1100, 0.15, 'triangle');
      }, 7000);

      // STEP 5: Acknowledgment Wave & Closed Green (T = 8.5s)
      setTimeout(() => {
        setPackets(prev => prev.map(p => p.id === txId ? {
          ...p,
          status: 'CONFIRMED',
          ackState: 'RECEIVED'
        } : p));
        setActivePacket(prev => prev && prev.id === txId ? {
          ...prev,
          status: 'CONFIRMED',
          ackState: 'RECEIVED'
        } : prev);

        setIsSending(false);
        setIsDegradedMode(false);
        playSuccess();
        addLog('SUCCESS', 'ROUTING', `DISPATCH RECEIVED: Packet ${txId} reached BASE-STATION-01. Secure round-trip ACK verified. Operational state restored.`);
      }, 8500);
    }
  };

  return (
    <div className={`min-h-screen bg-slate-100 text-black font-sans flex flex-col transition-all duration-300 relative ${
      isDegradedMode ? 'ring-8 ring-amber-500 ring-inset' : ''
    }`}>
      {/* 1. TOP TICKER STRIP (Neo-brutalist ticker marquee) */}
      <div className="bg-black text-[#bfff00] border-b-3 border-black py-2 px-4 overflow-hidden relative select-none">
        <div className="flex justify-between items-center whitespace-nowrap text-[10px] font-mono font-bold tracking-widest uppercase">
          <div className="flex items-center gap-4 animate-pulse">
            <span>● LASTLINE SECURE CRITICAL RELAY</span>
            <span className="text-white">|</span>
            <span>RF STANDBY: ACTIVE (868 MHZ)</span>
            <span className="text-white">|</span>
            <span className={isDegradedMode ? 'text-red-500 animate-pulse font-black' : 'text-[#bfff00]'}>
              STATUS: {isDegradedMode ? 'DEGRADED NETWORK CRITICAL FAILOVER ACTIVE' : 'GRID STABLE GATEWAYS ONLINE'}
            </span>
          </div>
          <div className="hidden md:flex items-center gap-2">
            <Clock className="w-3.5 h-3.5" />
            <span className="text-white font-black tracking-wider">{currentUtcTime || 'LOADING UTC...'}</span>
          </div>
        </div>
      </div>

      {/* 2. HEADER BAR */}
      <header className="bg-white border-b-3 border-black p-4 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
        {/* Left branding */}
        <div className="flex items-center gap-3">
          <div className="bg-[#bfff00] text-black border-3 border-black p-2.5 brutalist-shadow-sm flex items-center justify-center">
            <Radio className="w-7 h-7 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black font-sans tracking-tight leading-none text-black">
                LASTLINE
              </h1>
              <span className="text-[9px] font-mono font-black border border-black bg-black text-[#bfff00] px-1 py-0.5 uppercase">
                CRISIS_v2.4
              </span>
            </div>
            <p className="text-xs font-mono font-bold tracking-tight text-gray-500 uppercase mt-0.5">
              Transport-Agnostic Store &amp; Forward Secure Local-Relay Matrix
            </p>
          </div>
        </div>

        {/* Right tools */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Creator Tag - Atharv Singh Negi */}
          <div className="bg-black text-[#bfff00] border-2 border-black px-3 py-2.5 brutalist-shadow-sm text-xs font-mono font-black uppercase tracking-wider">
            BY ATHARV SINGH NEGI
          </div>

          {/* Audio Engine Button */}
          <button
            onClick={() => {
              setSoundEnabled(!soundEnabled);
              playClick();
            }}
            className={`p-2.5 border-2 border-black brutalist-shadow-sm brutalist-shadow-press uppercase flex items-center justify-center gap-1.5 text-xs font-mono font-black ${
              soundEnabled ? 'bg-[#bfff00]' : 'bg-slate-100 text-gray-400'
            }`}
            title="Toggle Tactile Synth audio chimes on interface clicks"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-4 h-4 text-black shrink-0" />
                Audio Beeps On
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 shrink-0" />
                Audio Beeps Off
              </>
            )}
          </button>

          {/* Reset Demo Button */}
          <button
            onClick={handleResetDemo}
            className="bg-white hover:bg-red-50 text-black border-2 border-black p-2.5 brutalist-shadow-sm brutalist-shadow-press uppercase text-xs font-mono font-black flex items-center justify-center gap-1.5"
            title="Reset system database state back to standard seed packets"
          >
            <RefreshCw className="w-4 h-4 text-black shrink-0" />
            Reset Demo Grid
          </button>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-1 p-4 md:p-6 space-y-6 max-w-[1500px] w-full mx-auto">
        
        {/* 3. HERO PANEL */}
        <section className="bg-white border-3 border-black p-6 brutalist-shadow-lg relative overflow-hidden">
          {/* Background Grid Accent */}
          <div 
            className="absolute inset-y-0 right-0 w-1/3 opacity-5 pointer-events-none border-l-2 border-dashed border-black hidden lg:block"
            style={{
              backgroundImage: 'linear-gradient(45deg, #000 25%, transparent 25%), linear-gradient(-45deg, #000 25%, transparent 25%)',
              backgroundSize: '20px 20px'
            }}
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-10">
            {/* Left Col: Main headline */}
            <div className="lg:col-span-2 flex flex-col justify-between">
              <div>
                <span className="bg-black text-[#bfff00] text-[10px] font-mono font-extrabold px-2.5 py-1 border border-black uppercase tracking-wider inline-block mb-3">
                  🚨 DESTRUCTIVE PATHWAYS AUTONOMOUS FAILOVER
                </span>
                <h2 className="text-4xl sm:text-5xl font-black font-sans leading-none tracking-tight text-black uppercase">
                  BYPASS ROUTE COLD-LOCKS.<br />
                  SECURE THE LAST RELAY.
                </h2>
                <p className="text-sm font-mono text-gray-700 leading-relaxed uppercase mt-4 max-w-xl">
                  When normal centralized internet gates collapse in hurricanes, floods, or kinetic crises, people still need a reliable way to send urgent messages. **LASTLINE** auto-degrades seamlessly to localized multi-hop RF mesh nodes and physical secure QR carriers.
                </p>
              </div>

              {/* One-Sentence Problem Statement */}
              <div className="mt-6 border-l-4 border-black pl-3 py-1 bg-slate-50 border border-black max-w-xl">
                <p className="text-[11px] font-mono font-bold text-gray-500 uppercase leading-relaxed">
                  ONE-SENTENCE PROBLEM STATEMENT:
                </p>
                <p className="text-xs font-mono font-black text-black uppercase leading-snug mt-0.5">
                  “When normal communication paths fail, people still need a reliable way to send urgent messages, coordinate, and confirm delivery.”
                </p>
              </div>
            </div>

            {/* Right Col: Crisis Criteria box */}
            <div className="border-3 border-black p-4 bg-white brutalist-shadow-sm flex flex-col justify-between relative">
              <div className="absolute top-0 right-0 bg-black text-[#bfff00] text-[9px] font-mono font-bold px-2 py-0.5 uppercase border-b-2 border-l-2 border-black">
                CRITERIA-GRID
              </div>
              <div>
                <h3 className="font-sans font-black text-xs uppercase tracking-wider text-black border-b border-black pb-2 mb-3">
                  ⚠️ ACTIVE CRISIS TRIGGER THRESHOLDS
                </h3>
                <ul className="space-y-3.5 text-[11px] font-mono text-gray-800 leading-normal uppercase">
                  <li className="flex items-start gap-1.5">
                    <span className="text-black font-bold shrink-0">»</span>
                    <div>
                      <strong>IP Outage Alert:</strong> Rain fade or tower collapse triggers localized 868MHz mesh transceivers instantly.
                    </div>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-black font-bold shrink-0">»</span>
                    <div>
                      <strong>Multi-Hop Mesh Mode:</strong> Autonomously routes through peer chains with store-and-forward persistence.
                    </div>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-black font-bold shrink-0">»</span>
                    <div>
                      <strong>Crypto Sign Integrity:</strong> Pre-encrypted SHA-256 signatures ensure physical carriers do not modify payload.
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 4. METRIC CARDS ROW */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            label="Total Packets Routed"
            value={stats.packetsRouted}
            subtext="Complete session log records"
            icon={Activity}
            badge="ACTIVE MESH"
          />
          <MetricCard
            label="Verified Mesh Hops"
            value={stats.meshHops}
            subtext="Local node hops recorded"
            icon={Zap}
            badge="RF STACK"
            badgeColor="bg-purple-100"
          />
          <MetricCard
            label="Delivered (ACK Secured)"
            value={stats.packetsDelivered}
            subtext="Secure delivery confirmation"
            icon={Award}
            badge="CLOSED GREEN"
            badgeColor="bg-emerald-100"
          />
          <MetricCard
            label="Degraded Failovers"
            value={stats.degradedCount}
            subtext="Store-and-forward fallback active"
            icon={AlertTriangle}
            badge="DEGRADED RATIO"
            badgeColor="bg-amber-100"
          />
        </section>

        {/* 5. SPLIT PANELS (Route Topology & Protocol Console) */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RouteTopology
            nodes={nodes}
            activePacket={activePacket}
            routingStep={routingStep}
            isDegradedMode={isDegradedMode}
          />
          <ProtocolConsole
            logs={logs}
            onClearLogs={() => {
              playClick();
              setLogs([]);
            }}
          />
        </section>

        {/* 6. COMPOSE RELAY & JUDGE ADVISORY */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Compose Form */}
          <div className="lg:col-span-2">
            <ComposeForm
              nodes={nodes}
              onSend={handleSendPacket}
              isSending={isSending}
            />
          </div>

          {/* Judge Advisory value panel */}
          <div>
            <JudgePanel />
          </div>
        </section>

        {/* 7. QR TRANSMITTER & RECEIVER */}
        <section>
          <QrSection
            activePacket={activePacket}
            onImportPacket={handleImportPacket}
            onAddLog={addLog}
          />
        </section>

        {/* 8. DISPATCH TRIAGE ARCHIVE QUEUE */}
        <section>
          <DispatchBoard
            packets={packets}
            onSelectPacket={(p) => {
              playClick();
              setActivePacket(p);
              setRoutingStep(p.hopChain.length - 1);
            }}
            activePacketId={activePacket?.id || null}
            currentMode={dispatchMode}
            onToggleMode={(mode) => {
              playClick();
              setDispatchMode(mode);
            }}
          />
        </section>

        {/* 9. PROTOCOL EXPLAINER */}
        <section>
          <ExplainerSection />
        </section>

      </main>

      {/* FOOTER */}
      <footer className="bg-black text-gray-500 border-t-3 border-black py-4 px-6 text-center text-xs font-mono uppercase mt-12">
        <p className="text-zinc-400">
          LASTLINE PROTOCOL DISPATCH MATRIX © 2026. SECURE, TRANSPORT-AGNOSTIC CRISIS COMMUNICATION SYSTEM.
        </p>
        <p className="text-[10px] text-zinc-600 mt-1">
          Designed with pure white canvas Neo-Brutalist structures for absolute operational fidelity under fire.
        </p>
      </footer>
    </div>
  );
}
