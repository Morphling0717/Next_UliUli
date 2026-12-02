"use client";

/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ArrowUpRight, LockOpen, MonitorPlay, Play } from "lucide-react";
import type { SiteConfig } from "@/app/admin/types";
import type { VideoItem } from "@/components/Dashboard";
import { Cross, FlickerText, PartsLine } from "./MorphoPrimitives";
import styles from "./morpho.module.css";

function CinemaSlide({
  video,
  index,
  total,
  progress,
}: {
  video: VideoItem;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const step = 1 / Math.max(total, 1);
  const start = index === 0 ? 0 : Math.max(0, (index - 0.55) * step);
  const end = index === 0 ? 0.001 : Math.min(1, (index + 0.15) * step);
  const dimStart = Math.min(1, (index + 0.45) * step);
  const dimEnd = Math.min(1, (index + 1.05) * step);

  const y = useTransform(progress, [start, end], index === 0 ? ["0%", "0%"] : ["102%", "0%"]);
  const scale = useTransform(progress, [start, end], index === 0 ? [1, 1] : [0.84, 1]);
  const clipPath = useTransform(
    progress,
    [start, end],
    index === 0
      ? ["inset(0% 0% 0% 0%)", "inset(0% 0% 0% 0%)"]
      : ["inset(8% 8% 8% 8%)", "inset(0% 0% 0% 0%)"],
  );
  const overlayOpacity = useTransform(
    progress,
    [dimStart, dimEnd],
    index < total - 1 ? [0, 0.72] : [0, 0],
  );

  return (
    <motion.a
      href={video.url}
      target="_blank"
      rel="noreferrer"
      className={styles.cinemaSlide}
      style={{ y, scale, clipPath, zIndex: index + 1 }}
    >
      <img
        src={video.pic.replace(/^http:/, "https:")}
        alt={video.title}
        referrerPolicy="no-referrer"
        className={styles.cinemaSlideImg}
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = "/og-image.jpg";
        }}
      />
      <motion.div className={styles.cinemaSlideOverlay} style={{ opacity: overlayOpacity }} />
      <span className={styles.cinemaSlideBadge}>
        #{String(index + 1).padStart(2, "0")} · {video.length}
      </span>
    </motion.a>
  );
}

function CinemaShowcase({
  featured,
  datePrefix,
}: {
  featured: VideoItem[];
  datePrefix: string;
}) {
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const next = Math.min(featured.length - 1, Math.floor(latest * featured.length));
    setActiveIdx(next);
  });

  const activeVideo = featured[activeIdx] || featured[0];

  return (
    <div ref={timelineRef} className={styles.cinemaTimeline}>
      <div className={styles.cinemaSticky}>
        <div className={styles.cinemaLeftHud}>
          <div className={styles.cinemaCounter}>
            {String(activeIdx + 1).padStart(2, "0")}
            <span style={{ fontSize: "0.34em", color: "var(--muted)", marginLeft: 10 }}>
              / {String(featured.length).padStart(2, "0")}
            </span>
          </div>

          {activeVideo ? (
            <>
              <h3 className={styles.cinemaVideoTitle}>{activeVideo.title}</h3>
              <div className={styles.cinemaVideoMeta}>
                <span>
                  {datePrefix} {activeVideo.date}
                </span>
                <span>
                  <Play size={12} style={{ display: "inline", marginRight: 5 }} />
                  {activeVideo.play}
                </span>
                <span>LEN // {activeVideo.length}</span>
              </div>
              <div>
                <a
                  href={activeVideo.url}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.btnShutterGhost}
                >
                  <span>
                    WATCH ON BILIBILI
                    <ArrowUpRight size={15} />
                  </span>
                </a>
              </div>
            </>
          ) : null}

          <div className={styles.cinemaProgressRail} aria-hidden="true">
            {featured.map((item, idx) => (
              <span key={item.url} className={styles.cinemaDotWrap}>
                <span
                  className={idx === activeIdx ? styles.cinemaDotActive : styles.cinemaDot}
                />
              </span>
            ))}
          </div>
        </div>

        <div className={styles.cinemaStackStage}>
          {featured.map((video, idx) => (
            <CinemaSlide
              key={video.url}
              video={video}
              index={idx}
              total={featured.length}
              progress={scrollYProgress}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function MorphoVisualArchive({
  videos,
  config,
}: {
  videos: VideoItem[];
  config?: SiteConfig;
}) {
  const cfg = config?.gallery || {};
  const featured = videos.slice(0, 5);

  return (
    <section id="visual-archive" className={`${styles.section} ${styles.archiveSection}`}>
      <PartsLine />

      <div className={styles.sectionHeader}>
        <div>
          <div className={styles.sectionMeta}>
            <Cross />
            <span>ACT 05 // BILIBILI TRANSMISSION CINEMA</span>
          </div>
          <h2 className={styles.monumentTitle}>
            <FlickerText>{cfg.titlePrefix || "VISUAL"}</FlickerText>
            <span className={styles.monumentAccent}>
              <FlickerText delay={0.12}>{cfg.titleSuffix || "_ARCHIVE"}</FlickerText>
            </span>
          </h2>
        </div>

        <div className={styles.sectionSideBadge}>
          <div>{cfg.scrollText || "SCROLL TO EXPLORE >>>"}</div>
          <div style={{ color: "var(--signal)", marginTop: 4 }}>
            {videos.length > 0 ? `${videos.length} LIVE SUBMISSIONS` : "SYNCING BILIBILI FEED"}
          </div>
        </div>
      </div>

      {featured.length > 0 ? (
        <>
          <CinemaShowcase featured={featured} datePrefix={cfg.datePrefix || "DATE //"} />

          {/* Complete 15-Video Architectural Contact Sheet */}
          <div className={styles.contactSheetWrap}>
            <div className={styles.contactSheetHead}>
              <span>COMPLETE FEED // 全部最新投稿 ({videos.length})</span>
              <a
                href="https://space.bilibili.com/3546779356235807"
                target="_blank"
                rel="noreferrer"
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                OPEN BILIBILI SPACE
                <ArrowUpRight size={14} />
              </a>
            </div>

            <div className={styles.contactSheetGrid}>
              {videos.map((v, idx) => (
                <a
                  key={`${v.url}-${idx}`}
                  href={v.url}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.contactCard}
                >
                  <div className={styles.contactThumbWrap}>
                    <img
                      src={v.pic.replace(/^http:/, "https:")}
                      alt={v.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className={styles.contactThumb}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/og-image.jpg";
                      }}
                    />
                    <span className={styles.contactDuration}>{v.length}</span>
                  </div>
                  <div className={styles.contactBody}>
                    <div className={styles.contactMeta}>
                      <span>
                        {cfg.datePrefix || "DATE //"} {v.date}
                      </span>
                      <span>#{String(idx + 1).padStart(2, "0")}</span>
                    </div>
                    <h4 className={styles.contactTitle}>{v.title}</h4>
                    <div
                      style={{
                        marginTop: "auto",
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: 11,
                        color: "var(--muted)",
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <Play size={11} />
                      <span>{v.play}</span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className={styles.archiveFallback}>
          <span>{"/// WAITING FOR BILIBILI UPSTREAM SIGNAL — VISIT SPACE DIRECTLY ///"}</span>
          <a
            href="https://space.bilibili.com/3546779356235807"
            target="_blank"
            rel="noreferrer"
            className={styles.btnShutterGhost}
          >
            <span>
              BILIBILI SPACE
              <ArrowUpRight size={14} />
            </span>
          </a>
        </div>
      )}
    </section>
  );
}

function stripLeadingEmoji(raw: string): string {
  return raw.replace(/^[\p{Emoji_Presentation}\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, "").trim() || raw.trim();
}

export function MorphoBroadcastFinale({
  isUnlocked,
  config,
  configVersion,
  footerText,
}: {
  isUnlocked: boolean;
  config?: SiteConfig;
  configVersion?: number;
  footerText: string;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const shutterRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: shutterRef,
    offset: ["start end", "end start"],
  });
  const finaleY = useTransform(scrollYProgress, [0, 1], [-48, 48]);

  const currentVideoBase = isUnlocked ? "/video/2.mp4" : "/video/1.mp4";
  const currentVideo = configVersion
    ? `${currentVideoBase}?v=${configVersion}`
    : currentVideoBase;
  const rawFeedLabel = isUnlocked
    ? config?.videos?.hiddenTitle || "HIDDEN_ARCHIVE_UNLOCKED"
    : config?.videos?.unlockedTitle || "SYSTEM_VIDEO_FEED";
  const cleanFeedLabel = stripLeadingEmoji(rawFeedLabel);

  useEffect(() => {
    if (isUnlocked && videoRef.current) {
      const v = videoRef.current;
      v.currentTime = 56;
      v.muted = false;
      v.play().catch((e) => console.warn("Video play failed:", e));
    }
  }, [isUnlocked]);

  return (
    <section id="video-feed" className={`${styles.section} ${styles.broadcastSection}`}>
      <PartsLine />

      <div className={styles.sectionHeader}>
        <div>
          <div className={styles.sectionMeta}>
            <Cross />
            <span>ACT 06 // LOCAL BROADCAST MONITOR</span>
          </div>
          <h2 className={styles.monumentTitle}>
            <FlickerText>{isUnlocked ? "HIDDEN_" : "SYSTEM_"}</FlickerText>
            <span className={styles.monumentAccent}>
              <FlickerText delay={0.12}>{isUnlocked ? "ARCHIVE" : "FEED"}</FlickerText>
            </span>
          </h2>
        </div>

        <div className={styles.sectionSideBadge}>
          <div>{isUnlocked ? "CH-99 // OVERDRIVE STREAM" : "CH-01 // STAGE LOOP"}</div>
          <div style={{ color: "var(--signal)", marginTop: 4 }}>
            {isUnlocked ? "AUDIO UNLOCKED · 00:56" : "LOCAL SIGNAL · 16:9"}
          </div>
        </div>
      </div>

      {/* Brutalist Broadcast Monitor */}
      <div className={styles.monitorWrap}>
        <div className={styles.monitorBar}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            {isUnlocked ? <LockOpen size={14} aria-hidden="true" /> : <MonitorPlay size={14} aria-hidden="true" />}
            <span>{cleanFeedLabel}</span>
          </span>
          <span>{isUnlocked ? "PROTOCOL_02 // ACTIVE" : "LIVE_LOOP // READY"}</span>
        </div>
        <video
          ref={videoRef}
          key={currentVideo}
          src={currentVideo}
          controls
          autoPlay
          loop
          muted={!isUnlocked}
          playsInline
          className={styles.monitorVideo}
        />
      </div>

      {/* 20-Slat Shutter Closing Key Visual */}
      <div ref={shutterRef} className={styles.shutterFinale}>
        <motion.div className={styles.shutterImageWrap} style={{ y: finaleY }}>
          <img
            src="/Background.webp"
            alt="PROJECT BLUE MORPHO 终幕主视觉"
            className={styles.shutterImage}
          />
        </motion.div>
        <div className={styles.shutterShade} aria-hidden="true" />
        <div className={styles.shutterSlats} aria-hidden="true">
          {Array.from({ length: 20 }).map((_, index) => (
            <motion.div
              key={index}
              className={styles.shutterSlat}
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: false, margin: "-8% 0px" }}
              transition={{ duration: 0.35, delay: index * 0.025, ease: "linear" }}
            />
          ))}
        </div>
        <div className={styles.shutterCaption}>
          <div className={styles.shutterCaptionBig}>BLUE MORPHO // 02</div>
          <div className={styles.shutterCaptionSub}>
            {config?.hero?.subtitle || "蝴蝶梦中歌唱，彼方沉眠"}
          </div>
        </div>
      </div>

      {/* Structural Footer */}
      <footer className={styles.footer}>
        <p className={styles.footerCopy}>{footerText}</p>
        <div className={styles.footerCheatHint} aria-hidden="true">
          ↑ ↑ ↓ ↓ ← → ← → B A
        </div>
      </footer>
    </section>
  );
}
