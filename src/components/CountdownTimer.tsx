'use client';

import { useEffect, useState } from 'react';
import { Clock, Radio } from 'lucide-react';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isLive: boolean;
}

function calculateTimeLeft(targetIso: string): TimeLeft {
  const targetMs = Date.parse(targetIso);
  if (Number.isNaN(targetMs)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isLive: true };
  }

  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isLive: true };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, isLive: false };
}

function pad2(val: number): string {
  return String(val).padStart(2, '0');
}

interface CountdownTimerProps {
  targetIso: string;
  variant?: 'vip' | 'standard' | 'detail';
}

export function CountdownTimer({ targetIso, variant = 'standard' }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const sync = () => setTimeLeft(calculateTimeLeft(targetIso));
    sync();
    const timer = window.setInterval(sync, 1000);
    return () => window.clearInterval(timer);
  }, [targetIso]);

  if (timeLeft?.isLive) {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/12 px-3 py-2 text-xs font-bold tracking-wider text-emerald-700 uppercase dark:text-emerald-300 ${
          variant === 'vip' ? 'w-full justify-center' : ''
        }`}
      >
        <Radio className="h-4 w-4 animate-pulse text-emerald-500 dark:text-emerald-400" />
        <span>SUNUCU AÇILDI • AKTİF</span>
      </div>
    );
  }

  const isUrgent = timeLeft !== null && timeLeft.days === 0;
  const cells = [
    { label: 'GÜN', value: timeLeft ? pad2(timeLeft.days) : '--' },
    { label: 'SAAT', value: timeLeft ? pad2(timeLeft.hours) : '--' },
    { label: 'DK', value: timeLeft ? pad2(timeLeft.minutes) : '--' },
    { label: 'SN', value: timeLeft ? pad2(timeLeft.seconds) : '--' },
  ];

  const boxBase =
    variant === 'detail'
      ? 'min-w-[62px] sm:min-w-[72px] rounded-xl px-3 py-2.5'
      : variant === 'vip'
        ? 'flex-1 rounded-lg px-2 py-2'
        : 'min-w-[46px] rounded-lg px-2 py-1.5';

  const numberClass =
    variant === 'detail'
      ? 'text-2xl sm:text-3xl font-bold'
      : variant === 'vip'
        ? 'text-lg font-bold'
        : 'text-sm sm:text-base font-bold';

  const borderTone =
    variant === 'vip' || isUrgent
      ? 'border-[#d4a13a]/35 bg-[#faf6ec] dark:border-[#d4a13a]/35 dark:bg-[#15161b]'
      : 'border-[#dfd9cc] bg-[#f4f1ea] dark:border-[#2f323b] dark:bg-[#17191e]';

  return (
    <div className={variant === 'vip' ? 'w-full' : ''}>
      <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#5c5e68] dark:text-[#9c9ea8]">
        <Clock
          className={`h-3.5 w-3.5 ${
            isUrgent || variant === 'vip'
              ? 'text-[#c88a1e] dark:text-[#f4c861]'
              : 'text-[#e5481d] dark:text-[#ff6b2b]'
          }`}
        />
        <span>{isUrgent ? 'Açılışa Saatler Kaldı' : 'Açılışa Kalan Süre'}</span>
      </div>
      <div className="flex items-center gap-1.5">
        {cells.map((cell) => (
          <div
            key={cell.label}
            className={`flex flex-col items-center justify-center border ${borderTone} ${boxBase}`}
          >
            <span
              className={`font-mono tabular-nums leading-none ${numberClass} ${
                cell.label === 'SN'
                  ? 'text-[#d94814] dark:text-[#f4c861]'
                  : 'text-[#16181d] dark:text-[#faf8f5]'
              }`}
            >
              {cell.value}
            </span>
            <span className="mt-1 text-[9px] font-bold tracking-widest text-[#6b6d78] uppercase dark:text-zinc-500">
              {cell.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
