import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { Packet } from '../types';
import { verifyPacketSignature } from '../utils/crypto';
import { QrCode, FileCheck, FileWarning, ClipboardCheck, Import, Check, AlertTriangle } from 'lucide-react';

interface QrSectionProps {
  activePacket: Packet | null;
  onImportPacket: (packet: Packet) => void;
  onAddLog: (type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR', category: 'ROUTING' | 'SECURITY' | 'FALLBACK' | 'SYSTEM', message: string) => void;
}

export default function QrSection({ activePacket, onImportPacket, onAddLog }: QrSectionProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [serializedText, setSerializedText] = useState<string>('');
  const [inputText, setInputText] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [verificationResult, setVerificationResult] = useState<{
    status: 'IDLE' | 'PASS' | 'FAIL';
    message: string;
    parsedPacket?: Packet;
  }>({ status: 'IDLE', message: '' });

  // updating the QR image and JSON code block whenever the active packet changes
  useEffect(() => {
    if (activePacket) {
      // compacting the JSON so the QR code density doesn't get ridiculously high
      const compactPayload = {
        id: activePacket.id,
        sender: activePacket.sender,
        recipient: activePacket.recipient,
        priority: activePacket.priority,
        payload: activePacket.payload,
        createdAt: activePacket.createdAt,
        expiresAt: activePacket.expiresAt,
        signature: activePacket.signature,
        hopChain: activePacket.hopChain,
        fallbackMode: activePacket.fallbackMode
      };

      const jsonStr = JSON.stringify(compactPayload, null, 2);
      setSerializedText(jsonStr);

      QRCode.toDataURL(jsonStr, {
        margin: 1.5,
        width: 180,
        color: {
          dark: '#000000',
          light: '#ffffff'
        }
      })
        .then(url => setQrDataUrl(url))
        .catch(err => console.error('Failed to generate QR Code:', err));
    } else {
      setSerializedText('');
      setQrDataUrl('');
    }
  }, [activePacket]);

  const handleCopy = () => {
    if (!serializedText) return;
    navigator.clipboard.writeText(serializedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleIngest = async () => {
    if (!inputText.trim()) {
      setVerificationResult({ status: 'FAIL', message: 'No packet data provided.' });
      return;
    }

    try {
      const parsed = JSON.parse(inputText) as Packet;
      
      if (!parsed.id || !parsed.sender || !parsed.recipient || !parsed.payload || !parsed.createdAt || !parsed.signature) {
        setVerificationResult({
          status: 'FAIL',
          message: 'INVALID SYNTAX: Packet is missing mandatory cryptographic fields.'
        });
        onAddLog('ERROR', 'SECURITY', 'INGEST REJECTED: Mandatory packet fields missing.');
        return;
      }

      // Verify cryptographic signature
      const isValid = await verifyPacketSignature(
        parsed.sender,
        parsed.recipient,
        parsed.payload,
        parsed.createdAt,
        parsed.signature
      );

      if (isValid) {
        setVerificationResult({
          status: 'PASS',
          message: `INTEGRITY PASS: SHA-256 signature is verified. Packet TX-${parsed.id.replace('TX-', '')} injected.`,
          parsedPacket: parsed
        });
        onImportPacket(parsed);
        onAddLog('SUCCESS', 'SECURITY', `INGEST SUCCESS: Verified packet TX-${parsed.id.replace('TX-', '')}. Signature verified via local crypto.`);
      } else {
        setVerificationResult({
          status: 'FAIL',
          message: 'INTEGRITY COMPROMISED: SHA-256 Checksum signature does not match packet envelope content.'
        });
        onAddLog('ERROR', 'SECURITY', `INGEST COMPROMISED: Packet signature mismatch on TX-${parsed.id?.replace('TX-', '')}. Possible packet tampering detected.`);
      }
    } catch (e) {
      setVerificationResult({
        status: 'FAIL',
        message: 'DECODING FAILURE: System failed to parse packet payload. Ensure JSON schema is valid.'
      });
      onAddLog('ERROR', 'SECURITY', 'INGEST ERROR: Failed to parse raw text packet stream.');
    }
  };

  // Demo helper: Fill ingest with compromised or tampered text
  const fillTamperedDemo = () => {
    if (!serializedText) return;
    try {
      const parsed = JSON.parse(serializedText);
      parsed.payload = parsed.payload + ' [TAMPERED CONTAMINANT]'; // Modify a character
      setInputText(JSON.stringify(parsed, null, 2));
      setVerificationResult({ status: 'IDLE', message: '' });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* LEFT: QR Code generator and Serialized Envelope */}
      <div className="bg-white border-3 border-black p-5 brutalist-shadow flex flex-col justify-between">
        <div>
          <div className="border-b-2 border-black pb-2 mb-4 flex justify-between items-center">
            <div>
              <h4 className="font-sans font-black text-sm tracking-tight uppercase">
                📱 OFFLINE TRANSCEIVER (QR GENERATOR)
              </h4>
              <p className="text-[10px] font-mono text-gray-500 uppercase mt-0.5">
                Re-encode active packet into physical grid visual frame
              </p>
            </div>
            <QrCode className="w-5 h-5 text-black" />
          </div>

          {activePacket ? (
            <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
              {/* QR Image */}
              <div className="border-3 border-black p-2 bg-white brutalist-shadow-sm flex flex-col items-center justify-center shrink-0">
                {qrDataUrl ? (
                  <img src={qrDataUrl} alt="Active Packet QR" className="w-[140px] h-[140px] select-none" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-[140px] h-[140px] bg-slate-100 flex items-center justify-center text-xs font-mono text-gray-400 uppercase">
                    Generating...
                  </div>
                )}
                <span className="text-[9px] font-black font-mono tracking-wide text-black mt-2 bg-[#bfff00] px-1 border border-black uppercase">
                  PACKET: TX-{activePacket.id.replace('TX-', '')}
                </span>
              </div>

              {/* Serialized text */}
              <div className="flex-1 w-full flex flex-col justify-between h-[180px]">
                <textarea
                  readOnly
                  value={serializedText}
                  className="w-full h-full bg-slate-50 text-[9px] font-mono p-2 border-2 border-black resize-none focus:outline-none focus:ring-0 leading-normal"
                />
                <button
                  onClick={handleCopy}
                  className="mt-2 w-full text-[10px] font-mono font-bold py-1.5 border-2 border-black bg-black text-white hover:bg-zinc-800 brutalist-shadow-press transition-all flex items-center justify-center gap-1.5 uppercase"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#bfff00]" /> : <ClipboardCheck className="w-3.5 h-3.5" />}
                  {copied ? 'Copied to Clipboard!' : 'Copy Packet Envelope'}
                </button>
              </div>
            </div>
          ) : (
            <div className="border-2 border-dashed border-gray-300 p-8 text-center uppercase">
              <QrCode className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-xs font-mono text-gray-400 font-bold">
                No active transmit envelope to render.
              </p>
              <p className="text-[9px] font-mono text-gray-400 mt-1">
                Compose and send a relay packet first.
              </p>
            </div>
          )}
        </div>

        <div className="border-t-2 border-black/10 pt-3 mt-4 text-[9px] font-mono text-gray-500 uppercase leading-snug">
          💡 <strong>OFFLINE RELAY PROTOCOL:</strong> Field operators can scan this QR code with a secondary offline device using the ingest portal on the right to sync coordinates instantly.
        </div>
      </div>

      {/* RIGHT: Ingest Scanner & Verifier */}
      <div className="bg-white border-3 border-black p-5 brutalist-shadow flex flex-col justify-between">
        <div>
          <div className="border-b-2 border-black pb-2 mb-4 flex justify-between items-center">
            <div>
              <h4 className="font-sans font-black text-sm tracking-tight uppercase">
                📥 PACKET REHYDRATOR & VERIFIER
              </h4>
              <p className="text-[10px] font-mono text-gray-500 uppercase mt-0.5">
                Cryptographic integrity validator & packet decoder
              </p>
            </div>
            <Import className="w-5 h-5 text-black" />
          </div>

          <div className="space-y-3">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste raw serialized packet envelope JSON here..."
              rows={4}
              className="w-full bg-slate-50 text-[10px] font-mono p-2 border-2 border-black resize-none focus:outline-none focus:ring-0 leading-normal"
            />

            <div className="flex gap-2">
              <button
                onClick={handleIngest}
                className="flex-1 text-[11px] font-mono font-bold py-2 border-2 border-black bg-[#bfff00] text-black hover:bg-[#aef000] brutalist-shadow-sm brutalist-shadow-press transition-all uppercase flex items-center justify-center gap-1.5"
              >
                <FileCheck className="w-4 h-4 stroke-[2.5]" />
                INGEST PACKET
              </button>

              {activePacket && (
                <button
                  onClick={fillTamperedDemo}
                  className="text-[10px] font-mono font-bold py-2 px-3 border-2 border-black bg-red-100 hover:bg-red-200 text-red-700 brutalist-shadow-sm brutalist-shadow-press transition-all uppercase flex items-center justify-center gap-1"
                  title="Alter payload character to test SHA-256 mismatch"
                >
                  <AlertTriangle className="w-3.5 h-3.5 stroke-[2.5]" />
                  Tamper Demo
                </button>
              )}
            </div>
          </div>

          {/* Verification Results Panel */}
          {verificationResult.status !== 'IDLE' && (
            <div className={`mt-4 p-3 border-2 border-black ${
              verificationResult.status === 'PASS' ? 'bg-[#eaff99]' : 'bg-red-100'
            }`}>
              <div className="flex items-start gap-2">
                {verificationResult.status === 'PASS' ? (
                  <FileCheck className="w-4.5 h-4.5 text-black shrink-0 mt-0.5" />
                ) : (
                  <FileWarning className="w-4.5 h-4.5 text-red-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <h5 className="text-[11px] font-mono font-black uppercase text-black leading-tight">
                    {verificationResult.status === 'PASS' ? '✅ SECURITY SIGNATURE: VERIFIED' : '🚨 CRYPTO EXCEPTION: VERIFICATION FAILED'}
                  </h5>
                  <p className="text-[10px] font-mono text-gray-700 mt-1 leading-normal">
                    {verificationResult.message}
                  </p>
                  {verificationResult.parsedPacket && (
                    <div className="mt-2 text-[9px] font-mono bg-white/60 p-1.5 border border-black/10">
                      <p><strong>TX_ID:</strong> {verificationResult.parsedPacket.id}</p>
                      <p className="truncate"><strong>HASH:</strong> {verificationResult.parsedPacket.signature}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="border-t-2 border-black/10 pt-3 mt-4 text-[9px] font-mono text-gray-500 uppercase leading-snug">
          ⚠️ <strong>INTEGRITY WARNING:</strong> System checksums verify that the sender identity and emergency payload have not been modified during physical carriage.
        </div>
      </div>
    </div>
  );
}
