import React from 'react';

export default function PatchCordGraphic({ kind }) {
  if (kind === 'rj45-blue' || kind === 'rj45-yellow' || kind === 'rj45-red') {
    const jacket =
      kind === 'rj45-blue' ? '#0284c7' : kind === 'rj45-yellow' ? '#eab308' : '#dc2626';
    const boot =
      kind === 'rj45-blue' ? '#0369a1' : kind === 'rj45-yellow' ? '#ca8a04' : '#991b1b';

    return (
      <svg viewBox="0 0 120 36" className="w-24 h-7 shrink-0">
        <path d="M 0 18 Q 22 14, 42 18" stroke={jacket} strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M 38 11 L 64 10 L 64 26 L 38 25 Z" fill={boot} rx="2" />
        <rect x="64" y="9" width="34" height="18" rx="2" fill="#e2e8f0" fillOpacity="0.9" stroke="#94a3b8" strokeWidth="1" />
        <path d="M 68 9 L 84 4 L 87 6 L 73 9 Z" fill="#cbd5e1" />
        {[11, 13, 15, 17, 19, 21, 23, 25].map((y, idx) => (
          <rect key={idx} x="90" y={y} width="7" height="1.2" fill="#f59e0b" />
        ))}
      </svg>
    );
  }

  if (kind === 'fiber-lc') {
    return (
      <svg viewBox="0 0 120 36" className="w-24 h-7 shrink-0">
        <path d="M 0 14 Q 20 12, 42 14" stroke="#facc15" strokeWidth="3.5" fill="none" />
        <path d="M 0 22 Q 20 24, 42 22" stroke="#facc15" strokeWidth="3.5" fill="none" />
        <rect x="40" y="9" width="14" height="18" rx="1.5" fill="#1e293b" />
        <rect x="54" y="8" width="32" height="9" rx="1" fill="#16a34a" />
        <rect x="54" y="19" width="32" height="9" rx="1" fill="#16a34a" />
        <rect x="86" y="10.5" width="12" height="4" rx="1" fill="#f8fafc" />
        <rect x="86" y="21.5" width="12" height="4" rx="1" fill="#f8fafc" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 36" className="w-24 h-7 shrink-0">
      <path d="M 0 18 Q 20 16, 40 18" stroke="#334155" strokeWidth="7" fill="none" />
      <path d="M 38 14 L 26 8 L 28 6 L 42 12 Z" fill="#38bdf8" />
      <rect x="40" y="8" width="54" height="20" rx="2" fill="#94a3b8" stroke="#475569" strokeWidth="1.5" />
      <rect x="50" y="12" width="24" height="12" fill="#64748b" />
      <rect x="94" y="11" width="10" height="14" fill="#1e293b" />
      <rect x="96" y="13" width="7" height="10" fill="#fbbf24" />
    </svg>
  );
}