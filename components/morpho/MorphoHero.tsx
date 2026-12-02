"use client";

/* eslint-disable @next/next/no-img-element */

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Radio } from "lucide-react";
import type { SiteConfig } from "@/app/admin/types";
import { Cross, FlickerText, MorphoEmblem, PartsLine } from "./MorphoPrimitives";
import styles from "./morpho.module.css";

export function MorphoHero({
  stats,
  liveStatus,
  config,
  overdrive,
  assetVersion,
}: {
  stats: string | number;
  liveStatus: boolean;
  config?: SiteConfig;
  overdrive: boolean;
  assetVersion?: number;
}) {
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.12]);
  const lockupOpacity = useTransform(scrollYProgress, [0, 0.78], [1, 0.08]);

  const heroCfg = config?.hero || {};
  const liveCfg = config?.live || {};
  const roomId = liveCfg.roomId || "1900561793";
  const versionQuery = assetVersion ? `?v=${assetVersion}` : "";

  const scrollToSongs = () => {
    const el = document.getElementById("song-system");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const marqueeItems = [
    heroCfg.code || "PROJECT CODE: SIGUAULI",
    overdrive
      ? "PROTOCOL OVERDRIVE ACTIVE // HIDDEN STAGE UNLOCKED"
      : liveStatus
        ? `ON AIR NOW // BILIBILI ROOM ${roomId}`
        : `BILIBILI LIVE ROOM ${roomId} // ${liveCfg.schedule?.evening || "晚场: 17:00 - 20:00"}`,
    heroCfg.subtitle || "蝴蝶梦中歌唱，彼方沉眠",
    "TAP SPECIMEN 10X OR ENTER KONAMI CODE TO FLIP REALITY",
  ];

  return (
    <section id="home" ref={heroRef} className={styles.hero}>
      <PartsLine bright />

      {/* Full-Bleed Idol Stage Key Visual */}
      <motion.div className={styles.heroBg} style={{ y: bgY, scale: bgScale }}>
        <img
          src={`/Background.webp${versionQuery}`}
          alt="丝瓜Uli PROJECT BLUE MORPHO 主视觉"
          className={styles.heroBgImg}
          fetchPriority="high"
        />
        <div className={styles.heroBgScrim} />
        <div className={styles.heroDust} />
      </motion.div>

      {/* Architectural Ghost Typography */}
      <div className={styles.heroGhostWord} aria-hidden="true">
        {overdrive ? "OVERDRIVE" : "MORPHO 02"}
      </div>

      {/* Left & Right Editorial Axis Telemetry */}
      <div className={styles.heroSideLeft}>
        <span>{heroCfg.code || "PROJECT CODE: SIGUAULI"}</span>
        <span style={{ opacity: 0.65 }}>
          {overdrive ? "REALITY_LAYER // INVERTED" : "SIGNAL // NOCTURNAL STAGE"}
        </span>
      </div>

      <div className={styles.heroSideRight} aria-hidden="true">
        VIRTUAL IDOL // MORPHO STAGE UNIT 02
      </div>

      {/* Main Lower-Stage Idol Lockup (keeps Uli's face & butterfly mic unobstructed) */}
      <motion.div className={styles.heroStageCenter} style={{ opacity: lockupOpacity }}>
        <div className={styles.heroLockup}>
          <div className={styles.heroCrestRow}>
            <MorphoEmblem className={styles.heroCrestIcon} />
            <Cross />
            <span>{overdrive ? "HIDDEN PROTOCOL // 02" : "VIRTUAL SINGER // STAGE 02"}</span>
          </div>

          <h2 className={styles.heroHeadline}>
            <FlickerText delay={0.18}>
              {heroCfg.title || "“大家好。初次入梦，幸会”"}
            </FlickerText>
          </h2>

          <h1 className={styles.heroCalligraphy}>
            {heroCfg.subtitle || "蝴蝶梦中歌唱，彼方沉眠"}
          </h1>
        </div>

        <aside className={styles.heroRightTelemetry}>
          <div className={styles.heroTelemetryTop}>
            <span>{overdrive ? "SYS // OVERDRIVE" : "SYS // ONLINE"}</span>
            <span>{liveStatus ? "● LIVE NOW" : "○ STANDBY"}</span>
          </div>

          <p className={styles.heroProjectName}>
            {heroCfg.projectName || "“项目名称: 丝瓜ULI”"}
          </p>

          <p className={styles.heroStatusLine}>
            <span>{heroCfg.statusText || "项目状态: 存活"}</span>
            <span aria-hidden="true">{"//"}</span>
            <span>
              {heroCfg.followersText || "现有追随者:"}{" "}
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
                {heroCfg.startBtn || "START_STAGE"}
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
                {liveStatus ? liveCfg.liveNowText || "LIVE NOW" : "LIVE ROOM"}
                <ArrowUpRight size={14} />
              </span>
            </a>
          </div>
        </aside>
      </motion.div>

      {/* Flush Corner Marquee Bar */}
      <a href="#live-section" className={styles.heroMarquee}>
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
      </a>

      {/* Scroll Rail */}
      <a href="#model-section" className={styles.heroScrollRail}>
        <span>{heroCfg.scrollText || "SCROLL"}</span>
        <span className={styles.heroScrollBar} />
        <span>01 / 06</span>
      </a>
    </section>
  );
}
