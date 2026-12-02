"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Radio } from "lucide-react";
import type { SiteConfig } from "@/app/admin/types";
import { DEFAULT_SITE_CONFIG } from "@/lib/site-config";
import { Cross, FlickerText, MorphoEmblem, PartsLine } from "./MorphoPrimitives";
import styles from "./morpho.module.css";

export function MorphoHero({
  stats,
  liveStatus,
  config,
  overdrive,
  assetVersion,
  stageReady = true,
  introRunId = 0,
}: {
  stats: string | number;
  liveStatus: boolean;
  config?: SiteConfig;
  overdrive: boolean;
  assetVersion?: number;
  stageReady?: boolean;
  introRunId?: number;
}) {
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.12]);
  const lockupOpacity = useTransform(scrollYProgress, [0, 0.78], [1, 0.08]);

  const dHero = DEFAULT_SITE_CONFIG.hero;
  const dLive = DEFAULT_SITE_CONFIG.live;
  const heroCfg = config?.hero || {};
  const liveCfg = config?.live || {};
  const roomId = liveCfg.roomId || dLive.roomId;
  const versionQuery = assetVersion ? `?v=${assetVersion}` : "";

  const scrollToSongs = () => {
    const el = document.getElementById("song-system");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const eveningSchedule = liveCfg.schedule?.evening || dLive.schedule.evening;
  const marqueeMiddle = overdrive
    ? heroCfg.marqueeOverdriveText || dHero.marqueeOverdriveText
    : liveStatus
      ? (heroCfg.marqueeLiveTemplate || dHero.marqueeLiveTemplate).replace(/\{roomId\}/g, roomId)
      : (heroCfg.marqueeStandbyTemplate || dHero.marqueeStandbyTemplate)
          .replace(/\{roomId\}/g, roomId)
          .replace(/\{schedule\}/g, eveningSchedule);

  const marqueeItems = [
    heroCfg.code || dHero.code,
    marqueeMiddle,
    heroCfg.subtitle || dHero.subtitle,
  ];

  return (
    <section id="home" ref={heroRef} className={styles.hero}>
      <PartsLine bright />

      {/* Full-Bleed Idol Stage Key Visual */}
      <motion.div className={styles.heroBg} style={{ y: bgY, scale: bgScale }}>
        <motion.img
          key={`hero-bg-${introRunId}`}
          src={`/Background.webp${versionQuery}`}
          alt="丝瓜Uli PROJECT BLUE MORPHO 主视觉"
          className={styles.heroBgImg}
          fetchPriority="high"
          initial={{ scale: 1.11, filter: "contrast(1.06) saturate(1.08) brightness(0.66)" }}
          animate={
            stageReady
              ? { scale: 1, filter: "contrast(1.06) saturate(1.08) brightness(1)" }
              : { scale: 1.11, filter: "contrast(1.06) saturate(1.08) brightness(0.66)" }
          }
          transition={{ duration: 0.96, ease: [0.22, 1, 0.36, 1] }}
        />
        <div className={styles.heroBgScrim} />
        <div className={styles.heroDust} />
        <motion.div
          key={`hero-sweep-${introRunId}`}
          className={styles.heroStageSweep}
          aria-hidden="true"
          initial={{ x: "-120%", opacity: 0 }}
          animate={
            stageReady
              ? { x: "135%", opacity: [0, 0.72, 0] }
              : { x: "-120%", opacity: 0 }
          }
          transition={{ duration: 1.05, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
        />
      </motion.div>

      {/* Architectural Ghost Typography */}
      <motion.div
        className={styles.heroGhostWord}
        aria-hidden="true"
        initial={{ opacity: 0, letterSpacing: "0.22em" }}
        animate={
          stageReady
            ? { opacity: 1, letterSpacing: "0.08em" }
            : { opacity: 0, letterSpacing: "0.22em" }
        }
        transition={{ duration: 0.9, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
      >
        {overdrive
          ? heroCfg.ghostWordOverdrive || dHero.ghostWordOverdrive
          : heroCfg.ghostWord || dHero.ghostWord}
      </motion.div>

      {/* Left & Right Editorial Axis Telemetry */}
      <motion.div
        className={styles.heroSideLeft}
        initial={{ opacity: 0, x: -16 }}
        animate={stageReady ? { opacity: 1, x: 0 } : { opacity: 0, x: -16 }}
        transition={{ duration: 0.55, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
      >
        <span>{heroCfg.code || dHero.code}</span>
        <span style={{ opacity: 0.65 }}>
          {overdrive
            ? heroCfg.sideSignalOverdriveText || dHero.sideSignalOverdriveText
            : heroCfg.sideSignalText || dHero.sideSignalText}
        </span>
      </motion.div>

      <motion.div
        className={styles.heroSideRight}
        aria-hidden="true"
        initial={{ opacity: 0, y: -18 }}
        animate={stageReady ? { opacity: 1, y: 0 } : { opacity: 0, y: -18 }}
        transition={{ duration: 0.55, delay: 0.42, ease: [0.22, 1, 0.36, 1] }}
      >
        {heroCfg.sideRightText || dHero.sideRightText}
      </motion.div>

      {/* Main Lower-Stage Idol Lockup (keeps Uli's face & butterfly mic unobstructed) */}
      <motion.div className={styles.heroStageCenter} style={{ opacity: lockupOpacity }}>
        <div className={styles.heroLockup}>
          <motion.div
            className={styles.heroCrestRow}
            initial={{ opacity: 0, x: -18 }}
            animate={stageReady ? { opacity: 1, x: 0 } : { opacity: 0, x: -18 }}
            transition={{ duration: 0.48, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          >
            <MorphoEmblem className={styles.heroCrestIcon} />
            <Cross />
            <span>
              {overdrive
                ? heroCfg.crestTagOverdrive || dHero.crestTagOverdrive
                : heroCfg.crestTag || dHero.crestTag}
            </span>
          </motion.div>

          <h2 className={styles.heroHeadline}>
            <FlickerText key={`hero-headline-${introRunId}`} delay={0.2} ready={stageReady}>
              {heroCfg.title || dHero.title}
            </FlickerText>
          </h2>

          <motion.h1
            className={styles.heroCalligraphy}
            initial={{ opacity: 0, y: 16 }}
            animate={stageReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.56, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
          >
            {heroCfg.subtitle || dHero.subtitle}
          </motion.h1>
        </div>

        <motion.aside
          className={styles.heroRightTelemetry}
          initial={{ opacity: 0, y: 26 }}
          animate={stageReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 26 }}
          transition={{ duration: 0.56, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className={styles.heroTelemetryTop}>
            <span>
              {overdrive
                ? heroCfg.telemetrySystemOverdrive || dHero.telemetrySystemOverdrive
                : heroCfg.telemetrySystemOnline || dHero.telemetrySystemOnline}
            </span>
            <span>
              {liveStatus
                ? heroCfg.telemetryLiveLabel || dHero.telemetryLiveLabel
                : heroCfg.telemetryStandbyLabel || dHero.telemetryStandbyLabel}
            </span>
          </div>

          <p className={styles.heroProjectName}>
            {heroCfg.projectName || dHero.projectName}
          </p>

          <p className={styles.heroStatusLine}>
            <span>{heroCfg.statusText || dHero.statusText}</span>
            <span aria-hidden="true">{"//"}</span>
            <span>
              {heroCfg.followersText || dHero.followersText}{" "}
              <strong className={styles.heroStatusValue}>{stats}</strong>
            </span>
          </p>

          <div className={styles.heroCtaRow}>
            <button
              type="button"
              onClick={scrollToSongs}
              className={styles.btnShutterPrimary}
            >
              <span>
                {heroCfg.startBtn || dHero.startBtn}
                <ArrowDownRight size={15} />
              </span>
            </button>

            <a
              href={`https://live.bilibili.com/${roomId}`}
              target="_blank"
              rel="noreferrer"
              className={styles.btnShutterGhost}
            >
              <span>
                <Radio size={14} />
                {liveStatus
                  ? liveCfg.liveNowText || dLive.liveNowText
                  : heroCfg.liveRoomBtnText || dHero.liveRoomBtnText}
                <ArrowUpRight size={14} />
              </span>
            </a>
          </div>
        </motion.aside>
      </motion.div>

      {/* Flush Corner Marquee Bar */}
      <motion.a
        href="#live-section"
        className={styles.heroMarquee}
        initial={{ opacity: 0, x: -48 }}
        animate={stageReady ? { opacity: 1, x: 0 } : { opacity: 0, x: -48 }}
        transition={{ duration: 0.56, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className={styles.heroMarqueeTrack}>
          {[0, 1].map((dup) => (
            <div key={dup} className={styles.heroMarqueeGroup}>
              {marqueeItems.map((line, i) => (
                <span key={`${dup}-${i}`} className={styles.heroMarqueeItem}>
                  <Cross />
                  {line}
                </span>
              ))}
            </div>
          ))}
        </div>
      </motion.a>

      {/* Scroll Rail */}
      <motion.a
        href="#model-section"
        className={styles.heroScrollRail}
        initial={{ opacity: 0, y: 12 }}
        animate={stageReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
        transition={{ duration: 0.48, delay: 0.44, ease: [0.22, 1, 0.36, 1] }}
      >
        <span>{heroCfg.scrollText || dHero.scrollText}</span>
        <span className={styles.heroScrollBar} />
        <span>{heroCfg.scrollIndexText || dHero.scrollIndexText}</span>
      </motion.a>
    </section>
  );
}
