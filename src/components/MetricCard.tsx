import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: string | number;
  subtext: string;
  icon: LucideIcon;
  badge?: string;
  badgeColor?: string;
}

export default function MetricCard({
  label,
  value,
  subtext,
  icon: Icon,
  badge,
  badgeColor = 'bg-[#bfff00]'
}: MetricCardProps) {
  // classic bento-style brutalist metric card. looks clean, zero useless noise.
  return (
    <div className="bg-white border-3 border-black p-5 brutalist-shadow relative flex flex-col justify-between overflow-hidden group hover:-translate-y-1 hover:-translate-x-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all duration-200">
      {/* Decorative Top Accent Line */}
      <div className="absolute top-0 left-0 w-full h-1 bg-black group-hover:bg-[#bfff00] transition-colors" />

      <div className="flex justify-between items-start mb-3">
        <div>
          <p className="text-xs font-mono font-bold text-gray-500 uppercase tracking-wider">
            {label}
          </p>
          <h3 className="text-3xl font-black font-sans tracking-tight text-black mt-1">
            {value}
          </h3>
        </div>
        <div className="bg-black text-[#bfff00] p-2 border-2 border-black group-hover:bg-[#bfff00] group-hover:text-black transition-colors">
          <Icon className="w-5 h-5 stroke-[2.5]" />
        </div>
      </div>

      <div className="flex justify-between items-center mt-2 border-t-2 border-black/10 pt-2">
        <span className="text-[11px] font-mono text-gray-600 font-medium">
          {subtext}
        </span>
        {badge && (
          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 border border-black uppercase ${badgeColor}`}>
            {badge}
          </span>
        )}
      </div>
    </div>
  );
}
