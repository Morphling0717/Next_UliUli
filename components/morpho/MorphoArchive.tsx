"use client";

/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowUpRight, LockOpen, MonitorPlay, Play } from "lucide-react";
import type { SiteConfig } from "@/app/admin/types";
import type { VideoItem } from "@/components/Dashboard";
import { DEFAULT_SITE_CONFIG } from "@/lib/site-config";
import { Cross, FlickerText, PartsLine } from "./MorphoPrimitives";
import styles from "./morpho.module.css";

function getSlideWindow(index: number, total: number) {
  if (total <= 1 || index === 0) {
    return { start: 0, end: 0.001, nextStart: 0.08, nextEnd: 0.24 };
  }
  const transitions = total - 1;
  const padStart = 0.08;
  const padEnd = 0.06;
  const span = 1 - padStart - padEnd;
  const slot = span / transitions;
  const start = padStart + (index - 1) * slot;
  const end = Math.min(1, start + slot * 0.72);
  const nextStart = padStart + index * slot;
  const nextEnd = Math.min(1, nextStart + slot * 0.72);
  return { start, end, nextStart, nextEnd };
}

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
  const { start, end, nextStart, nextEnd } = getSlideWindow(index, total);
  const dimStart = index === 0 ? (total > 1 ? getSlideWindow(1, total).start : 1) : nextStart;
  const dimEnd = index === 0 ? (total > 1 ? getSlideWindow(1, total).end : 1) : nextEnd;

  const y = useTransform(progress, [start, end], index === 0 ? ["0%", "0%"] : ["102%", "0%"]);
  const scale = useTransform(progress, [start, end], index === 0 ? [1, 1] : [0.9, 1]);
  const clipPath = useTransform(
    progress,
    [start, end],
    index === 0
      ? ["inset(0% 0% 0% 0%)", "inset(0% 0% 0% 0%)"]
      : ["inset(6% 6% 6% 6%)", "inset(0% 0% 0% 0%)"],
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
  durationPrefix,
  watchBtnLabel,
  scrollCuePrefix,
  continueCueLabel,
}: {
  featured: VideoItem[];
  datePrefix: string;
  durationPrefix: string;
  watchBtnLabel: string;
  scrollCuePrefix: string;
  continueCueLabel: string;
}) {
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start start", "end end"],
  });

  // Smooth scrub feel akin to GSAP ScrollTrigger scrub, preventing mobile touch jitter
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    mass: 0.25,
  });

  const barScaleX = useTransform(smoothProgress, [0, 1], [0.04, 1]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const total = featured.length;
    if (total <= 1) {
      setActiveIdx(0);
      return;
    }
    let next = 0;
    for (let i = 1; i < total; i += 1) {
      const { start, end } = getSlideWindow(i, total);
      const midpoint = start + (end - start) * 0.48;
      if (latest >= midpoint) {
        next = i;
      }
    }
    setActiveIdx(next);
  });

  const jumpToSlide = (idx: number) => {
    const el = timelineRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const scrollable = Math.max(0, el.offsetHeight - window.innerHeight);
    let targetRatio = 0;
    if (idx > 0 && featured.length > 1) {
      const { end, nextStart } = getSlideWindow(idx, featured.length);
      targetRatio = idx === featured.length - 1 ? 0.98 : (end + Math.min(1, nextStart)) / 2;
    }
    window.scrollTo({
      top: docTop + scrollable * targetRatio,
      behavior: "smooth",
    });
  };

  const activeVideo = featured[activeIdx] || featured[0];
  const isLastSlide = activeIdx >= featured.length - 1;

  return (
    <div ref={timelineRef} className={styles.cinemaTimeline}>
      <div className={styles.cinemaSticky}>
        <div className={styles.cinemaLeftHud}>
          <div className={styles.cinemaHudTopRow}>
            <div className={styles.cinemaCounter}>
              {String(activeIdx + 1).padStart(2, "0")}
              <span style={{ fontSize: "0.34em", color: "var(--muted)", marginLeft: 10 }}>
                / {String(featured.length).padStart(2, "0")}
              </span>
            </div>

            <div className={styles.cinemaProgressRail} role="tablist" aria-label="精选投稿切换">
              {featured.map((item, idx) => (
                <button
                  key={item.url}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIdx}
                  aria-label={`查看第 ${idx + 1} 个精选投稿`}
                  onClick={() => jumpToSlide(idx)}
                  className={styles.cinemaDotBtn}
                >
                  <span
                    className={idx === activeIdx ? styles.cinemaDotActive : styles.cinemaDot}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className={styles.cinemaScrubTrack} aria-hidden="true">
            <motion.div className={styles.cinemaScrubFill} style={{ scaleX: barScaleX }} />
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
                <span>
                  {durationPrefix} {activeVideo.length}
                </span>
              </div>
              <div className={styles.cinemaActionRow}>
                <a
                  href={activeVideo.url}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.btnShutterGhost}
                >
                  <span>
                    {watchBtnLabel}
                    <ArrowUpRight size={15} />
                  </span>
                </a>
                <span className={styles.cinemaScrollCue}>
                  {isLastSlide
                    ? continueCueLabel
                    : `${scrollCuePrefix} ${String(activeIdx + 1).padStart(2, "0")} → ${String(featured.length).padStart(2, "0")}`}
                </span>
              </div>
            </>
          ) : null}
        </div>

        <div className={styles.cinemaStackStage}>
          {featured.map((video, idx) => (
            <CinemaSlide
              key={video.url}
              video={video}
              index={idx}
              total={featured.length}
              progress={smoothProgress}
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
  const dGallery = DEFAULT_SITE_CONFIG.gallery;
  const dNav = DEFAULT_SITE_CONFIG.navigation;
  const cfg = config?.gallery || {};
  const bilibiliSpaceUrl = config?.navigation?.bilibiliSpaceUrl || dNav.bilibiliSpaceUrl;
  const datePrefix = cfg.datePrefix || dGallery.datePrefix;
  const featured = videos.slice(0, 5);

  return (
    <section id="visual-archive" className={`${styles.section} ${styles.archiveSection}`}>
      <PartsLine />

      <div className={styles.sectionHeader}>
        <div>
          <div className={styles.sectionMeta}>
            <Cross />
            <span>{cfg.sectionMeta || dGallery.sectionMeta}</span>
          </div>
          <h2 className={styles.monumentTitle}>
            <FlickerText>{cfg.titlePrefix || dGallery.titlePrefix}</FlickerText>
            <span className={styles.monumentAccent}>
              <FlickerText delay={0.12}>{cfg.titleSuffix || dGallery.titleSuffix}</FlickerText>
            </span>
          </h2>
        </div>

        <div className={styles.sectionSideBadge}>
          <div>{cfg.scrollText || dGallery.scrollText}</div>
          <div style={{ color: "var(--signal)", marginTop: 4 }}>
            {videos.length > 0
              ? `${videos.length} ${cfg.submissionsUnit || dGallery.submissionsUnit}`
              : cfg.syncingFeedText || dGallery.syncingFeedText}
          </div>
        </div>
      </div>

      {featured.length > 0 ? (
        <>
          <CinemaShowcase
            featured={featured}
            datePrefix={datePrefix}
            durationPrefix={cfg.durationPrefix || dGallery.durationPrefix}
            watchBtnLabel={cfg.watchBtnLabel || dGallery.watchBtnLabel}
            scrollCuePrefix={cfg.scrollCuePrefix || dGallery.scrollCuePrefix}
            continueCueLabel={cfg.continueCueLabel || dGallery.continueCueLabel}
          />

          {/* Complete 15-Video Architectural Contact Sheet (8 recent on mobile) */}
          <div className={styles.contactSheetWrap}>
            <div className={styles.contactSheetHead}>
              <span className={styles.contactHeadDesktop}>
                {cfg.desktopFeedHeader || dGallery.desktopFeedHeader} ({videos.length})
              </span>
              <span className={styles.contactHeadMobile}>
                {cfg.mobileFeedHeader || dGallery.mobileFeedHeader} ({Math.min(videos.length, 8)})
              </span>
              <a
                href={bilibiliSpaceUrl}
                target="_blank"
                rel="noreferrer"
                className={styles.contactSpaceLink}
              >
                <span>{cfg.openSpaceLabel || dGallery.openSpaceLabel}</span>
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
                        {datePrefix} {v.date}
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
          <span>{cfg.fallbackMessage || dGallery.fallbackMessage}</span>
          <a
            href={bilibiliSpaceUrl}
            target="_blank"
            rel="noreferrer"
            className={styles.btnShutterGhost}
          >
            <span>
              {cfg.fallbackBtnLabel || dGallery.fallbackBtnLabel}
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

  const dVideos = DEFAULT_SITE_CONFIG.videos;
  const dFooter = DEFAULT_SITE_CONFIG.footer;
  const dHero = DEFAULT_SITE_CONFIG.hero;
  const videoCfg = config?.videos || {};
  const footerCfg = config?.footer || {};

  const currentVideoBase = isUnlocked ? "/video/2.mp4" : "/video/1.mp4";
  const currentVideo = configVersion
    ? `${currentVideoBase}?v=${configVersion}`
    : currentVideoBase;
  const rawFeedLabel = isUnlocked
    ? videoCfg.hiddenTitle || dVideos.hiddenTitle
    : videoCfg.unlockedTitle || dVideos.unlockedTitle;
  const cleanFeedLabel = stripLeadingEmoji(rawFeedLabel);
  const finaleSubtitle =
    (footerCfg.finaleSubtitle && footerCfg.finaleSubtitle.trim()) ||
    config?.hero?.subtitle ||
    dHero.subtitle;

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
            <span>{videoCfg.sectionMeta || dVideos.sectionMeta}</span>
          </div>
          <h2 className={styles.monumentTitle}>
            <FlickerText>
              {isUnlocked
                ? videoCfg.hiddenTitlePrefix || dVideos.hiddenTitlePrefix
                : videoCfg.titlePrefix || dVideos.titlePrefix}
            </FlickerText>
            <span className={styles.monumentAccent}>
              <FlickerText delay={0.12}>
                {isUnlocked
                  ? videoCfg.hiddenTitleSuffix || dVideos.hiddenTitleSuffix
                  : videoCfg.titleSuffix || dVideos.titleSuffix}
              </FlickerText>
            </span>
          </h2>
        </div>

        <div className={styles.sectionSideBadge}>
          <div>
            {isUnlocked
              ? videoCfg.channelHidden || dVideos.channelHidden
              : videoCfg.channelNormal || dVideos.channelNormal}
          </div>
          <div style={{ color: "var(--signal)", marginTop: 4 }}>
            {isUnlocked
              ? videoCfg.signalHidden || dVideos.signalHidden
              : videoCfg.signalNormal || dVideos.signalNormal}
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
          <span>
            {isUnlocked
              ? videoCfg.monitorStatusHidden || dVideos.monitorStatusHidden
              : videoCfg.monitorStatusNormal || dVideos.monitorStatusNormal}
          </span>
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
          <div className={styles.shutterCaptionBig}>
            {footerCfg.finaleTitle || dFooter.finaleTitle}
          </div>
          <div className={styles.shutterCaptionSub}>{finaleSubtitle}</div>
        </div>
      </div>

      {/* Structural Footer */}
      <footer className={styles.footer}>
        <p className={styles.footerCopy}>{footerText}</p>
      </footer>
    </section>
  );
}
