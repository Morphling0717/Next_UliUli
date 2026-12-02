"use client";

/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useSpring,
} from "framer-motion";
import { ArrowUpRight, Crosshair, Maximize2, ScanLine, Sparkles } from "lucide-react";
import type { CreditInfo, DetailItem, SiteConfig } from "@/app/admin/types";
import { DEFAULT_SITE_CONFIG } from "@/lib/site-config";
import { Cross, FlickerReveal, FlickerText, PartsLine } from "./MorphoPrimitives";
import styles from "./morpho.module.css";

const withAssetVersion = (src: string, assetVersion?: number) => {
  if (!src || !assetVersion) return src;
  if (/^https?:\/\//i.test(src)) return src;
  return src.includes("?") ? `${src}&v=${assetVersion}` : `${src}?v=${assetVersion}`;
};

type AnchorCoord = {
  x: number; // percentage across Model.webp width (0-100)
  y: number; // percentage down Model.webp height (0-100)
};

const ANATOMY_PRESETS: Record<string, AnchorCoord> = {
  MIC: { x: 44, y: 21.5 },
  CHEST: { x: 56, y: 28 },
  THIGH: { x: 56, y: 52 },
};

const FALLBACK_ANCHORS: AnchorCoord[] = [
  { x: 46, y: 22 },
  { x: 56, y: 34 },
  { x: 54, y: 54 },
];

function resolveAnchor(id: string, index: number): AnchorCoord {
  const key = id.trim().toUpperCase();
  if (ANATOMY_PRESETS[key]) return ANATOMY_PRESETS[key];
  return FALLBACK_ANCHORS[index % FALLBACK_ANCHORS.length];
}

export function MorphoSpecimen({
  avatarSrc,
  onAvatarClick,
  tapCount,
  isUnlocked,
  config,
  assetVersion,
}: {
  avatarSrc: string;
  onAvatarClick: () => void;
  tapCount: number;
  isUnlocked: boolean;
  config?: SiteConfig;
  assetVersion?: number;
}) {
  const dModel = DEFAULT_SITE_CONFIG.model;
  const cfg = config?.model || {};
  const details: DetailItem[] = useMemo(() => cfg.details || [], [cfg.details]);
  const credits: CreditInfo[] = useMemo(() => cfg.credits || [], [cfg.credits]);
  const rulerMarks: string[] = Array.isArray(cfg.rulerMarks)
    ? cfg.rulerMarks
    : dModel.rulerMarks;
  const detailSuffix = cfg.detailSuffix || dModel.detailSuffix;

  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomedDetail, setZoomedDetail] = useState<DetailItem | null>(null);
  const [rippleKey, setRippleKey] = useState(0);

  // Interactive 2.1x optical loupe state on the right detail viewport
  const [loupeActive, setLoupeActive] = useState(false);
  const [loupeOrigin, setLoupeOrigin] = useState({ x: 50, y: 50 });

  // Live holographic beam coordinate tracking (from active pin inside chamber to right edge)
  const chamberRef = useRef<HTMLDivElement | null>(null);
  const pinRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [beamCoords, setBeamCoords] = useState<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    w: number;
    h: number;
  } | null>(null);

  // Smooth spring-driven 3-layer parallax & specular glow on chamber mousemove
  const springCfg = { stiffness: 140, damping: 24, mass: 0.4 };
  const bgX = useSpring(0, springCfg);
  const bgY = useSpring(0, springCfg);
  const modelX = useSpring(0, springCfg);
  const modelY = useSpring(0, springCfg);

  const smoothGlowX = useSpring(50, { stiffness: 120, damping: 22 });
  const smoothGlowY = useSpring(42, { stiffness: 120, damping: 22 });
  const chamberSpotBg = useMotionTemplate`radial-gradient(circle 340px at ${smoothGlowX}% ${smoothGlowY}%, ${
    isUnlocked ? "rgba(232, 121, 249, 0.24)" : "rgba(45, 226, 230, 0.22)"
  }, transparent 72%)`;

  const safeActiveIndex = details.length > 0 ? Math.min(activeIndex, details.length - 1) : 0;
  const activeDetail = details[safeActiveIndex] || null;
  const activeAnchor = activeDetail
    ? resolveAnchor(activeDetail.id, safeActiveIndex)
    : FALLBACK_ANCHORS[0];

  // Recompute SVG laser beam geometry from active anatomy pin to chamber right edge
  useEffect(() => {
    const updateBeam = () => {
      const chamberEl = chamberRef.current;
      const pinEl = pinRefs.current[safeActiveIndex];
      if (!chamberEl || !pinEl) {
        setBeamCoords(null);
        return;
      }
      const cRect = chamberEl.getBoundingClientRect();
      const pRect = pinEl.getBoundingClientRect();
      if (cRect.width < 10 || cRect.height < 10) return;

      const x1 = pRect.left - cRect.left + pRect.width / 2;
      const y1 = pRect.top - cRect.top + pRect.height / 2;
      // Aim toward the center height of the optical inspector viewport on the right
      const y2 = Math.min(Math.max(150, cRect.height * 0.27), cRect.height - 120);
      setBeamCoords({
        x1,
        y1,
        x2: cRect.width,
        y2,
        w: cRect.width,
        h: cRect.height,
      });
    };

    updateBeam();
    const timer = window.setTimeout(updateBeam, 180);
    window.addEventListener("resize", updateBeam);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", updateBeam);
    };
  }, [safeActiveIndex, avatarSrc, details.length]);

  useEffect(() => {
    if (!zoomedDetail) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomedDetail(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomedDetail]);

  const handleChamberPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width; // 0..1
    const ny = (e.clientY - rect.top) / rect.height; // 0..1
    const dx = (nx - 0.5) * 2; // -1..1
    const dy = (ny - 0.5) * 2;

    bgX.set(-dx * 16);
    bgY.set(-dy * 12);
    modelX.set(dx * 8);
    modelY.set(dy * 6);
    smoothGlowX.set(nx * 100);
    smoothGlowY.set(ny * 100);
  };

  const handleChamberPointerLeave = () => {
    bgX.set(0);
    bgY.set(0);
    modelX.set(0);
    modelY.set(0);
    smoothGlowX.set(50);
    smoothGlowY.set(42);
  };

  const handleLoupeMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setLoupeOrigin({ x, y });
  };

  const handleModelTrigger = () => {
    setRippleKey((k) => k + 1);
    onAvatarClick();
  };

  const filledSegments = isUnlocked ? 10 : Math.min(tapCount, 10);

  return (
    <section id="model-section" className={`${styles.section} ${styles.specimenSection}`}>
      <PartsLine />

      <div className={styles.sectionHeader}>
        <div>
          <div className={styles.sectionMeta}>
            <Cross />
            <span>{cfg.sectionMeta || dModel.sectionMeta}</span>
          </div>
          <h2 className={styles.monumentTitle}>
            <FlickerText>{cfg.titlePrefix || dModel.titlePrefix}</FlickerText>
            <span className={styles.monumentAccent}>
              <FlickerText delay={0.14}>{cfg.titleSuffix || dModel.titleSuffix}</FlickerText>
            </span>
          </h2>
        </div>

        <div className={styles.sectionSideBadge}>
          <div>{cfg.syncRate || dModel.syncRate}</div>
          <div style={{ color: "var(--signal)", marginTop: 4 }}>
            {isUnlocked
              ? cfg.statusOverdrive || dModel.statusOverdrive
              : cfg.statusOnline || dModel.statusOnline}
          </div>
        </div>
      </div>

      <FlickerReveal className={styles.specimenDeck} delay={0.08}>
        {/* =================================================================
            LEFT/CENTER STAGE: 3-LAYER HOLOGRAPHIC ANATOMY CHAMBER
            ================================================================= */}
        <div
          ref={chamberRef}
          className={styles.holoChamber}
          onPointerMove={handleChamberPointerMove}
          onPointerLeave={handleChamberPointerLeave}
        >
          {/* Interactive Specular Rim Glow following cursor */}
          <motion.div
            className={styles.holoCursorAura}
            style={{ background: chamberSpotBg }}
            aria-hidden="true"
          />

          {/* Ghost Watermark Typography behind chamber */}
          <div className={styles.holoGhostTitle} aria-hidden="true">
            {isUnlocked
              ? cfg.chamberGhostTitleOverdrive || dModel.chamberGhostTitleOverdrive
              : cfg.chamberGhostTitle || dModel.chamberGhostTitle}
          </div>

          {/* Back Depth Plane: Kinetic Geometric Morpho Wing Blueprint + Orbital Rings */}
          <motion.div
            className={styles.holoWingRig}
            style={{ x: bgX, y: bgY }}
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 640 360"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className={styles.holoWingSvg}
            >
              {/* Left Kinetic Wing Wireframe */}
              <path
                d="M312 178L76 34L18 166L196 238L108 332L312 224V178Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeOpacity="0.48"
                fill="currentColor"
                fillOpacity="0.05"
              />
              <path
                d="M312 178L136 96L94 166L242 214"
                stroke="currentColor"
                strokeWidth="1"
                strokeOpacity="0.34"
                strokeDasharray="6 6"
              />
              <path
                d="M196 238L148 286L278 214"
                stroke="currentColor"
                strokeWidth="1"
                strokeOpacity="0.28"
              />
              {/* Right Kinetic Wing Wireframe */}
              <path
                d="M328 178L564 34L622 166L444 238L532 332L328 224V178Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeOpacity="0.48"
                fill="currentColor"
                fillOpacity="0.05"
              />
              <path
                d="M328 178L504 96L546 166L398 214"
                stroke="currentColor"
                strokeWidth="1"
                strokeOpacity="0.34"
                strokeDasharray="6 6"
              />
              <path
                d="M444 238L492 286L362 214"
                stroke="currentColor"
                strokeWidth="1"
                strokeOpacity="0.28"
              />
              {/* Center Calibration Spine & Crosshair */}
              <line
                x1="320"
                y1="14"
                x2="320"
                y2="346"
                stroke="currentColor"
                strokeWidth="1"
                strokeOpacity="0.28"
              />
              <line
                x1="32"
                y1="180"
                x2="608"
                y2="180"
                stroke="currentColor"
                strokeWidth="1"
                strokeOpacity="0.18"
              />
              <circle
                cx="320"
                cy="180"
                r="142"
                stroke="currentColor"
                strokeWidth="1"
                strokeOpacity="0.24"
                strokeDasharray="3 9"
              />
              <circle
                cx="320"
                cy="180"
                r="102"
                stroke="currentColor"
                strokeWidth="1"
                strokeOpacity="0.16"
              />
            </svg>
          </motion.div>

          {/* Counter-Rotating Precision Orbital Rings */}
          <div className={styles.chamberHalo} aria-hidden="true" />
          <div className={styles.chamberHaloInner} aria-hidden="true" />

          {/* Periodic Holographic Vertical Scan Beam */}
          <div className={styles.holoScanSweep} aria-hidden="true" />

          {/* Top Telemetry Strip inside Chamber */}
          <div className={styles.holoChamberTopHud}>
            <span className={styles.holoHudBadge}>
              <ScanLine size={13} aria-hidden="true" />
              <span>
                {isUnlocked
                  ? cfg.chamberScanBadgeOverdrive || dModel.chamberScanBadgeOverdrive
                  : cfg.chamberScanBadge || dModel.chamberScanBadge}
              </span>
            </span>
            <span className={styles.holoHudCoords}>
              {activeDetail ? (
                <>
                  {cfg.lockPrefix || dModel.lockPrefix} {activeDetail.id}
                  <span className={styles.holoHudDetailSuffix}>{detailSuffix}</span> · X:
                  {String(Math.round(activeAnchor.x)).padStart(2, "0")} Y:
                  {String(Math.round(activeAnchor.y)).padStart(2, "0")}
                </>
              ) : (
                cfg.calibrationReadyText || dModel.calibrationReadyText
              )}
            </span>
          </div>

          {/* Precision Vertical Elevation Ruler */}
          {rulerMarks.length > 0 ? (
            <div className={styles.chamberRuler} aria-hidden="true">
              {rulerMarks.map((mark, idx) => (
                <span key={`${mark}-${idx}`}>{mark}</span>
              ))}
            </div>
          ) : null}

          {/* 3D Perspective Holographic Turntable Floor Pedestal */}
          <div className={styles.holoPedestalWrap} aria-hidden="true">
            <div className={styles.holoPedestalPlane}>
              <div className={styles.holoPedestalRingOuter} />
              <div className={styles.holoPedestalRingInner} />
              <div className={styles.holoPedestalCore} />
            </div>
            <AnimatePresence>
              {rippleKey > 0 ? (
                <motion.div
                  key={`ripple-${rippleKey}`}
                  className={styles.holoPedestalRipple}
                  initial={{ scale: 0.35, opacity: 0.9 }}
                  animate={{ scale: 2.1, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                />
              ) : null}
            </AnimatePresence>
          </div>

          {/* Live Orthogonal SVG Laser Leader Line from Active Pin -> Right Inspector */}
          {beamCoords ? (
            <svg
              className={styles.holoLaserOverlay}
              viewBox={`0 0 ${beamCoords.w} ${beamCoords.h}`}
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <motion.path
                key={`laser-${safeActiveIndex}-${Math.round(beamCoords.x1)}-${Math.round(beamCoords.y1)}`}
                d={`M ${beamCoords.x1} ${beamCoords.y1} L ${Math.min(beamCoords.w - 36, beamCoords.x1 + 58)} ${beamCoords.y2} L ${beamCoords.x2} ${beamCoords.y2}`}
                className={styles.holoLaserPathGlow}
                initial={{ pathLength: 0, opacity: 0.35 }}
                animate={{ pathLength: 1, opacity: 0.85 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.path
                key={`laser-core-${safeActiveIndex}-${Math.round(beamCoords.x1)}-${Math.round(beamCoords.y1)}`}
                d={`M ${beamCoords.x1} ${beamCoords.y1} L ${Math.min(beamCoords.w - 36, beamCoords.x1 + 58)} ${beamCoords.y2} L ${beamCoords.x2} ${beamCoords.y2}`}
                className={styles.holoLaserPathCore}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              />
              <circle
                cx={Math.min(beamCoords.w - 36, beamCoords.x1 + 58)}
                cy={beamCoords.y2}
                r="3"
                className={styles.holoLaserKnee}
              />
            </svg>
          ) : null}

          {/* Mid-Plane Model Assembly (Pins are anchored directly to Model.webp's box!) */}
          <motion.div
            className={styles.holoModelAnchorBox}
            style={{ x: modelX, y: modelY }}
          >
            <button
              type="button"
              onClick={handleModelTrigger}
              className={styles.chamberModelBtn}
              aria-label={isUnlocked ? "丝瓜Uli 隐藏形态立绘" : "丝瓜Uli 全身立绘"}
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={avatarSrc}
                  src={`/${avatarSrc}`}
                  alt={isUnlocked ? "丝瓜Uli 隐藏恶作剧形态" : "丝瓜Uli 全身立绘"}
                  initial={{
                    opacity: 0,
                    scale: 0.94,
                    filter: "blur(8px) brightness(1.8) hue-rotate(70deg)",
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    filter: "blur(0px) brightness(1) hue-rotate(0deg)",
                    x: [0, -8, 8, -4, 4, 0],
                  }}
                  exit={{ opacity: 0, scale: 1.05, filter: "blur(10px)" }}
                  transition={{ duration: 0.42, ease: "easeOut" }}
                  className={styles.chamberModelImg}
                />
              </AnimatePresence>
            </button>

            {/* Calibrated Interactive Anatomy Reticle Pins on Uli's Outfit */}
            {details.map((item, idx) => {
              const anchor = resolveAnchor(item.id, idx);
              const isSelected = idx === safeActiveIndex;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    pinRefs.current[idx] = el;
                  }}
                  type="button"
                  className={`${styles.anatomyPin} ${isSelected ? styles.anatomyPinActive : ""}`}
                  style={{ left: `${anchor.x}%`, top: `${anchor.y}%` }}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex(idx);
                  }}
                  aria-label={`定位查看 ${item.id} 细节`}
                  aria-pressed={isSelected}
                >
                  <span className={styles.anatomyPinPulse} aria-hidden="true" />
                  <span className={styles.anatomyPinCore} aria-hidden="true" />
                  <span
                    className={`${styles.anatomyPinTag} ${
                      anchor.x < 50 ? styles.anatomyPinTagLeft : styles.anatomyPinTagRight
                    }`}
                  >
                    <span>{String(idx + 1).padStart(2, "0")}</span>
                    <span>{item.id}</span>
                  </span>
                </button>
              );
            })}
          </motion.div>

          {/* Bottom Chamber Readout (Zero spoiler before first tap) */}
          {isUnlocked || tapCount > 0 ? (
            <div className={styles.overrideBar}>
              <span className={styles.overrideLabel}>
                {isUnlocked
                  ? cfg.overrideActiveLabel || dModel.overrideActiveLabel
                  : `${cfg.overrideGaugePrefix || dModel.overrideGaugePrefix} ${String(filledSegments).padStart(2, "0")} / 10`}
              </span>
              <div className={styles.overrideSegments} aria-hidden="true">
                {Array.from({ length: 10 }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`${styles.overrideSegment} ${
                      idx < filledSegments ? styles.overrideSegmentOn : ""
                    }`}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className={styles.overrideBar}>
              <span className={styles.overrideLabel}>
                {cfg.chamberFooterLabel || dModel.chamberFooterLabel}
              </span>
              <span className={styles.holoHintMicro}>
                <Crosshair size={12} aria-hidden="true" />
                <span>{cfg.chamberInspectHint || dModel.chamberInspectHint}</span>
              </span>
            </div>
          )}
        </div>

        {/* =================================================================
            RIGHT CONSOLE: OPTICAL MAGNIFIER VIEWPORT + COLD-ICE ARTBOOK SPEC
            ================================================================= */}
        <div className={styles.specimenInspectorCol}>
          {/* Module A: Wide-Frame HD Optical Loupe Inspector */}
          {activeDetail ? (
            <div className={styles.opticalPanel}>
              <div className={styles.opticalHeader}>
                <span className={styles.opticalTargetTitle}>
                  <Cross />
                  <span>
                    [{String(safeActiveIndex + 1).padStart(2, "0")}] {activeDetail.id}
                    {detailSuffix}
                  </span>
                </span>
                <button
                  type="button"
                  className={styles.opticalExpandBtn}
                  onClick={() => setZoomedDetail(activeDetail)}
                  aria-label={`全屏查看 ${activeDetail.id} 高清细节`}
                >
                  <Maximize2 size={12} aria-hidden="true" />
                  <span>{cfg.fullHdBtnLabel || dModel.fullHdBtnLabel}</span>
                </button>
              </div>

              {/* Interactive 2.1x Optical Zoom Lens Viewport */}
              <div
                className={styles.opticalViewport}
                onMouseEnter={() => setLoupeActive(true)}
                onMouseLeave={() => {
                  setLoupeActive(false);
                  setLoupeOrigin({ x: 50, y: 50 });
                }}
                onMouseMove={handleLoupeMove}
                onClick={() => setZoomedDetail(activeDetail)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setZoomedDetail(activeDetail);
                  }
                }}
                aria-label={`悬停放大或点击全屏查看 ${activeDetail.id} 细节`}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeDetail.id}
                    className={styles.opticalImgStage}
                    initial={{ opacity: 0, clipPath: "inset(0 100% 0 0)" }}
                    animate={{ opacity: 1, clipPath: "inset(0 0% 0 0)" }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <img
                      src={`/${withAssetVersion(activeDetail.img, assetVersion)}`}
                      alt={`${activeDetail.id} 高清细节`}
                      className={styles.opticalImg}
                      style={{
                        transformOrigin: `${loupeOrigin.x}% ${loupeOrigin.y}%`,
                        transform: loupeActive ? "scale(2.15)" : "scale(1)",
                      }}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = "none";
                      }}
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Optical Reticle Corners & Magnification Readout */}
                <span className={styles.opticalCornerTL} aria-hidden="true" />
                <span className={styles.opticalCornerBR} aria-hidden="true" />
                <span className={styles.opticalMagTag} aria-hidden="true">
                  {loupeActive
                    ? cfg.loupeActiveLabel || dModel.loupeActiveLabel
                    : cfg.loupeIdleLabel || dModel.loupeIdleLabel}
                </span>
              </div>

              {/* Tactical 3-Node Detail Selector Strip */}
              <div className={styles.opticalTabRow} role="tablist" aria-label="角色细节切换">
                {details.map((item, idx) => {
                  const isActive = idx === safeActiveIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => setActiveIndex(idx)}
                      className={`${styles.opticalTab} ${isActive ? styles.opticalTabActive : ""}`}
                    >
                      <span className={styles.opticalTabIdx}>
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className={styles.opticalTabName}>{item.id}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Module B: High-Contrast Cold-Ice Production Artbook Dossier */}
          <aside className={styles.creditsPlate} aria-label="制作人员档案">
            <div>
              <div className={styles.creditsPlateHead}>
                <div className={styles.creditsPlateMeta}>
                  <span className={styles.creditsPlateLabel}>
                    {cfg.dossierTitle || dModel.dossierTitle}
                  </span>
                  <span className={styles.creditsPlateSub}>
                    {cfg.syncRate || dModel.syncRate}
                  </span>
                </div>
                {/* Geometric Serial Barcode Ornament (Pure SVG) */}
                <svg
                  viewBox="0 0 68 22"
                  className={styles.creditsBarcode}
                  aria-hidden="true"
                >
                  <rect x="0" y="0" width="3" height="22" fill="currentColor" />
                  <rect x="6" y="0" width="1.5" height="22" fill="currentColor" />
                  <rect x="10" y="0" width="4" height="22" fill="currentColor" />
                  <rect x="17" y="0" width="2" height="22" fill="currentColor" />
                  <rect x="22" y="0" width="1.5" height="22" fill="currentColor" />
                  <rect x="26" y="0" width="5" height="22" fill="currentColor" />
                  <rect x="34" y="0" width="2" height="22" fill="currentColor" />
                  <rect x="39" y="0" width="3.5" height="22" fill="currentColor" />
                  <rect x="45" y="0" width="1.5" height="22" fill="currentColor" />
                  <rect x="50" y="0" width="4" height="22" fill="currentColor" />
                  <rect x="57" y="0" width="2" height="22" fill="currentColor" />
                  <rect x="62" y="0" width="6" height="22" fill="currentColor" />
                </svg>
              </div>

              <div className={styles.creditsPlateList}>
                {credits.map((group, groupIdx) => (
                  <div key={group.label} className={styles.creditRowBlock}>
                    <div className={styles.creditRole}>
                      <span>{String(groupIdx + 1).padStart(2, "0")}</span>
                      <span>{"///"}</span>
                      <span>{group.label}</span>
                    </div>
                    <div className={styles.creditPeopleStack}>
                      {group.val.map((person, idx) =>
                        person.link?.trim() ? (
                          <a
                            key={`${person.name}-${idx}`}
                            href={person.link}
                            target="_blank"
                            rel="noreferrer"
                            className={styles.creditShutterLink}
                          >
                            <span className={styles.creditShutterText}>{person.name}</span>
                            <ArrowUpRight size={17} className={styles.creditShutterArrow} />
                          </a>
                        ) : (
                          <div key={`${person.name}-${idx}`} className={styles.creditStaticRow}>
                            <span>{person.name}</span>
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.creditsPlateFoot}>
              <span>{cfg.dossierFooter || dModel.dossierFooter}</span>
              {isUnlocked ? (
                <span className={styles.creditsUnlockTag}>
                  <Sparkles size={12} aria-hidden="true" />
                  <span>{cfg.dossierUnlockBadge || dModel.dossierUnlockBadge}</span>
                </span>
              ) : null}
            </div>
          </aside>
        </div>
      </FlickerReveal>

      {/* Fullscreen HD Detail Lightbox */}
      <AnimatePresence>
        {zoomedDetail ? (
          <motion.div
            className={styles.lightboxOverlay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomedDetail(null)}
          >
            <motion.div
              className={styles.lightboxFrame}
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.lightboxHeader}>
                <span>
                  {cfg.lightboxPrefix || dModel.lightboxPrefix} {zoomedDetail.id}
                  {detailSuffix}
                </span>
                <button
                  type="button"
                  className={styles.lightboxClose}
                  onClick={() => setZoomedDetail(null)}
                >
                  {cfg.lightboxCloseLabel || dModel.lightboxCloseLabel}
                </button>
              </div>
              <img
                src={`/${withAssetVersion(zoomedDetail.img, assetVersion)}`}
                alt={zoomedDetail.id}
                className={styles.lightboxImg}
              />
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
