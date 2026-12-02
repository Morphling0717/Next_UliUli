"use client";

/* eslint-disable @next/next/no-img-element */

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  MessageCircle,
  Mic,
  Minimize2,
  RotateCcw,
  Smile,
  Sparkles,
} from "lucide-react";
import type { SiteConfig } from "@/app/admin/types";
import { DEFAULT_SITE_CONFIG } from "@/lib/site-config";
import {
  Live2DPetEngine,
  type FacialExpressionKey,
} from "./Live2DPetEngine";
import styles from "./morpho.module.css";

const STORAGE_KEY = "uliuli:morpho-pet:state-v2";
const DESKTOP_SIZE = { w: 204, h: 266 };
const MOBILE_SIZE = { w: 162, h: 212 };

type StoredPetState = {
  minimizedDesktop?: boolean;
  minimizedMobile?: boolean;
  customPos?: { x: number; y: number } | null;
};

function readStoredPetState(): StoredPetState {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as StoredPetState;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveStoredPetState(partial: Partial<StoredPetState>): void {
  if (typeof window === "undefined") return;
  try {
    const prev = readStoredPetState();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...prev, ...partial }));
  } catch {
    /* ignore storage quota errors */
  }
}

function pickRandom(lines: string[], lastLine?: string): string {
  if (!lines.length) return "";
  if (lines.length === 1) return lines[0];
  const filtered = lines.filter((line) => line !== lastLine);
  const pool = filtered.length > 0 ? filtered : lines;
  return pool[Math.floor(Math.random() * pool.length)];
}

function getDefaultPos(
  vw: number,
  vh: number,
  isMobile: boolean,
  onHero: boolean,
): { x: number; y: number } {
  const size = isMobile ? MOBILE_SIZE : DESKTOP_SIZE;
  // On wide desktop Hero, stand gracefully atop the right telemetry card so Hero headline stays 100% unobstructed
  if (!isMobile && onHero && vw >= 1200 && vh >= 760) {
    return {
      x: Math.max(16, vw - size.w - 64),
      y: Math.max(116, vh - size.h - 332),
    };
  }
  const marginX = isMobile ? 10 : 16;
  const marginBottom = isMobile ? 52 : 16;
  return {
    x: marginX,
    y: Math.max(12, vh - size.h - marginBottom),
  };
}

function clampPos(
  x: number,
  y: number,
  vw: number,
  vh: number,
  isMobile: boolean,
): { x: number; y: number } {
  const size = isMobile ? MOBILE_SIZE : DESKTOP_SIZE;
  const pad = 8;
  return {
    x: Math.max(pad, Math.min(vw - size.w - pad, x)),
    y: Math.max(pad, Math.min(vh - size.h - pad, y)),
  };
}

export function MorphoPet({
  config,
  overdrive,
  stageReady,
  assetVersion,
}: {
  config?: SiteConfig;
  overdrive: boolean;
  stageReady: boolean;
  assetVersion?: number;
}) {
  const dPet = DEFAULT_SITE_CONFIG.pet;
  const petCfg = config?.pet;
  const enabled = petCfg?.enabled !== false;

  const copy = useMemo(() => {
    const expr = petCfg?.expressionNames;
    return {
      name: petCfg?.name || dPet.name,
      wakeupLabel: petCfg?.wakeupLabel || dPet.wakeupLabel,
      minimizeTitle: petCfg?.minimizeTitle || dPet.minimizeTitle,
      resetPosTitle: petCfg?.resetPosTitle || dPet.resetPosTitle,
      talkTitle: petCfg?.talkTitle || dPet.talkTitle,
      expressionTitle: petCfg?.expressionTitle || dPet.expressionTitle,
      resetExpressionLabel: petCfg?.resetExpressionLabel || dPet.resetExpressionLabel,
      loadingText: petCfg?.loadingText || dPet.loadingText,
      expressionNames: {
        key1: expr?.key1 || dPet.expressionNames.key1,
        key2: expr?.key2 || dPet.expressionNames.key2,
        key3: expr?.key3 || dPet.expressionNames.key3,
        key4: expr?.key4 || dPet.expressionNames.key4,
        key5: expr?.key5 || dPet.expressionNames.key5,
      },
      greetings: petCfg?.greetings?.length ? petCfg.greetings : dPet.greetings,
      headPatLines: petCfg?.headPatLines?.length ? petCfg.headPatLines : dPet.headPatLines,
      pokeLines: petCfg?.pokeLines?.length ? petCfg.pokeLines : dPet.pokeLines,
      dragLines: petCfg?.dragLines?.length ? petCfg.dragLines : dPet.dragLines,
      micLines: petCfg?.micLines?.length ? petCfg.micLines : dPet.micLines,
      overdriveLine: petCfg?.overdriveLine || dPet.overdriveLine,
      idleLines: Array.isArray(petCfg?.idleLines) ? petCfg.idleLines : dPet.idleLines,
    };
  }, [petCfg, dPet]);

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth <= 860 : false,
  );
  const [onHero, setOnHero] = useState(() =>
    typeof window !== "undefined" ? window.scrollY < 200 : true,
  );
  const [minimized, setMinimized] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    const mobile = window.innerWidth <= 860;
    const stored = readStoredPetState();
    const saved = mobile ? stored.minimizedMobile : stored.minimizedDesktop;
    if (typeof saved === "boolean") return saved;
    // Start compact on phones so zero layout interference & zero eager 9.8MB mobile load
    return mobile;
  });
  const [customPos, setCustomPos] = useState<{ x: number; y: number } | null>(() => {
    if (typeof window === "undefined") return null;
    const stored = readStoredPetState();
    return stored.customPos ?? null;
  });
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== "undefined" ? window.innerWidth : 1440,
    h: typeof window !== "undefined" ? window.innerHeight : 900,
  }));

  const [isReady, setIsReady] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [exprOpen, setExprOpen] = useState(false);
  const [activeFacial, setActiveFacial] = useState<FacialExpressionKey | null>(null);
  const [micActive, setMicActive] = useState(false);
  const [bubbleText, setBubbleText] = useState<string>("");
  const [sparkleKey, setSparkleKey] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<Live2DPetEngine | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);
  const tempExprTimerRef = useRef<number | null>(null);
  const lastBubbleRef = useRef<string>("");
  const prevOverdriveRef = useRef<boolean>(overdrive);
  const greetedRef = useRef<boolean>(false);

  const dragRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    lastClientX: number;
    lastClientY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);

  const effectivePos = useMemo(() => {
    const base = customPos ?? getDefaultPos(viewport.w, viewport.h, isMobile, onHero);
    return clampPos(base.x, base.y, viewport.w, viewport.h, isMobile);
  }, [customPos, viewport.w, viewport.h, isMobile, onHero]);

  const effectivePosRef = useRef(effectivePos);
  useEffect(() => {
    effectivePosRef.current = effectivePos;
  }, [effectivePos]);

  const showBubble = useCallback((text: string, durationMs = 4200, speakSeconds = 1.9) => {
    if (!text) return;
    lastBubbleRef.current = text;
    setBubbleText(text);
    engineRef.current?.triggerSpeak(speakSeconds);
    if (bubbleTimerRef.current !== null) {
      window.clearTimeout(bubbleTimerRef.current);
    }
    bubbleTimerRef.current = window.setTimeout(() => {
      setBubbleText("");
      bubbleTimerRef.current = null;
    }, durationMs);
  }, []);

  // Viewport resize & scroll listener (auto-syncs desktop Hero ledge -> bottom-left dock)
  useEffect(() => {
    const onResize = () => {
      const mobileNow = window.innerWidth <= 860;
      setViewport({ w: window.innerWidth, h: window.innerHeight });
      setIsMobile((prev) => {
        if (prev !== mobileNow) {
          const stored = readStoredPetState();
          const saved = mobileNow ? stored.minimizedMobile : stored.minimizedDesktop;
          setMinimized(typeof saved === "boolean" ? saved : mobileNow);
        }
        return mobileNow;
      });
      engineRef.current?.resize();
    };
    const onScroll = () => {
      setOnHero(window.scrollY < 200);
    };
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Initialize Live2D engine once expanded & after entrance curtain reveals
  useEffect(() => {
    if (!enabled || !stageReady || minimized) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    const engine = new Live2DPetEngine(canvas);
    engineRef.current = engine;

    const initFrame = window.requestAnimationFrame(() => {
      if (cancelled) return;
      setIsReady(false);
      setLoadError(false);

      engine
        .init(assetVersion)
        .then(() => {
          if (cancelled) return;
          setIsReady(true);
          if (!greetedRef.current) {
            greetedRef.current = true;
            const line = pickRandom(copy.greetings);
            window.setTimeout(() => {
              if (!cancelled) {
                showBubble(line, 4600, 2.2);
              }
            }, 350);
          }
        })
        .catch((err) => {
          console.error("[MorphoPet] Live2D init failed:", err);
          if (!cancelled) {
            setLoadError(true);
          }
        });
    });

    const onVisibility = () => {
      engine.setPaused(document.hidden);
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(initFrame);
      document.removeEventListener("visibilitychange", onVisibility);
      engine.dispose();
      engineRef.current = null;
    };
    // Keep greeting array / assetVersion stable; only re-init on mount/minimize/enable changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, stageReady, minimized, assetVersion]);

  // Sync expression & mic state to engine whenever updated
  useEffect(() => {
    engineRef.current?.setFacialExpression(activeFacial);
  }, [activeFacial, isReady]);

  useEffect(() => {
    engineRef.current?.setMicActive(micActive);
  }, [micActive, isReady]);

  // Global cursor gaze tracking relative to Q版丝瓜's current screen coordinates
  useEffect(() => {
    if (!enabled || !stageReady || minimized) return;

    const onPointerMove = (e: PointerEvent) => {
      const engine = engineRef.current;
      if (!engine) return;
      const size = isMobile ? MOBILE_SIZE : DESKTOP_SIZE;
      const pos = effectivePosRef.current;
      const headX = pos.x + size.w * 0.5;
      const headY = pos.y + size.h * 0.34;
      const nx = (e.clientX - headX) / 360;
      const ny = -(e.clientY - headY) / 300;
      engine.setPointerTarget(nx, ny);
    };

    const onPointerLeave = () => {
      engineRef.current?.resetPointerTarget();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("blur", onPointerLeave);
    document.addEventListener("mouseleave", onPointerLeave);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("blur", onPointerLeave);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, [enabled, stageReady, minimized, isMobile]);

  // Overdrive unlock reaction
  useEffect(() => {
    const wasOverdrive = prevOverdriveRef.current;
    prevOverdriveRef.current = overdrive;
    if (!wasOverdrive && overdrive && enabled && !minimized && isReady) {
      const timer = window.setTimeout(() => {
        engineRef.current?.triggerHeadPat();
        setActiveFacial("key2");
        setSparkleKey((k) => k + 1);
        showBubble(copy.overdriveLine, 5400, 2.5);
        if (tempExprTimerRef.current !== null) {
          window.clearTimeout(tempExprTimerRef.current);
        }
        tempExprTimerRef.current = window.setTimeout(() => {
          setActiveFacial(null);
          tempExprTimerRef.current = null;
        }, 3800);
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [overdrive, enabled, minimized, isReady, copy.overdriveLine, showBubble]);

  // Gentle periodic idle chatter (respects admin clearing idleLines)
  useEffect(() => {
    if (!enabled || !stageReady || minimized || !isReady || copy.idleLines.length === 0) {
      return;
    }
    const interval = window.setInterval(() => {
      if (document.hidden || dragRef.current) return;
      setBubbleText((curr) => {
        if (curr) return curr;
        const nextLine = pickRandom(copy.idleLines, lastBubbleRef.current);
        if (nextLine) {
          lastBubbleRef.current = nextLine;
          engineRef.current?.triggerSpeak(1.8);
          if (bubbleTimerRef.current !== null) {
            window.clearTimeout(bubbleTimerRef.current);
          }
          bubbleTimerRef.current = window.setTimeout(() => {
            setBubbleText("");
            bubbleTimerRef.current = null;
          }, 4200);
        }
        return nextLine;
      });
    }, 42000);
    return () => window.clearInterval(interval);
  }, [enabled, stageReady, minimized, isReady, copy.idleLines]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (bubbleTimerRef.current !== null) window.clearTimeout(bubbleTimerRef.current);
      if (tempExprTimerRef.current !== null) window.clearTimeout(tempExprTimerRef.current);
    };
  }, []);

  const persistState = useCallback(
    (nextMinimized: boolean, nextCustomPos: { x: number; y: number } | null) => {
      saveStoredPetState(
        isMobile
          ? { minimizedMobile: nextMinimized, customPos: nextCustomPos }
          : { minimizedDesktop: nextMinimized, customPos: nextCustomPos },
      );
    },
    [isMobile],
  );

  const handleMinimize = () => {
    setExprOpen(false);
    setBubbleText("");
    setMinimized(true);
    persistState(true, customPos);
  };

  const handleWakeUp = () => {
    greetedRef.current = false;
    setMinimized(false);
    persistState(false, customPos);
  };

  const handleResetPos = () => {
    setCustomPos(null);
    persistState(minimized, null);
    engineRef.current?.triggerPoke();
  };

  const handleToggleFacial = (key: FacialExpressionKey) => {
    if (tempExprTimerRef.current !== null) {
      window.clearTimeout(tempExprTimerRef.current);
      tempExprTimerRef.current = null;
    }
    setActiveFacial((prev) => (prev === key ? null : key));
    engineRef.current?.triggerPoke();
  };

  const handleToggleMic = () => {
    setMicActive((prev) => {
      const next = !prev;
      if (next) {
        showBubble(pickRandom(copy.micLines, lastBubbleRef.current), 4400, 2.2);
      }
      return next;
    });
  };

  const handleResetExpressions = () => {
    if (tempExprTimerRef.current !== null) {
      window.clearTimeout(tempExprTimerRef.current);
      tempExprTimerRef.current = null;
    }
    setActiveFacial(null);
    setMicActive(false);
    engineRef.current?.triggerHeadPat();
  };

  const triggerInteractiveTap = (isHeadZone: boolean) => {
    if (isHeadZone) {
      engineRef.current?.triggerHeadPat();
      setSparkleKey((k) => k + 1);
      showBubble(pickRandom(copy.headPatLines, lastBubbleRef.current), 4200, 2.0);
    } else {
      engineRef.current?.triggerPoke();
      showBubble(pickRandom(copy.pokeLines, lastBubbleRef.current), 4200, 1.9);
      // Occasionally flash a brief playful expression if none is pinned
      if (!activeFacial && Math.random() < 0.55) {
        const playful: FacialExpressionKey[] = ["key2", "key3", "key4", "key1"];
        const chosen = playful[Math.floor(Math.random() * playful.length)];
        setActiveFacial(chosen);
        if (tempExprTimerRef.current !== null) {
          window.clearTimeout(tempExprTimerRef.current);
        }
        tempExprTimerRef.current = window.setTimeout(() => {
          setActiveFacial(null);
          tempExprTimerRef.current = null;
        }, 2400);
      }
    }
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pos = effectivePosRef.current;
    dragRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      lastClientX: e.clientX,
      lastClientY: e.clientY,
      originX: pos.x,
      originY: pos.y,
      moved: false,
    };
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;

    const totalDx = e.clientX - d.startClientX;
    const totalDy = e.clientY - d.startClientY;
    const vx = e.clientX - d.lastClientX;
    const vy = e.clientY - d.lastClientY;
    d.lastClientX = e.clientX;
    d.lastClientY = e.clientY;

    if (!d.moved && Math.hypot(totalDx, totalDy) >= 6) {
      d.moved = true;
      setIsDragging(true);
      setExprOpen(false);
      showBubble(pickRandom(copy.dragLines, lastBubbleRef.current), 3000, 1.4);
    }

    if (d.moved) {
      const clamped = clampPos(
        d.originX + totalDx,
        d.originY + totalDy,
        window.innerWidth,
        window.innerHeight,
        isMobile,
      );
      setCustomPos(clamped);
      engineRef.current?.setDragImpulse(vx, vy, true);
    }
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    dragRef.current = null;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (d.moved) {
      setIsDragging(false);
      engineRef.current?.setDragImpulse(0, 0, false);
      const finalPos = clampPos(
        d.originX + (e.clientX - d.startClientX),
        d.originY + (e.clientY - d.startClientY),
        window.innerWidth,
        window.innerHeight,
        isMobile,
      );
      setCustomPos(finalPos);
      persistState(false, finalPos);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const relY = rect.height > 0 ? (e.clientY - rect.top) / rect.height : 0.5;
      triggerInteractiveTap(relY <= 0.44);
    }
  };

  if (!enabled || !stageReady) return null;

  const size = isMobile ? MOBILE_SIZE : DESKTOP_SIZE;
  const bubbleAlignRight = effectivePos.x > viewport.w * 0.58;
  const avatarSrc = assetVersion
    ? `/live2d/chibi-uli/avatar.webp?v=${assetVersion}`
    : "/live2d/chibi-uli/avatar.webp";

  if (minimized) {
    return (
      <motion.button
        type="button"
        data-morpho-pet-launcher="true"
        onClick={handleWakeUp}
        className={`${styles.petWakePill} ${isMobile && onHero ? styles.petWakePillHero : ""}`}
        initial={{ opacity: 0, y: 16, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        aria-label={copy.wakeupLabel}
        title={copy.wakeupLabel}
      >
        <span className={styles.petWakeAvatarWrap}>
          <img src={avatarSrc} alt={copy.name} className={styles.petWakeAvatar} />
          <span className={styles.petWakeDot} aria-hidden="true" />
        </span>
        <span className={styles.petWakeLabel}>{copy.wakeupLabel}</span>
      </motion.button>
    );
  }

  return (
    <motion.div
      data-morpho-pet="true"
      data-dragging={isDragging ? "true" : "false"}
      data-ready={isReady ? "true" : "false"}
      className={styles.petRoot}
      style={{
        left: effectivePos.x,
        top: effectivePos.y,
        width: size.w,
        height: size.h,
      }}
      initial={{ opacity: 0, y: 20, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Blue Morpho Glass Speech Bubble */}
      <AnimatePresence>
        {bubbleText ? (
          <motion.div
            key={bubbleText}
            role="status"
            aria-live="polite"
            className={`${styles.petBubble} ${bubbleAlignRight ? styles.petBubbleRight : ""}`}
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className={styles.petBubbleName}>{copy.name}</span>
            <p className={styles.petBubbleText}>{bubbleText}</p>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Subtle Ambient Stage Halo beneath Q版丝瓜 */}
      <div className={styles.petFloorGlow} aria-hidden="true" />

      {/* Head-Pat Sparkle Burst */}
      <AnimatePresence>
        {sparkleKey > 0 ? (
          <motion.div
            key={`spark-${sparkleKey}`}
            className={styles.petPatSpark}
            aria-hidden="true"
            initial={{ opacity: 0.95, y: 8, scale: 0.65 }}
            animate={{ opacity: 0, y: -22, scale: 1.25 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.68, ease: "easeOut" }}
          >
            <Sparkles size={18} />
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Live2D Cubism 5 Transparent WebGL Canvas */}
      <canvas
        ref={canvasRef}
        className={styles.petCanvas}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        onPointerCancel={handleCanvasPointerUp}
        aria-label={copy.name}
      />

      {/* Loading Indicator while fetching moc3 & textures */}
      {!isReady && !loadError ? (
        <div className={styles.petLoadingBadge}>
          <img src={avatarSrc} alt={copy.name} className={styles.petLoadingAvatar} />
          <span>{copy.loadingText}</span>
        </div>
      ) : null}

      {/* Fallback Chibi Portrait if WebGL is unavailable */}
      {loadError ? (
        <button
          type="button"
          className={styles.petFallbackBtn}
          onClick={() => triggerInteractiveTap(true)}
          aria-label={copy.name}
        >
          <img src={avatarSrc} alt={copy.name} className={styles.petFallbackImg} />
        </button>
      ) : null}

      {/* Expression Switcher Tray */}
      <AnimatePresence>
        {exprOpen ? (
          <motion.div
            className={`${styles.petExprTray} ${bubbleAlignRight ? styles.petExprTrayRight : ""}`}
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.95 }}
            transition={{ duration: 0.18 }}
          >
            {(["key1", "key2", "key3", "key4"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => handleToggleFacial(k)}
                className={`${styles.petExprBtn} ${activeFacial === k ? styles.petExprBtnActive : ""}`}
              >
                {copy.expressionNames[k]}
              </button>
            ))}
            <button
              type="button"
              onClick={handleToggleMic}
              className={`${styles.petExprBtn} ${micActive ? styles.petExprBtnActive : ""}`}
            >
              <Mic size={11} aria-hidden="true" />
              <span>{copy.expressionNames.key5}</span>
            </button>
            <button
              type="button"
              onClick={handleResetExpressions}
              className={styles.petExprBtn}
            >
              {copy.resetExpressionLabel}
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Sleek Micro Control Bar */}
      <div className={`${styles.petToolbar} ${exprOpen ? styles.petToolbarVisible : ""}`}>
        <button
          type="button"
          className={`${styles.petToolBtn} ${exprOpen ? styles.petToolBtnActive : ""}`}
          onClick={() => setExprOpen((v) => !v)}
          title={copy.expressionTitle}
          aria-label={copy.expressionTitle}
          aria-expanded={exprOpen}
        >
          <Smile size={14} />
        </button>
        <button
          type="button"
          className={styles.petToolBtn}
          onClick={() => triggerInteractiveTap(false)}
          title={copy.talkTitle}
          aria-label={copy.talkTitle}
        >
          <MessageCircle size={14} />
        </button>
        {customPos ? (
          <button
            type="button"
            className={styles.petToolBtn}
            onClick={handleResetPos}
            title={copy.resetPosTitle}
            aria-label={copy.resetPosTitle}
          >
            <RotateCcw size={13} />
          </button>
        ) : null}
        <button
          type="button"
          className={styles.petToolBtn}
          onClick={handleMinimize}
          title={copy.minimizeTitle}
          aria-label={copy.minimizeTitle}
        >
          <Minimize2 size={13} />
        </button>
      </div>
    </motion.div>
  );
}
