import { Packet, PeerNode, SystemLog } from '../types';

export const CRISIS_MACROS = [
  { id: 'M-1', label: '🏥 MEDICAL EVAC', text: 'CRITICAL: MEDICAL EVACUATION REQUIRED. COMPROMISED CASUALTY. RESPOND WITH STRETCHER.' },
  { id: 'M-2', label: '💧 WATER SHORTAGE', text: 'WARNING: LOCAL RATIONING ACTIVE. WATER RESERVES BELOW 15%. RE-SUPPLY REQUIRED.' },
  { id: 'M-3', label: '🚧 PATH BLOCKED', text: 'ALERT: MAIN ROUTE COMPROMISED. DEBRIS OR FLOODING. SEEK DEGRADED ALTERNATIVES.' },
  { id: 'M-4', label: '✅ AREA SECURED', text: 'INFO: REGIONAL STATUS GREEN. PERSISTENT MESH ESTABLISHED. RECONSTRUCTING RELAY PATH.' },
];

export const INITIAL_NODES: PeerNode[] = [
  { id: 'N-HUB', name: 'BASE-STATION-01', status: 'ONLINE', latency: 4, battery: 98, x: 50, y: 50, isHub: true },
  { id: 'N-ALPHA', name: 'RELAY-ALPHA', status: 'ONLINE', latency: 18, battery: 74, x: 22, y: 28, isHub: false },
  { id: 'N-BRAVO', name: 'RELAY-BRAVO', status: 'ONLINE', latency: 25, battery: 89, x: 78, y: 22, isHub: false },
  { id: 'N-CHARLIE', name: 'FIELD-CHARLIE', status: 'DEGRADED', latency: 142, battery: 42, x: 18, y: 72, isHub: false },
  { id: 'N-DELTA', name: 'FIELD-DELTA', status: 'ONLINE', latency: 31, battery: 61, x: 82, y: 76, isHub: false },
  { id: 'N-ECHO', name: 'OBS-ECHO-UP', status: 'OFFLINE', latency: 0, battery: 0, x: 50, y: 15, isHub: false },
];

export const INITIAL_PACKETS: Packet[] = [
  {
    id: 'TX-9241',
    createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    sender: 'FIELD-CHARLIE',
    recipient: 'BASE-STATION-01',
    priority: 'CRITICAL',
    payload: 'CRITICAL: FLOOD DEBRIS HAS BLOCKADED SECTOR-4 MAIN BRIDGE. IMMEDIATE REROUTING REQUIRED.',
    hopChain: ['FIELD-CHARLIE', 'RELAY-ALPHA', 'BASE-STATION-01'],
    currentTransport: 'MESH_RF',
    status: 'CONFIRMED',
    fallbackMode: true,
    signature: '7A9E24F08BC839420DFF19CE8381DFF2901C9081E9A5B69FCE81283948ACBC9D',
    ackState: 'RECEIVED',
    expiresAt: new Date(Date.now() + 20 * 3600 * 1000).toISOString(),
  },
  {
    id: 'TX-8831',
    createdAt: new Date(Date.now() - 2.5 * 3600 * 1000).toISOString(),
    sender: 'RELAY-BRAVO',
    recipient: 'FIELD-DELTA',
    priority: 'NORMAL',
    payload: 'INFO: DAILY RE-SUPPLY PARCEL IS DEPARTING CENTRAL LOGISTICS HUBS.',
    hopChain: ['BASE-STATION-01', 'RELAY-BRAVO', 'FIELD-DELTA'],
    currentTransport: 'INTERNET',
    status: 'CONFIRMED',
    fallbackMode: false,
    signature: '3FBC84AAEE9102CDD9E1B9CE8381A22C901C9F81E9A5B6F9FCD831E948ACB02D',
    ackState: 'RECEIVED',
    expiresAt: new Date(Date.now() + 22 * 3600 * 1000).toISOString(),
  },
  {
    id: 'TX-4712',
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    sender: 'FIELD-DELTA',
    recipient: 'BASE-STATION-01',
    priority: 'URGENT',
    payload: 'WARNING: SECTOR-12 ANEMOMETER DETECTING 48KT WIND SHEARS. LORA CHANNELS EXPERIENCING RAIN FADE.',
    hopChain: ['FIELD-DELTA', 'BASE-STATION-01'],
    currentTransport: 'LORA_TELEMETRY',
    status: 'CONFIRMED',
    fallbackMode: false,
    signature: 'EF4C72B928AC9392FF19CA8311BFF2201C908129A5B69CEF81C8394294ACB01A',
    ackState: 'RECEIVED',
    expiresAt: new Date(Date.now() + 23 * 3600 * 1000).toISOString(),
  },
];

export const INITIAL_LOGS: SystemLog[] = [
  {
    id: 'L-1',
    timestamp: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
    type: 'INFO',
    category: 'SYSTEM',
    message: 'LASTLINE CORE PROTOCOL V2.4 BOOTSTRAP SUCCESSFUL ON 868MHZ MESH.'
  },
  {
    id: 'L-2',
    timestamp: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    type: 'WARNING',
    category: 'ROUTING',
    message: 'INTERNET GATEWAY PING TIMEOUT (8.8.8.8). PACKET ROUTING INITIATING RF STANDBY FAILSafe.'
  },
  {
    id: 'L-3',
    timestamp: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    type: 'SUCCESS',
    category: 'FALLBACK',
    message: 'PACKET TX-9241 FALLBACK DETECTED. AUTO-DEGRADED PATH TO [MESH_RF] COMPLETED SUCCESSFULLY via RELAY-ALPHA.'
  },
  {
    id: 'L-4',
    timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    type: 'INFO',
    category: 'SECURITY',
    message: 'INCOMING LORA FRAME DECODED. CHECKSUM VERIFICATION PASS [EF4C72B928AC9392]. SIGNATURE OK.'
  }
];
