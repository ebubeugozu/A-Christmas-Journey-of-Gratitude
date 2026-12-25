/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChristmasAudioController } from './audio/christmasAudio';
import { FallbackJourney } from './components/FallbackJourney';
import { StoryOverlay } from './components/StoryOverlay';
import {
  GIFT_CONTENT,
  JOURNEY_STOPS,
  getActiveScene,
  getActiveStopIndex,
  type ActiveSceneId,
} from './config/giftContent';
import { JourneyScene, canCreateWebGLContext } from './scene/JourneyScene';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const scrollTrackRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<JourneyScene | null>(null);
  const audioRef = useRef<ChristmasAudioController | null>(null);
  const scrollTweenRef = useRef<gsap.core.Tween | null>(null);

  const [useFallback, setUseFallback] = useState<boolean>(() => !canCreateWebGLContext());
  const [sceneReady, setSceneReady] = useState(false);
  const [portraitError, setPortraitError] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeScene, setActiveScene] = useState<ActiveSceneId>('gate');
  const [stopIndex, setStopIndex] = useState(0);
  const [giftOpened, setGiftOpened] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(false);

  // Initialize user-initiated Christmas audio controller once
  useEffect(() => {
    const controller = new ChristmasAudioController(
      GIFT_CONTENT.audio.src,
      GIFT_CONTENT.audio.volume,
    );
    audioRef.current = controller;
    return () => {
      controller.dispose();
      audioRef.current = null;
    };
  }, []);

  // Initialize continuous Three.js world in an isolated DOM container
  useEffect(() => {
    if (useFallback) return;
    const mount = canvasMountRef.current;
    if (!mount) return;

    let engine: JourneyScene | null = null;
    try {
      engine = new JourneyScene(mount, {
        onReady: () => setSceneReady(true),
        onContextLost: () => setUseFallback(true),
        onPortraitError: () => setPortraitError(true),
      });
      sceneRef.current = engine;
    } catch {
      setUseFallback(true);
      return;
    }

    // Mark ready promptly even before remote texture decode completes
    const readyTimer = window.setTimeout(() => setSceneReady(true), 450);

    return () => {
      window.clearTimeout(readyTimer);
      engine?.dispose();
      sceneRef.current = null;
    };
  }, [useFallback]);

  // Bind GSAP ScrollTrigger directly to the full continuous scroll track
  useEffect(() => {
    if (useFallback) return;
    const track = scrollTrackRef.current;
    if (!track) return;

    let lastScene: ActiveSceneId = 'gate';
    let lastStop = 0;

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        sceneRef.current?.setProgress(p);
        setProgress(p);

        const nextScene = getActiveScene(p);
        if (nextScene !== lastScene) {
          lastScene = nextScene;
          setActiveScene(nextScene);
        }
        const nextStop = getActiveStopIndex(p);
        if (nextStop !== lastStop) {
          lastStop = nextStop;
          setStopIndex(nextStop);
        }
      },
    });

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('resize', refresh);

    return () => {
      window.removeEventListener('resize', refresh);
      scrollTweenRef.current?.kill();
      trigger.kill();
    };
  }, [useFallback]);

  // Smoothly scroll to a specific chapter stop (used by "Tap to continue", "Back", and "Replay")
  const scrollToStop = useCallback(
    (index: number) => {
      const clampedIdx = Math.max(0, Math.min(JOURNEY_STOPS.length - 1, index));
      const target = JOURNEY_STOPS[clampedIdx];

      if (useFallback) {
        setStopIndex(clampedIdx);
        setProgress(target.progress);
        setActiveScene(target.id as ActiveSceneId);
        return;
      }

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const targetY = target.progress * maxScroll;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      scrollTweenRef.current?.kill();

      if (reduced) {
        window.scrollTo({ top: targetY, behavior: 'auto' });
        return;
      }

      const state = { y: window.scrollY };
      scrollTweenRef.current = gsap.to(state, {
        y: targetY,
        duration: 1.9,
        ease: 'power2.inOut',
        onUpdate: () => {
          window.scrollTo({ top: state.y, behavior: 'auto' });
        },
      });
    },
    [useFallback],
  );

  // Cancel any programmatic scroll tween immediately if the user manually touches or wheels
  useEffect(() => {
    const cancelTween = () => {
      if (scrollTweenRef.current) {
        scrollTweenRef.current.kill();
        scrollTweenRef.current = null;
      }
    };
    window.addEventListener('wheel', cancelTween, { passive: true });
    window.addEventListener('touchstart', cancelTween, { passive: true });
    return () => {
      window.removeEventListener('wheel', cancelTween);
      window.removeEventListener('touchstart', cancelTween);
    };
  }, []);

  const handleToggleMusic = useCallback(async () => {
    if (!audioRef.current) return;
    const playing = await audioRef.current.toggle();
    setMusicEnabled(playing);
  }, []);

  const handleNext = useCallback(() => {
    scrollToStop(stopIndex + 1);
  }, [scrollToStop, stopIndex]);

  const handlePrev = useCallback(() => {
    scrollToStop(stopIndex - 1);
  }, [scrollToStop, stopIndex]);

  const handleOpenGift = useCallback(() => {
    setGiftOpened(true);
    sceneRef.current?.setGiftOpen(true);
    audioRef.current?.playGiftChime();
  }, []);

  const handleReplay = useCallback(() => {
    setGiftOpened(false);
    sceneRef.current?.setGiftOpen(false);
    scrollToStop(0);
  }, [scrollToStop]);

  if (useFallback) {
    return (
      <FallbackJourney
        activeScene={activeScene}
        stopIndex={stopIndex}
        giftOpened={giftOpened}
        musicEnabled={musicEnabled}
        onToggleMusic={handleToggleMusic}
        onNext={handleNext}
        onPrev={handlePrev}
        onOpenGift={handleOpenGift}
        onReplay={handleReplay}
      />
    );
  }

  return (
    <div className="relative w-full bg-[#071711]">
      {/* Fixed full-viewport 3D WebGL canvas in an isolated container */}
      <div
        ref={canvasMountRef}
        className="fixed inset-0 z-0 h-full w-full"
        aria-hidden="true"
      />

      {/* Graceful warm dark curtain while initial 3D frame initializes */}
      {!sceneReady && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#071711] transition-opacity duration-700"
          aria-live="polite"
        >
          <p className="font-display text-2xl text-[#e4c778]">
            {GIFT_CONTENT.title}
          </p>
        </div>
      )}

      {/* Semantic DOM story overlay */}
      <StoryOverlay
        activeScene={activeScene}
        stopIndex={stopIndex}
        progress={progress}
        giftOpened={giftOpened}
        musicEnabled={musicEnabled}
        portraitError={portraitError}
        onToggleMusic={handleToggleMusic}
        onNext={handleNext}
        onPrev={handlePrev}
        onOpenGift={handleOpenGift}
        onReplay={handleReplay}
      />

      {/* Tall smooth scroll track driving GSAP ScrollTrigger camera choreography */}
      <div
        ref={scrollTrackRef}
        className="relative z-0 h-[820vh] w-full"
        aria-hidden="true"
      />
    </div>
  );
}
