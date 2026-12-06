import React from 'react';
import { Check } from 'lucide-react';
import { isItemDone } from '../utils/calendarUtils';

interface StatusTagProps {
  status: string;
  compact?: boolean;
}

function getStatusClasses(status: string): string {
  const normalized = status.trim().toLowerCase();

  if (isItemDone({ status })) {
    return 'bg-[#EEF4E8] text-[#2F441E] border-[#C7D5B5]';
  }
  if (/(ready|approved|final)/.test(normalized)) {
    return 'bg-[#FBF0F1] text-[#6E2C31] border-[#EEC7C9]';
  }
  if (/(scheduled|queued|booked)/.test(normalized)) {
    return 'bg-[#EDF5FB] text-[#1D4866] border-[#B5D6EE]';
  }
  if (/(scripted|draft|written|outlined)/.test(normalized)) {
    return 'bg-[#F3EFF8] text-[#463459] border-[#D3C6DF]';
  }
  if (/(progress|filming|editing|design|wip|review)/.test(normalized)) {
    return 'bg-[#FCF8E3] text-[#5C4C0E] border-[#E8D98A]';
  }

  return 'bg-[#F4F2EE] text-[#4C4954] border-[#DDD9D2]';
}

export const StatusTag: React.FC<StatusTagProps> = ({ status, compact = false }) => {
  const done = isItemDone({ status });
  const label = status.trim() || 'Planned';

  return (
    <span
      className={`inline-flex items-center gap-1 border rounded font-medium whitespace-nowrap shrink-0 ${getStatusClasses(
        label
      )} ${compact ? 'px-1.5 py-0.5 text-[11px] leading-tight' : 'px-2 py-0.5 text-xs leading-snug'}`}
    >
      {done && <Check className="w-3 h-3 shrink-0" aria-hidden="true" />}
      <span>{label}</span>
    </span>
  );
};
