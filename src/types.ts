export type PriorityLevel = 'NORMAL' | 'URGENT' | 'CRITICAL';

export type TransportType = 'INTERNET' | 'MESH_RF' | 'LORA_TELEMETRY' | 'OFFLINE_QR';

export type PacketStatus = 'QUEUED' | 'ROUTING' | 'DEGRADED' | 'CONFIRMED' | 'FAILED';

export interface Packet {
  id: string;
  createdAt: string;
  sender: string;
  recipient: string;
  priority: PriorityLevel;
  payload: string;
  hopChain: string[];
  currentTransport: TransportType;
  status: PacketStatus;
  fallbackMode: boolean;
  signature: string; // SHA-256 integrity checksum
  ackState: 'PENDING' | 'RECEIVED';
  expiresAt: string;
}

export interface PeerNode {
  id: string;
  name: string;
  status: 'ONLINE' | 'DEGRADED' | 'OFFLINE';
  latency: number; // in ms
  battery: number; // percentage
  x: number; // percentage width for topology visualization
  y: number; // percentage height for topology visualization
  isHub: boolean;
}

export interface SystemLog {
  id: string;
  timestamp: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  message: string;
  category: 'ROUTING' | 'SECURITY' | 'FALLBACK' | 'SYSTEM';
}

export interface DashboardStats {
  packetsRouted: number;
  meshHops: number;
  packetsDelivered: number;
  degradedCount: number;
  systemHealth: number; // percentage
}
