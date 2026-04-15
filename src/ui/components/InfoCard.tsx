import type { ReactNode } from 'react';

interface InfoCardProps {
  label: string;
  value: ReactNode;
  detail?: string;
}

export const InfoCard = ({ label, value, detail }: InfoCardProps) => (
  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
    <div className="text-[0.65rem] uppercase tracking-[0.35em] text-gold/70">{label}</div>
    <div className="mt-2 text-2xl font-semibold text-white">{value}</div>
    {detail ? <div className="mt-2 text-sm text-emerald-50/70">{detail}</div> : null}
  </div>
);
