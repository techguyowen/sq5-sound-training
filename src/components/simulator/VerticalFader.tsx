export interface VerticalFaderProps {
  value: number;
  onChange: (val: number) => void;
  ariaLabel: string;
  accent?: 'default' | 'send' | 'master';
  highlightZeroLine?: boolean;
  heightClass?: string;
}

export function VerticalFader({
  value,
  onChange,
  ariaLabel,
  accent = 'default',
  highlightZeroLine = false,
  heightClass = 'h-36',
}: VerticalFaderProps) {
  const pct = ((value + 60) / 70) * 100;
  const zeroPct = (60 / 70) * 100;
  const readout = value <= -59 ? '-∞ dB' : `${value > 0 ? '+' : ''}${value} dB`;

  const capColor =
    accent === 'master'
      ? 'bg-gradient-to-b from-rose-400 to-rose-600 border-rose-200'
      : accent === 'send'
        ? 'bg-gradient-to-b from-blue-300 to-blue-500 border-blue-100'
        : 'bg-gradient-to-b from-slate-100 to-slate-300 border-white';

  return (
    <div
      className={`relative ${heightClass} w-10 mx-auto flex items-center justify-center select-none rounded-md touch-none has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-cyan-400 has-[:focus-visible]:ring-offset-1 has-[:focus-visible]:ring-offset-[#121722]`}
    >
      <div className="absolute inset-y-2 w-1.5 rounded-full bg-[#05070b] border border-slate-700/80 shadow-inner" />
      <div
        className={`absolute left-0.5 right-0.5 pointer-events-none ${
          highlightZeroLine
            ? 'h-0.5 bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.9)]'
            : 'h-px bg-cyan-400/75'
        }`}
        style={{ bottom: `${zeroPct}%` }}
        title="0 dB Unity"
      />
      <div
        className={`absolute left-1/2 -translate-x-1/2 w-7 h-5 rounded-sm border shadow-[0_3px_8px_rgba(0,0,0,0.65)] pointer-events-none flex items-center justify-center ${capColor}`}
        style={{ bottom: `calc(${pct}% - 10px)` }}
      >
        <div className="w-4 h-0.5 bg-slate-950/85 rounded-full" />
      </div>
      <input
        type="range"
        min={-60}
        max={10}
        step={1}
        value={value}
        aria-label={ariaLabel}
        aria-valuetext={readout}
        onChange={(e) => onChange(Number(e.target.value))}
        className="absolute -rotate-90 opacity-0 cursor-ns-resize z-10 touch-none"
        style={{ width: heightClass === 'h-48' ? '12rem' : '9rem', height: '2.5rem' }}
      />
    </div>
  );
}
