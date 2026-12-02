"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { SiteConfig } from "@/app/admin/types";
import { DEFAULT_SITE_CONFIG } from "@/lib/site-config";
import { Cross } from "./MorphoPrimitives";
import styles from "./morpho.module.css";

export type IntroPhase = "curtain" | "revealing" | "done";

const SLAT_COUNT = 10;
const SLAT_INDICES = Array.from({ length: SLAT_COUNT }, (_, i) => i);

export function MorphoEntrance({
  phase,
  runId,
  config,
  overdrive,
  onSkip,
}: {
  phase: IntroPhase;
  runId: number;
  config?: SiteConfig;
  overdrive: boolean;
  onSkip: () => void;
}) {
  const dEntrance = DEFAULT_SITE_CONFIG.entrance;
  const dHero = DEFAULT_SITE_CONFIG.hero;
  const entranceCfg = config?.entrance || {};
  const heroCfg = config?.hero || {};

  const projectCode = heroCfg.code || dHero.code;
  const subtitle = heroCfg.subtitle || dHero.subtitle;
  const statusSteps = entranceCfg.statusSteps?.length
    ? entranceCfg.statusSteps
    : dEntrance.statusSteps;
  const statusStepsCount = statusSteps.length;
  const skipLabel = entranceCfg.skipLabel || dEntrance.skipLabel;
  const skipKeyHint = entranceCfg.skipKeyHint || dEntrance.skipKeyHint;
  const syncLabel = entranceCfg.syncLabel || dEntrance.syncLabel;
  const eyebrow = overdrive
    ? entranceCfg.eyebrowOverdrive || dEntrance.eyebrowOverdrive
    : entranceCfg.eyebrow || dEntrance.eyebrow;
  const mainWord = entranceCfg.mainWord || dEntrance.mainWord;

  const [progress, setProgress] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);

  // Smooth telemetry percentage counter during curtain ignition
  useEffect(() => {
    if (phase !== "curtain") return;

    let rafId = 0;
    const duration = 960;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / duration);
      // Crisp ease-out cubic curve
      const eased = 1 - Math.pow(1 - ratio, 3);
      const nextVal = Math.min(100, eased * 100);
      setProgress(nextVal);
      setStepIndex(
        Math.min(statusStepsCount - 1, Math.floor(eased * statusStepsCount)),
      );

      if (ratio < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, runId, statusStepsCount]);

  if (phase === "done") return null;

  const isRevealing = phase === "revealing";
  const displayProgress = isRevealing ? 100 : progress;
  const displayStepIndex = Math.min(
    statusStepsCount - 1,
    isRevealing ? statusStepsCount - 1 : stepIndex,
  );

  return (
    <div
      data-morpho-intro="true"
      data-phase={phase}
      data-overdrive={overdrive ? "true" : "false"}
      className={`${styles.introOverlay} ${isRevealing ? styles.introOverlayRevealing : ""}`}
      onClick={() => {
        if (!isRevealing) onSkip();
      }}
      role="presentation"
    >
      {/* Back Electric-Cobalt Flash Slats (peels slightly after obsidian slats) */}
      <div className={`${styles.introSlats} ${styles.introSlatsCobalt}`} aria-hidden="true">
        {SLAT_INDICES.map((idx) => {
          const ring = Math.floor(Math.abs(idx - (SLAT_COUNT - 1) / 2));
          return (
            <motion.span
              key={`cobalt-${idx}`}
              className={styles.introSlatBladeCobalt}
              initial={{ scaleY: 1 }}
              animate={{ scaleY: isRevealing ? 0 : 1 }}
              transition={{
                duration: 0.56,
                delay: isRevealing ? 0.095 + ring * 0.044 : 0,
                ease: [0.76, 0, 0.24, 1],
              }}
            />
          );
        })}
      </div>

      {/* Front Obsidian Curtain Slats (center-out symmetrical split) */}
      <div className={`${styles.introSlats} ${styles.introSlatsObsidian}`} aria-hidden="true">
        {SLAT_INDICES.map((idx) => {
          const ring = Math.floor(Math.abs(idx - (SLAT_COUNT - 1) / 2));
          return (
            <motion.span
              key={`void-${idx}`}
              className={styles.introSlatBladeObsidian}
              initial={{ scaleY: 1 }}
              animate={{ scaleY: isRevealing ? 0 : 1 }}
              transition={{
                duration: 0.54,
                delay: isRevealing ? ring * 0.044 : 0,
                ease: [0.76, 0, 0.24, 1],
              }}
            />
          );
        })}
      </div>

      {/* Center Vertical Laser Split Seam Flash */}
      <motion.div
        className={styles.introSplitSeam}
        aria-hidden="true"
        initial={{ scaleY: 0, opacity: 0 }}
        animate={
          isRevealing
            ? { scaleY: [0.15, 1, 1], opacity: [0, 1, 0] }
            : { scaleY: 0, opacity: 0 }
        }
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      />

      {/* Architectural 4-Column Hairline Ignition Grid */}
      <motion.div
        className={styles.introGridLines}
        aria-hidden="true"
        animate={{ opacity: isRevealing ? 0 : 1 }}
        transition={{ duration: 0.2 }}
      >
        {[0, 1, 2, 3, 4].map((lineIdx) => (
          <motion.span
            key={lineIdx}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{
              duration: 0.48,
              delay: lineIdx * 0.04,
              ease: [0.22, 1, 0.36, 1],
            }}
          />
        ))}
      </motion.div>

      {/* Top & Bottom Tactical Telemetry HUD */}
      <motion.div
        className={styles.introHudLayer}
        animate={{ opacity: isRevealing ? 0 : 1, y: isRevealing ? -10 : 0 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
      >
        <div className={styles.introTopBar}>
          <div className={styles.introCornerTag}>
            <Cross />
            <span>{projectCode}</span>
          </div>

          <button
            type="button"
            className={styles.introSkipBtn}
            onClick={(e) => {
              e.stopPropagation();
              onSkip();
            }}
            aria-label="跳过入场动画"
          >
            <span>{skipLabel}</span>
            <span className={styles.introSkipKey}>{skipKeyHint}</span>
          </button>
        </div>

        <div className={styles.introBottomBar}>
          <div className={styles.introStatusReadout}>
            <span className={styles.introStatusDot} aria-hidden="true" />
            <span>{statusSteps[displayStepIndex]}</span>
          </div>

          <div className={styles.introPercentReadout} aria-hidden="true">
            <span>{syncLabel}</span>
            <strong>{displayProgress.toFixed(1).padStart(5, "0")}%</strong>
          </div>
        </div>
      </motion.div>

      {/* Center Stage Ceremonial Emblem & Calligraphy Awakening */}
      <motion.div
        className={styles.introCenterStage}
        animate={
          isRevealing
            ? { opacity: 0, scale: 1.07, y: -16 }
            : { opacity: 1, scale: 1, y: 0 }
        }
        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Horizontal Prism Light Blade */}
        <motion.div
          className={styles.introPrismBeam}
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: [0, 1, 1], opacity: [0, 0.95, 0.38] }}
          transition={{ duration: 0.85, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Bioluminescent Shockwave Diamond Rings */}
        <div className={styles.introCrestChamber}>
          <motion.div
            className={styles.introHaloGlow}
            aria-hidden="true"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: [0.5, 1.15, 1], opacity: [0, 0.85, 0.52] }}
            transition={{ duration: 0.85, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          />

          <motion.div
            className={styles.introDiamondPulse}
            aria-hidden="true"
            initial={{ scale: 0.45, opacity: 0, rotate: 45 }}
            animate={{ scale: [0.45, 1.95], opacity: [0, 0.72, 0], rotate: 45 }}
            transition={{ duration: 0.78, delay: 0.52, ease: [0.16, 1, 0.3, 1] }}
          />

          <motion.div
            className={styles.introReticleFrame}
            aria-hidden="true"
            initial={{ scale: 0.82, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* Grand Geometric Blue Morpho SVG Laser Draw + Wing Unfold */}
          <motion.svg
            viewBox="0 0 220 118"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={styles.introMorphoSvg}
            aria-hidden="true"
            initial={{ scale: 0.9 }}
            animate={{ scale: [0.9, 1.04, 1] }}
            transition={{ duration: 0.55, delay: 0.48, ease: [0.22, 1, 0.36, 1] }}
          >
            <defs>
              <linearGradient id={`morphoWingFill-${runId}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={overdrive ? "#e879f9" : "#2de2e6"} stopOpacity="0.45" />
                <stop offset="55%" stopColor={overdrive ? "#6d28d9" : "#0c52ff"} stopOpacity="0.28" />
                <stop offset="100%" stopColor="#6cf9ff" stopOpacity="0.12" />
              </linearGradient>
            </defs>

            {/* Left Wing Group */}
            <motion.g
              style={{ transformOrigin: "106px 59px" }}
              initial={{ scaleX: 0.72 }}
              animate={{ scaleX: [0.72, 1.05, 1] }}
              transition={{ duration: 0.52, delay: 0.48, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.path
                d="M106 59L24 10L6 52L66 78L32 108L106 74V59Z"
                fill={`url(#morphoWingFill-${runId})`}
                initial={{ fillOpacity: 0 }}
                animate={{ fillOpacity: 1 }}
                transition={{ duration: 0.38, delay: 0.5 }}
              />
              <motion.path
                d="M106 59L24 10L6 52L66 78L32 108L106 74V59Z"
                stroke="currentColor"
                strokeWidth="2.4"
                initial={{ pathLength: 0, opacity: 0.4 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.path
                d="M106 59L44 33L32 52L84 68"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeOpacity="0.78"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.42, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.path
                d="M66 78L52 92L92 71"
                stroke="currentColor"
                strokeWidth="1.1"
                strokeOpacity="0.55"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.34, delay: 0.34, ease: "easeOut" }}
              />
            </motion.g>

            {/* Right Wing Group */}
            <motion.g
              style={{ transformOrigin: "114px 59px" }}
              initial={{ scaleX: 0.72 }}
              animate={{ scaleX: [0.72, 1.05, 1] }}
              transition={{ duration: 0.52, delay: 0.48, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.path
                d="M114 59L196 10L214 52L154 78L188 108L114 74V59Z"
                fill={`url(#morphoWingFill-${runId})`}
                initial={{ fillOpacity: 0 }}
                animate={{ fillOpacity: 1 }}
                transition={{ duration: 0.38, delay: 0.5 }}
              />
              <motion.path
                d="M114 59L196 10L214 52L154 78L188 108L114 74V59Z"
                stroke="currentColor"
                strokeWidth="2.4"
                initial={{ pathLength: 0, opacity: 0.4 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.path
                d="M114 59L176 33L188 52L136 68"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeOpacity="0.78"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.42, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.path
                d="M154 78L168 92L128 71"
                stroke="currentColor"
                strokeWidth="1.1"
                strokeOpacity="0.55"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.34, delay: 0.34, ease: "easeOut" }}
              />
            </motion.g>

            {/* Spine, Core Diamond & Antennae */}
            <motion.line
              x1="110"
              y1="16"
              x2="110"
              y2="104"
              stroke="currentColor"
              strokeWidth="2.6"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.38, delay: 0.12, ease: "easeOut" }}
            />
            <motion.path
              d="M110 22L96 4M110 22L124 4"
              stroke="currentColor"
              strokeWidth="1.6"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.3, delay: 0.28, ease: "easeOut" }}
            />
            <motion.polygon
              points="110,48 117,59 110,70 103,59"
              fill="currentColor"
              style={{ transformOrigin: "110px 59px" }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.26, delay: 0.44, ease: [0.22, 1, 0.36, 1] }}
            />
          </motion.svg>
        </div>

        {/* Title Imprint & Poetic Calligraphy */}
        <motion.div
          className={styles.introTitleStack}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: [0, 1, 0.35, 1], y: 0 }}
          transition={{ duration: 0.44, delay: 0.38, ease: "linear" }}
        >
          <div className={styles.introEyebrow}>
            <Cross />
            <span>{eyebrow}</span>
            <Cross />
          </div>

          <div className={styles.introMainWord}>{mainWord}</div>

          <motion.div
            className={styles.introCalligraphy}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.56, ease: [0.22, 1, 0.36, 1] }}
          >
            {subtitle}
          </motion.div>
        </motion.div>

        {/* Razor Prism Progress Blade */}
        <div className={styles.introProgressTrack} aria-hidden="true">
          <div
            className={styles.introProgressFill}
            style={{ transform: `scaleX(${Math.max(0.02, displayProgress / 100)})` }}
          />
        </div>
      </motion.div>
    </div>
  );
}
