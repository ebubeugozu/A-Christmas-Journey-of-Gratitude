import { ChevronDown, ChevronUp, Gift, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import {
  GIFT_CONTENT,
  JOURNEY_STOPS,
  type ActiveSceneId,
} from '../config/giftContent';

interface StoryOverlayProps {
  activeScene: ActiveSceneId;
  stopIndex: number;
  progress: number;
  giftOpened: boolean;
  musicEnabled: boolean;
  portraitError: boolean;
  onToggleMusic: () => void;
  onNext: () => void;
  onPrev: () => void;
  onOpenGift: () => void;
  onReplay: () => void;
}

export function StoryOverlay({
  activeScene,
  stopIndex,
  progress,
  giftOpened,
  musicEnabled,
  portraitError,
  onToggleMusic,
  onNext,
  onPrev,
  onOpenGift,
  onReplay,
}: StoryOverlayProps) {
  const pathIndex = activeScene.startsWith('path-')
    ? Number(activeScene.split('-')[1]) - 1
    : -1;
  const activeGratitude = pathIndex >= 0 ? GIFT_CONTENT.scene2Path[pathIndex] : null;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between">
      {/* Subtle top edge: hairline antique-gold journey progress + persistent music toggle */}
      <header className="flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-7">
        <div className="flex items-center gap-3">
          <div
            className="h-[2px] w-20 overflow-hidden bg-[#f7f0df]/22 sm:w-28"
            role="progressbar"
            aria-valuenow={Math.round(progress * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Journey progress"
          >
            <div
              className="h-full origin-left bg-[#e4c778] transition-transform duration-150"
              style={{ transform: `scaleX(${Math.max(0.04, progress)})` }}
            />
          </div>
          <span className="text-xs tracking-wide text-[#f7f0df]/80 tabular-nums drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
            {stopIndex + 1} / {JOURNEY_STOPS.length}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleMusic}
          aria-label={musicEnabled ? 'Mute Christmas music' : 'Enable Christmas music'}
          className="pointer-events-auto inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full border border-[#c9a24b]/45 bg-[rgba(7,23,17,0.78)] px-4 text-sm text-[#f7f0df] transition-colors hover:border-[#e4c778] active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0"
        >
          {musicEnabled ? (
            <Volume2 className="h-4 w-4 text-[#e4c778]" />
          ) : (
            <VolumeX className="h-4 w-4 text-[#c9a24b]" />
          )}
          <span className="hidden sm:inline">
            {musicEnabled ? 'Music on' : 'Enable music'}
          </span>
        </button>
      </header>

      {/* Bottom atmospheric scrim + semantic readable chapter message */}
      <div className="relative flex flex-col items-center px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-8 sm:pb-8">
        {/* Scene 1: The Christmas Gate */}
        {activeScene === 'gate' && (
          <div className="pointer-events-auto flex w-full max-w-xl flex-col items-center rounded-sm border border-[#c9a24b]/35 bg-[rgba(6,19,14,0.80)] px-6 py-6 text-center shadow-[0_16px_48px_rgba(0,0,0,0.45)] sm:px-9 sm:py-7">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-[#f3e1ab] sm:text-5xl">
              {GIFT_CONTENT.scene1Gate.greeting}
            </h1>
            <div className="mt-3 space-y-2 text-[17px] leading-relaxed text-[#f7f0df] sm:text-xl">
              {GIFT_CONTENT.scene1Gate.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              {!musicEnabled && (
                <button
                  type="button"
                  onClick={onToggleMusic}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#c9a24b]/55 bg-[rgba(12,38,28,0.85)] px-5 text-base text-[#f7f0df] transition-colors hover:border-[#e4c778] cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="h-4 w-4 text-[#e4c778]" />
                  <span>Enable music</span>
                </button>
              )}
              <button
                type="button"
                onClick={onNext}
                className="inline-flex min-h-[52px] items-center gap-2 rounded-full border border-[#e4c778] bg-[#c9a24b] px-7 text-base font-medium text-[#071711] shadow-[0_0_24px_rgba(255,189,104,0.28)] transition-transform hover:bg-[#d8b460] active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                <span>{GIFT_CONTENT.scene1Gate.buttonLabel}</span>
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>

            <div className="animate-cue-float mt-4 flex items-center gap-1.5 text-sm text-[#e4c778]/95">
              <ChevronUp className="h-4 w-4" />
              <span>{GIFT_CONTENT.scene1Gate.instruction}</span>
            </div>
          </div>
        )}

        {/* Scene 2: The Path of Gratitude (4 heartfelt frames) */}
        {activeGratitude && (
          <div className="pointer-events-auto w-full max-w-xl rounded-sm border border-[#c9a24b]/40 bg-[rgba(7,22,16,0.82)] px-6 py-5 text-center shadow-[0_14px_44px_rgba(0,0,0,0.48)] sm:px-9 sm:py-7">
            <p className="font-display text-2xl font-semibold text-[#e4c778]">
              {activeGratitude.label}
            </p>
            <div className="mx-auto my-2.5 h-[1px] w-12 bg-[#c9a24b]/55" />
            <p className="text-[18px] leading-relaxed text-[#f7f0df] sm:text-[22px]">
              {activeGratitude.body}
            </p>
            {activeGratitude.scriptAccent && (
              <p className="font-script mt-3 text-2xl text-[#e4c778] sm:text-[26px]">
                {activeGratitude.scriptAccent}
              </p>
            )}
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={onPrev}
                className="inline-flex min-h-[46px] items-center gap-1 rounded-full border border-[#c9a24b]/35 px-4 text-sm text-[#f7f0df]/85 transition-colors hover:border-[#e4c778] cursor-pointer whitespace-nowrap"
              >
                <ChevronUp className="h-4 w-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={onNext}
                className="inline-flex min-h-[50px] items-center gap-2 rounded-full border border-[#e4c778]/80 bg-[rgba(201,162,75,0.22)] px-7 text-base font-medium text-[#f7f0df] transition-colors hover:bg-[rgba(201,162,75,0.34)] active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                <span>Tap to continue</span>
                <ChevronDown className="h-4 w-4 text-[#e4c778]" />
              </button>
            </div>
          </div>
        )}

        {/* Scene 3: A Moment for You — keeps upper viewport open for Uncle's 3D golden portrait frame */}
        {activeScene === 'portrait' && (
          <div className="pointer-events-auto w-full max-w-xl rounded-sm border border-[#c9a24b]/42 bg-[rgba(7,22,16,0.84)] px-6 py-5 text-center shadow-[0_14px_44px_rgba(0,0,0,0.52)] sm:px-8 sm:py-6">
            {portraitError && (
              <div className="mx-auto mb-3 w-24 overflow-hidden border-2 border-[#c9a24b]">
                <img
                  src={GIFT_CONTENT.portrait.src}
                  alt={GIFT_CONTENT.portrait.alt}
                  className="h-auto w-full object-cover object-top"
                  referrerPolicy="no-referrer"
                />
              </div>
            )}
            <h2 className="font-display text-2xl font-semibold text-[#e4c778] sm:text-3xl">
              {GIFT_CONTENT.scene3Portrait.heading}
            </h2>
            <div className="mt-2.5 space-y-2 text-[17px] leading-relaxed text-[#f7f0df] sm:text-[19px]">
              {GIFT_CONTENT.scene3Portrait.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={onPrev}
                className="inline-flex min-h-[46px] items-center gap-1 rounded-full border border-[#c9a24b]/35 px-4 text-sm text-[#f7f0df]/85 transition-colors hover:border-[#e4c778] cursor-pointer whitespace-nowrap"
              >
                <ChevronUp className="h-4 w-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={onNext}
                className="inline-flex min-h-[50px] items-center gap-2 rounded-full border border-[#e4c778]/80 bg-[rgba(201,162,75,0.22)] px-7 text-base font-medium text-[#f7f0df] transition-colors hover:bg-[rgba(201,162,75,0.34)] active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                <span>Tap to continue</span>
                <ChevronDown className="h-4 w-4 text-[#e4c778]" />
              </button>
            </div>
          </div>
        )}

        {/* Scene 4: Wishes for You and Your Family */}
        {activeScene === 'wishes' && (
          <div className="pointer-events-auto w-full max-w-xl rounded-sm border border-[#e4c778]/45 bg-[rgba(26,27,18,0.82)] px-6 py-6 text-center shadow-[0_14px_44px_rgba(0,0,0,0.45)] sm:px-9 sm:py-7">
            <h2 className="font-display text-3xl font-semibold text-[#f3e1ab] sm:text-4xl">
              {GIFT_CONTENT.scene4Wishes.heading}
            </h2>
            <div className="mx-auto my-3 h-[1px] w-16 bg-[#e4c778]/60" />
            <div className="space-y-3 text-[18px] leading-relaxed text-[#f7f0df] sm:text-[21px]">
              {GIFT_CONTENT.scene4Wishes.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={onPrev}
                className="inline-flex min-h-[46px] items-center gap-1 rounded-full border border-[#c9a24b]/40 px-4 text-sm text-[#f7f0df]/90 transition-colors hover:border-[#e4c778] cursor-pointer whitespace-nowrap"
              >
                <ChevronUp className="h-4 w-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={onNext}
                className="inline-flex min-h-[50px] items-center gap-2 rounded-full border border-[#e4c778] bg-[#c9a24b] px-7 text-base font-medium text-[#071711] transition-transform hover:bg-[#d8b460] active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                <span>See your gift</span>
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Scene 5: The Final Christmas Gift */}
        {activeScene === 'gift' && !giftOpened && (
          <div className="pointer-events-auto flex flex-col items-center gap-4 pb-2">
            <button
              type="button"
              onClick={onOpenGift}
              className="animate-gift-glow inline-flex min-h-[60px] items-center gap-3 rounded-full border border-[#f3e1ab] bg-[#c9a24b] px-9 py-4 text-lg font-medium text-[#071711] transition-transform hover:bg-[#d8b460] active:scale-[0.97] cursor-pointer whitespace-nowrap sm:text-xl"
            >
              <Gift className="h-5 w-5" />
              <span>{GIFT_CONTENT.scene5Gift.openButtonLabel}</span>
            </button>
            <button
              type="button"
              onClick={onPrev}
              className="inline-flex min-h-[44px] items-center gap-1 text-sm text-[#f7f0df]/80 transition-colors hover:text-[#e4c778] cursor-pointer"
            >
              <ChevronUp className="h-4 w-4" />
              <span>Back</span>
            </button>
          </div>
        )}

        {activeScene === 'gift' && giftOpened && (
          <div className="pointer-events-auto w-full max-w-lg rounded-sm border border-[#e4c778]/55 bg-[rgba(10,28,20,0.86)] px-7 py-7 text-center shadow-[0_0_52px_rgba(255,189,104,0.28)] sm:px-10 sm:py-8">
            <h2 className="font-display text-3xl font-semibold text-[#f3e1ab] sm:text-5xl">
              {GIFT_CONTENT.scene5Gift.revealHeading}
            </h2>
            <div className="mx-auto my-4 h-[1px] w-16 bg-[#e4c778]/65" />
            <div className="space-y-1.5 text-[19px] leading-relaxed text-[#f7f0df] sm:text-[22px]">
              {GIFT_CONTENT.scene5Gift.revealLines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
            <p className="mt-5 text-base text-[#f7f0df]/80">
              {GIFT_CONTENT.scene5Gift.signOff}
            </p>
            <p className="font-script mt-0.5 text-5xl text-[#e4c778]">
              {GIFT_CONTENT.scene5Gift.signature}
            </p>
            <button
              type="button"
              onClick={onReplay}
              className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#c9a24b]/65 bg-[rgba(7,23,17,0.75)] px-6 py-2.5 text-base text-[#f7f0df] transition-colors hover:border-[#e4c778] active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4 text-[#e4c778]" />
              <span>{GIFT_CONTENT.scene5Gift.replayLabel}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
