import { useEffect, useState, useSyncExternalStore } from 'react';
import { Headphones, Play, Square, Volume2 } from 'lucide-react';
import type { LessonAudioDemoId } from '../../types/domain';
import {
  AUDIO_DEMO_SPECS,
  audioDemoPlayer,
  type AudioDemoVariant,
} from '../../utils/audioDemos';

export function InlineAudioClip({ demoId }: { demoId: LessonAudioDemoId }) {
  const playerState = useSyncExternalStore(
    audioDemoPlayer.subscribe,
    audioDemoPlayer.getState,
    audioDemoPlayer.getState,
  );
  const [queuedVariant, setQueuedVariant] = useState<AudioDemoVariant>('problem');

  const spec = AUDIO_DEMO_SPECS.find((item) => item.id === demoId);
  const isActive = playerState.isPlaying && playerState.activeDemoId === demoId;
  const activeVariant: AudioDemoVariant = isActive ? playerState.variant : queuedVariant;

  useEffect(() => {
    return () => {
      const current = audioDemoPlayer.getState();
      if (current.isPlaying && current.activeDemoId === demoId) {
        audioDemoPlayer.stop();
      }
    };
  }, [demoId]);

  if (!spec) {
    return null;
  }

  const handleTogglePlay = () => {
    if (isActive) {
      audioDemoPlayer.stop();
      return;
    }
    audioDemoPlayer.start(demoId, activeVariant, playerState.volume);
  };

  const handleSelectVariant = (variant: AudioDemoVariant) => {
    setQueuedVariant(variant);
    if (isActive) {
      audioDemoPlayer.setVariant(variant);
    } else {
      audioDemoPlayer.start(demoId, variant, playerState.volume);
    }
  };

  return (
    <div className="panel-card rounded-xl p-3.5 sm:p-4 space-y-3 no-print">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge-cyan inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold uppercase tracking-wide">
              <Headphones className="w-3.5 h-3.5" aria-hidden="true" />
              Listen · A/B Demo
            </span>
            {isActive && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                  activeVariant === 'problem' ? 'badge-rose' : 'badge-emerald'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
                {activeVariant === 'problem' ? 'Playing A' : 'Playing B'}
              </span>
            )}
          </div>
          <h5 className="text-sm font-bold text-[var(--text-primary)] leading-snug">{spec.title}</h5>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{spec.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={handleTogglePlay}
          aria-pressed={isActive}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold border shrink-0 transition-colors ${
            isActive
              ? 'bg-red-700 border-red-700 text-white hover:bg-red-600'
              : 'bg-emerald-700 border-emerald-700 text-white hover:bg-emerald-600'
          }`}
        >
          {isActive ? (
            <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
          ) : (
            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
          )}
          <span>{isActive ? 'Stop' : 'Play'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="group" aria-label={`${spec.title} A/B comparison`}>
        <button
          type="button"
          onClick={() => handleSelectVariant('problem')}
          aria-pressed={activeVariant === 'problem'}
          className={`px-3 py-2 rounded-lg text-xs font-semibold text-left border transition-colors ${
            activeVariant === 'problem'
              ? 'badge-rose font-bold shadow-xs'
              : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <span className="font-mono font-bold mr-1.5">A:</span>
          {spec.problemLabel}
        </button>

        <button
          type="button"
          onClick={() => handleSelectVariant('fixed')}
          aria-pressed={activeVariant === 'fixed'}
          className={`px-3 py-2 rounded-lg text-xs font-semibold text-left border transition-colors ${
            activeVariant === 'fixed'
              ? 'badge-emerald font-bold shadow-xs'
              : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <span className="font-mono font-bold mr-1.5">B:</span>
          {spec.fixedLabel}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        <div className="console-elevated rounded-lg p-2.5 space-y-0.5">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
            What to listen for
          </div>
          <p className="text-[var(--text-primary)] leading-relaxed">{spec.listenCue}</p>
        </div>
        <div className="console-elevated rounded-lg p-2.5 space-y-0.5">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
            Sunday takeaway
          </div>
          <p className="text-[var(--text-secondary)] leading-relaxed">{spec.sundayTip}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <p className="text-[11px] text-[var(--text-muted)]">
          Use headphones if you can for bass/polarity cues.
        </p>

        <label className="flex items-center gap-2 text-[11px] text-[var(--text-secondary)]">
          <Volume2 className="w-3.5 h-3.5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={playerState.volume}
            aria-label={`${spec.title} volume`}
            onChange={(e) => audioDemoPlayer.setVolume(Number(e.target.value))}
            className="w-20 sm:w-24 accent-cyan-600"
          />
          <span className="font-mono text-[10px] w-8 text-right text-[var(--text-primary)]">
            {Math.round(playerState.volume * 100)}%
          </span>
        </label>
      </div>
    </div>
  );
}
