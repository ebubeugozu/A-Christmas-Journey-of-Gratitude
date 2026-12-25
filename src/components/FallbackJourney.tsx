import { useMemo } from 'react';
import { ChevronDown, ChevronUp, Gift, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import {
  GIFT_CONTENT,
  JOURNEY_STOPS,
  type ActiveSceneId,
} from '../config/giftContent';

interface FallbackJourneyProps {
  activeScene: ActiveSceneId;
  stopIndex: number;
  giftOpened: boolean;
  musicEnabled: boolean;
  onToggleMusic: () => void;
  onNext: () => void;
  onPrev: () => void;
  onOpenGift: () => void;
  onReplay: () => void;
}

export function FallbackJourney({
  activeScene,
  stopIndex,
  giftOpened,
  musicEnabled,
  onToggleMusic,
  onNext,
  onPrev,
  onOpenGift,
  onReplay,
}: FallbackJourneyProps) {
  const isDawn = activeScene === 'wishes' || activeScene === 'gift';
  const progressPct = (stopIndex / (JOURNEY_STOPS.length - 1)) * 100;

  const snowflakes = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: `${(i * 19 + 7) % 100}%`,
        size: 3 + (i % 4),
        duration: `${10 + (i % 7) * 2.2}s`,
        delay: `${-(i * 1.1)}s`,
        drift: `${(i % 2 === 0 ? 1 : -1) * (14 + (i % 5) * 8)}px`,
      })),
    [],
  );

  const pathIndex = activeScene.startsWith('path-')
    ? Number(activeScene.split('-')[1]) - 1
    : -1;
  const activeGratitude = pathIndex >= 0 ? GIFT_CONTENT.scene2Path[pathIndex] : null;

  return (
    <div
      className="fixed inset-0 flex flex-col justify-between overflow-y-auto transition-colors duration-1000"
      style={{
        background: isDawn
          ? 'linear-gradient(180deg, #1d261a 0%, #3d301e 55%, #162118 100%)'
          : 'linear-gradient(180deg, #06140f 0%, #0d2a1e 52%, #071711 100%)',
      }}
    >
      {/* Gentle CSS snowfall */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        {snowflakes.map((f) => (
          <span
            key={f.id}
            className="fallback-snowflake absolute top-0 rounded-full bg-[#f7f0df]/75"
            style={{
              left: f.left,
              width: `${f.size}px`,
              height: `${f.size}px`,
              ['--duration' as string]: f.duration,
              ['--delay' as string]: f.delay,
              ['--drift' as string]: f.drift,
            }}
          />
        ))}
      </div>

      {/* Evergreen horizon silhouette */}
      <svg
        viewBox="0 0 1200 220"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-44 w-full opacity-45"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 220 L0 140 L45 75 L90 145 L140 60 L195 148 L250 85 L310 155 L370 95 L430 158 L500 110 L560 165 L630 118 L700 155 L765 82 L825 148 L885 70 L950 142 L1015 62 L1080 145 L1140 78 L1200 148 L1200 220 Z"
          fill="#06130e"
        />
      </svg>

      {/* Top hairline progress & persistent audio button */}
      <div className="relative z-20 flex items-center justify-between px-5 pt-4">
        <div className="flex items-center gap-3">
          <div className="h-[2px] w-24 overflow-hidden bg-[#f7f0df]/20">
            <div
              className="h-full bg-[#e4c778] transition-transform duration-500 origin-left"
              style={{ transform: `scaleX(${Math.max(0.06, progressPct / 100)})` }}
            />
          </div>
          <span className="text-xs tracking-wide text-[#f7f0df]/75 tabular-nums">
            {stopIndex + 1} / {JOURNEY_STOPS.length}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleMusic}
          aria-label={musicEnabled ? 'Mute Christmas music' : 'Enable Christmas music'}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#c9a24b]/45 bg-[rgba(7,23,17,0.76)] px-4 text-sm text-[#f7f0df] transition-colors hover:border-[#e4c778] whitespace-nowrap shrink-0 cursor-pointer"
        >
          {musicEnabled ? <Volume2 className="h-4 w-4 text-[#e4c778]" /> : <VolumeX className="h-4 w-4 text-[#c9a24b]" />}
          <span>{musicEnabled ? 'Music on' : 'Enable music'}</span>
        </button>
      </div>

      {/* Main focal chapter */}
      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-6 py-8 text-center">
        {activeScene === 'gate' && (
          <div className="flex flex-col items-center">
            <svg
              viewBox="0 0 220 180"
              className="mb-6 h-40 w-48 text-[#c9a24b]"
              fill="none"
              aria-hidden="true"
            >
              <path d="M22 170 V68 Q110 8 198 68 V170" stroke="currentColor" strokeWidth="4" />
              <line x1="110" y1="36" x2="110" y2="170" stroke="currentColor" strokeWidth="2.5" />
              <circle cx="110" cy="24" r="7" fill="#ffbd68" />
              <rect x="44" y="78" width="10" height="92" stroke="currentColor" strokeWidth="1.5" />
              <rect x="74" y="58" width="10" height="112" stroke="currentColor" strokeWidth="1.5" />
              <rect x="136" y="58" width="10" height="112" stroke="currentColor" strokeWidth="1.5" />
              <rect x="166" y="78" width="10" height="92" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="22" cy="64" r="9" fill="#ffbd68" opacity="0.85" />
              <circle cx="198" cy="64" r="9" fill="#ffbd68" opacity="0.85" />
            </svg>
            <h1 className="font-display text-4xl font-semibold text-[#f3e1ab] sm:text-5xl">
              {GIFT_CONTENT.scene1Gate.greeting}
            </h1>
            <div className="mt-5 space-y-3 text-lg leading-relaxed text-[#f7f0df] sm:text-xl">
              {GIFT_CONTENT.scene1Gate.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </div>
        )}

        {activeGratitude && (
          <div className="w-full max-w-xl border border-[#c9a24b]/50 bg-[rgba(10,30,22,0.82)] px-7 py-10 shadow-2xl">
            <p className="font-display text-3xl text-[#e4c778]">{activeGratitude.label}</p>
            <div className="mx-auto my-4 h-[1px] w-16 bg-[#c9a24b]/60" />
            <p className="text-xl leading-relaxed text-[#f7f0df] sm:text-2xl">
              {activeGratitude.body}
            </p>
            {activeGratitude.scriptAccent && (
              <p className="font-script mt-6 text-2xl text-[#e4c778]">
                {activeGratitude.scriptAccent}
              </p>
            )}
          </div>
        )}

        {activeScene === 'portrait' && (
          <div className="flex flex-col items-center">
            <div className="mb-6 border-[6px] border-[#c9a24b] bg-[#0a1d15] p-1 shadow-[0_0_40px_rgba(255,189,104,0.22)]">
              <div
                className="relative w-48 overflow-hidden sm:w-56"
                style={{ aspectRatio: String(GIFT_CONTENT.portrait.aspectRatio) }}
              >
                <img
                  src={GIFT_CONTENT.portrait.src}
                  alt={GIFT_CONTENT.portrait.alt}
                  className="h-full w-full object-cover object-top"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
            <h2 className="font-display text-3xl font-semibold text-[#e4c778] sm:text-4xl">
              {GIFT_CONTENT.scene3Portrait.heading}
            </h2>
            <div className="mt-4 space-y-3 text-lg leading-relaxed text-[#f7f0df] sm:text-xl">
              {GIFT_CONTENT.scene3Portrait.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </div>
        )}

        {activeScene === 'wishes' && (
          <div className="max-w-xl">
            <div className="star-twinkle mx-auto mb-5 h-3 w-3 rotate-45 bg-[#ffcf78]" />
            <h2 className="font-display text-4xl font-semibold text-[#f3e1ab] sm:text-5xl">
              {GIFT_CONTENT.scene4Wishes.heading}
            </h2>
            <div className="mt-6 space-y-4 text-xl leading-relaxed text-[#f7f0df] sm:text-2xl">
              {GIFT_CONTENT.scene4Wishes.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </div>
        )}

        {activeScene === 'gift' && (
          <div className="flex flex-col items-center">
            {!giftOpened ? (
              <>
                <div className="animate-gift-glow mb-8 flex h-28 w-28 items-center justify-center rounded-sm border-2 border-[#e4c778] bg-[#7a1e24]">
                  <Gift className="h-12 w-12 text-[#f3e1ab]" />
                </div>
                <button
                  type="button"
                  onClick={onOpenGift}
                  className="min-h-[56px] rounded-full border border-[#e4c778] bg-[#c9a24b] px-9 py-4 text-lg font-medium text-[#071711] shadow-[0_0_32px_rgba(255,189,104,0.35)] transition-transform active:scale-[0.98] cursor-pointer whitespace-nowrap"
                >
                  {GIFT_CONTENT.scene5Gift.openButtonLabel}
                </button>
              </>
            ) : (
              <div className="max-w-xl border border-[#c9a24b]/55 bg-[rgba(10,30,22,0.88)] px-8 py-10 shadow-[0_0_55px_rgba(255,189,104,0.25)]">
                <h2 className="font-display text-4xl font-semibold text-[#f3e1ab] sm:text-5xl">
                  {GIFT_CONTENT.scene5Gift.revealHeading}
                </h2>
                <div className="mx-auto my-5 h-[1px] w-20 bg-[#c9a24b]/70" />
                <div className="space-y-2 text-xl leading-relaxed text-[#f7f0df] sm:text-2xl">
                  {GIFT_CONTENT.scene5Gift.revealLines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
                <p className="mt-7 text-base text-[#f7f0df]/80">
                  {GIFT_CONTENT.scene5Gift.signOff}
                </p>
                <p className="font-script mt-1 text-5xl text-[#e4c778]">
                  {GIFT_CONTENT.scene5Gift.signature}
                </p>
                <button
                  type="button"
                  onClick={onReplay}
                  className="mt-8 inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#c9a24b]/60 px-6 py-2.5 text-base text-[#f7f0df] transition-colors hover:border-[#e4c778] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4 text-[#e4c778]" />
                  <span>{GIFT_CONTENT.scene5Gift.replayLabel}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Bottom thumb-friendly controls */}
      <footer className="relative z-20 flex items-center justify-center gap-4 px-5 pb-6 pt-2">
        {stopIndex > 0 && (
          <button
            type="button"
            onClick={onPrev}
            className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full border border-[#c9a24b]/35 bg-[rgba(7,23,17,0.72)] px-5 text-base text-[#f7f0df]/90 transition-colors hover:border-[#e4c778] cursor-pointer whitespace-nowrap"
          >
            <ChevronUp className="h-4 w-4" />
            <span>Back</span>
          </button>
        )}
        {stopIndex < JOURNEY_STOPS.length - 1 && (
          <button
            type="button"
            onClick={onNext}
            className="inline-flex min-h-[52px] items-center gap-2 rounded-full border border-[#e4c778]/75 bg-[rgba(201,162,75,0.2)] px-8 text-base font-medium text-[#f7f0df] transition-colors hover:bg-[rgba(201,162,75,0.34)] cursor-pointer whitespace-nowrap"
          >
            <span>{GIFT_CONTENT.scene1Gate.buttonLabel}</span>
            <ChevronDown className="h-4 w-4 text-[#e4c778]" />
          </button>
        )}
      </footer>
    </div>
  );
}
