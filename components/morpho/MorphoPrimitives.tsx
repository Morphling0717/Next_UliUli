"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Gamepad2, Gift, Mail, RotateCcw, Terminal } from "lucide-react";
import type { SiteConfig } from "@/app/admin/types";
import { DEFAULT_SITE_CONFIG } from "@/lib/site-config";
import styles from "./morpho.module.css";

export function PartsLine({ bright = false }: { bright?: boolean }) {
  return (
    <div
      className={`${styles.partsLine} ${bright ? styles.partsLineBright : ""}`}
      aria-hidden="true"
    >
      <span />
      <span />
      <span />
      <span />
      <span />
    </div>
  );
}

export function Cross({ className = "" }: { className?: string }) {
  return (
    <span className={`${styles.cross} ${className}`} aria-hidden="true">
      <span />
      <span />
    </span>
  );
}

function tokenizeForFlicker(text: string): string[] {
  // Keep ASCII/Latin words (e.g. PROJECT, _DATA, SONG_DATABASE) intact so flex/inline
  // layout never breaks mid-word, and bind Chinese opening/closing punctuation to
  // adjacent characters so quotes/periods never wrap as orphans.
  const regex = /[A-Za-z0-9_/.:-]+|\s+|[“‘（【《〈「『]+[^\s]|[”’）】》〉」』。，、！？；：]+|./g;
  const raw = text.match(regex) ?? Array.from(text);
  const tokens: string[] = [];

  for (const part of raw) {
    if (/^[”’）】》〉」』。，、！？；：]+$/.test(part) && tokens.length > 0 && !/^\s+$/.test(tokens[tokens.length - 1])) {
      tokens[tokens.length - 1] += part;
    } else {
      tokens.push(part);
    }
  }
  return tokens;
}

function buildFlickerTokenGroups(text: string) {
  const tokens = tokenizeForFlicker(text);
  const groups: Array<{
    token: string;
    isSpace: boolean;
    chars: string[];
    startIndex: number;
  }> = [];
  let offset = 0;

  for (const token of tokens) {
    const chars = Array.from(token);
    groups.push({
      token,
      isSpace: /^\s+$/.test(token),
      chars,
      startIndex: offset,
    });
    offset += chars.length;
  }

  return groups;
}

export function FlickerText({
  children,
  className = "",
  delay = 0,
  ready,
}: {
  children: string;
  className?: string;
  delay?: number;
  ready?: boolean;
}) {
  const tokenGroups = useMemo(() => buildFlickerTokenGroups(children), [children]);
  const controlled = typeof ready === "boolean";

  return (
    <span className={`${styles.flickerText} ${className}`} aria-label={children}>
      {tokenGroups.map((group, groupIdx) =>
        group.isSpace ? (
          <span key={`sp-${groupIdx}`} aria-hidden="true">
            {" "}
          </span>
        ) : (
          <span key={`tok-${groupIdx}-${group.token}`} className={styles.flickerWord}>
            {group.chars.map((char, charIdx) => {
              const globalIdx = group.startIndex + charIdx;
              return (
                <motion.span
                  key={`${char}-${globalIdx}`}
                  aria-hidden="true"
                  initial={{ opacity: 0, x: 26 }}
                  animate={
                    controlled
                      ? ready
                        ? { opacity: [0, 1, 0, 1, 0, 1], x: 0 }
                        : { opacity: 0, x: 26 }
                      : undefined
                  }
                  whileInView={controlled ? undefined : { opacity: [0, 1, 0, 1, 0, 1], x: 0 }}
                  viewport={controlled ? undefined : { once: true, margin: "-8% 0px" }}
                  transition={{
                    duration: 0.24,
                    ease: "linear",
                    delay: controlled && !ready ? 0 : delay + Math.min(globalIdx * 0.02, 0.36),
                  }}
                >
                  {char === " " ? "\u00a0" : char}
                </motion.span>
              );
            })}
          </span>
        ),
      )}
    </span>
  );
}

export function FlickerReveal({
  children,
  className = "",
  delay = 0,
  dataLive,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  dataLive?: string;
}) {
  return (
    <motion.div
      className={className}
      data-live={dataLive}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: [0, 1, 0.35, 1], y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.36, ease: "linear", delay }}
    >
      {children}
    </motion.div>
  );
}

export function MorphoEmblem({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M58 32L14 6L4 28L36 42L18 58L58 40V32Z"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <path
        d="M62 32L106 6L116 28L84 42L102 58L62 40V32Z"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <path d="M58 32L24 18L18 28L46 37" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
      <path d="M62 32L96 18L102 28L74 37" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
      <line x1="60" y1="8" x2="60" y2="56" stroke="currentColor" strokeWidth="2.4" />
      <path d="M60 12L52 2M60 12L68 2" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/** Lightweight nocturnal morpho particle starfield on 2D canvas (zero WebGL overhead). */
export function MorphoAtmosphere({ overdrive }: { overdrive: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = window.innerWidth < 768 ? 36 : 72;
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -(Math.random() * 0.35 + 0.08),
      size: Math.random() * 2 + 0.7,
      alpha: Math.random() * 0.55 + 0.15,
      tint: Math.random(),
    }));

    const draw = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -12) {
          p.y = h + 12;
          p.x = Math.random() * w;
        }
        if (p.x < -12) p.x = w + 12;
        if (p.x > w + 12) p.x = -12;

        const color = overdrive
          ? p.tint > 0.45
            ? `rgba(232, 121, 249, ${p.alpha})`
            : `rgba(45, 226, 230, ${p.alpha})`
          : p.tint > 0.55
            ? `rgba(45, 226, 230, ${p.alpha})`
            : p.tint > 0.25
              ? `rgba(27, 104, 255, ${p.alpha})`
              : `rgba(232, 244, 250, ${p.alpha * 0.75})`;

        ctx.fillStyle = color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }

      raf = window.requestAnimationFrame(draw);
    };

    raf = window.requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [overdrive]);

  return <canvas ref={canvasRef} className={styles.ambientCanvas} aria-hidden="true" />;
}

export function StageChrome({
  liveStatus,
  config,
  overdrive,
  hasTopBanner,
  mailEnabled,
  stageReady = true,
  onReplayIntro,
  onOpenMail,
  onOpenGacha,
  onOpenGame,
}: {
  liveStatus: boolean;
  config?: SiteConfig;
  overdrive: boolean;
  hasTopBanner: boolean;
  mailEnabled: boolean;
  stageReady?: boolean;
  onReplayIntro?: () => void;
  onOpenMail: () => void;
  onOpenGacha: () => void;
  onOpenGame: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dockOpen, setDockOpen] = useState(false);
  const [passedHero, setPassedHero] = useState(false);
  const slats = [0, 1, 2, 3, 4];

  const dNav = DEFAULT_SITE_CONFIG.navigation;
  const dLive = DEFAULT_SITE_CONFIG.live;
  const dMail = DEFAULT_SITE_CONFIG.mail;
  const navCfg = config?.navigation || {};
  const liveCfg = config?.live || {};
  const mailCfg = config?.mail || {};

  const roomId = liveCfg.roomId || dLive.roomId;
  const mailLabel = mailCfg.entryLabel || dMail.entryLabel;
  const mailHint = mailEnabled
    ? mailCfg.entryHint || dMail.entryHint
    : mailCfg.entryHintDisabled || dMail.entryHintDisabled;
  const gameLabel = liveCfg.gamePortalText || dLive.gamePortalText;
  const menuLinks = navCfg.menuLinks?.length ? navCfg.menuLinks : dNav.menuLinks;
  const bilibiliSpaceUrl = navCfg.bilibiliSpaceUrl || dNav.bilibiliSpaceUrl;

  useEffect(() => {
    const onScroll = () => {
      const threshold = Math.max(240, window.innerHeight * 0.45);
      setPassedHero(window.scrollY > threshold);
    };
    const rafId = window.requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setDockOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <>
      {/* Top-Left Minimal Stage Coordinate Beacon */}
      <div
        className={`${styles.cornerBeacon} ${hasTopBanner ? styles.cornerBeaconShifted : ""} ${
          !stageReady ? styles.chromeHoldTop : ""
        }`}
      >
        <a href="#home" className={styles.beaconBrand} aria-label="返回顶部">
          <MorphoEmblem className={styles.beaconGlyph} />
          <span className={styles.beaconText}>
            <span className={styles.beaconTitle}>
              {navCfg.brandTitle || dNav.brandTitle}
            </span>
            <span className={styles.beaconSub}>
              {overdrive
                ? navCfg.brandSubOverdrive || dNav.brandSubOverdrive
                : navCfg.brandSub || dNav.brandSub}
            </span>
          </span>
        </a>
        <a
          href={`https://live.bilibili.com/${roomId}`}
          target="_blank"
          rel="noreferrer"
          className={styles.beaconLiveLink}
          data-live={liveStatus ? "true" : "false"}
        >
          <span
            className={`${styles.beaconDot} ${liveStatus ? styles.beaconDotLive : ""}`}
          />
          <span>
            {liveStatus
              ? navCfg.liveOnlineBadge || dNav.liveOnlineBadge
              : navCfg.liveStandbyBadge || dNav.liveStandbyBadge}
          </span>
        </a>
      </div>

      {/* Top-Right Fixed Square MENU Shutter */}
      <header
        className={`${styles.menuTriggerWrap} ${hasTopBanner ? styles.menuTriggerShifted : ""} ${
          menuOpen || !stageReady ? styles.menuTriggerHidden : ""
        }`}
      >
        <button
          type="button"
          className={styles.menuTriggerBtn}
          onClick={() => setMenuOpen(true)}
          aria-label="打开全站导航幕布"
          aria-expanded={menuOpen}
        >
          {navCfg.menuOpenLabel || dNav.menuOpenLabel}
        </button>
      </header>

      {/* 5-Slat Venetian-Blind Curtain Drawer */}
      <AnimatePresence>
        {menuOpen ? (
          <motion.aside
            className={styles.menuOverlay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              className={styles.menuScrim}
              onClick={() => setMenuOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />

            <div className={`${styles.menuSlats} ${styles.menuSlatsCobalt}`} aria-hidden="true">
              {slats.map((slot) => (
                <motion.span
                  key={`cobalt-${slot}`}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  exit={{ scaleY: 0 }}
                  transition={{
                    duration: 0.56,
                    ease: [0.27, 0.76, 0, 1],
                    delay: slot * 0.04,
                  }}
                />
              ))}
            </div>

            <div className={`${styles.menuSlats} ${styles.menuSlatsVoid}`} aria-hidden="true">
              {slats.map((slot) => (
                <motion.span
                  key={`void-${slot}`}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  exit={{ scaleY: 0 }}
                  transition={{
                    duration: 0.56,
                    ease: [0.27, 0.76, 0, 1],
                    delay: 0.14 + slot * 0.04,
                  }}
                />
              ))}
            </div>

            <motion.div
              className={styles.menuContents}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, delay: 0.42 }}
            >
              <button
                type="button"
                className={styles.menuCloseBtn}
                onClick={() => setMenuOpen(false)}
                aria-label="关闭导航"
              >
                <span className={styles.menuCloseInner}>
                  {navCfg.menuCloseLabel || dNav.menuCloseLabel}
                </span>
              </button>

              <div>
                <div className={styles.menuTopHeader}>
                  <Cross />
                  <span>{navCfg.drawerHeader || dNav.drawerHeader}</span>
                </div>

                <nav aria-label="主站导航">
                  <ul className={styles.menuNavList}>
                    {menuLinks.map((item, idx) => (
                      <li key={`${item.href}-${idx}`} className={styles.menuNavItem}>
                        <a
                          href={item.href}
                          className={styles.menuNavLink}
                          onClick={() => setMenuOpen(false)}
                        >
                          <span className={styles.menuNavIdx}>{item.idx}</span>
                          <span className={styles.menuNavLabel}>{item.label}</span>
                          <span className={styles.menuNavCn}>{item.cn}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>

                <div className={styles.menuActionStrip}>
                  <button
                    type="button"
                    className={styles.menuActionBtn}
                    disabled={!mailEnabled}
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenMail();
                    }}
                  >
                    <small>{navCfg.drawerSysMailTag || dNav.drawerSysMailTag}</small>
                    <strong>{mailLabel}</strong>
                  </button>
                  <button
                    type="button"
                    className={styles.menuActionBtn}
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenGacha();
                    }}
                  >
                    <small>{navCfg.drawerSysGachaTag || dNav.drawerSysGachaTag}</small>
                    <strong>{navCfg.gachaMenuLabel || dNav.gachaMenuLabel}</strong>
                  </button>
                  <button
                    type="button"
                    className={styles.menuActionBtn}
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenGame();
                    }}
                  >
                    <small>{navCfg.drawerSysGameTag || dNav.drawerSysGameTag}</small>
                    <strong>{gameLabel}</strong>
                  </button>
                </div>
              </div>

              <div className={styles.menuMetaRow}>
                <div className={styles.menuMetaLeft}>
                  <span>
                    {navCfg.roomPrefix || dNav.roomPrefix} {roomId}
                  </span>
                  {onReplayIntro ? (
                    <button
                      type="button"
                      className={styles.menuReplayBtn}
                      onClick={() => {
                        setMenuOpen(false);
                        onReplayIntro();
                      }}
                    >
                      <RotateCcw size={12} />
                      <span>{navCfg.replayIntroLabel || dNav.replayIntroLabel}</span>
                    </button>
                  ) : null}
                </div>
                <div className={styles.menuRouteLinks}>
                  <a
                    href={`https://live.bilibili.com/${roomId}`}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setMenuOpen(false)}
                  >
                    {navCfg.bilibiliLiveLabel || dNav.bilibiliLiveLabel}
                  </a>
                  <a
                    href={bilibiliSpaceUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setMenuOpen(false)}
                  >
                    {navCfg.bilibiliSpaceLabel || dNav.bilibiliSpaceLabel}
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.aside>
        ) : null}
      </AnimatePresence>

      {/* Bottom-Right Tactical Console Dock */}
      <div
        className={`${styles.consoleDock} ${!stageReady ? styles.chromeHoldBottom : ""} ${
          !passedHero && !dockOpen ? styles.dockHiddenOnHero : ""
        }`}
      >
        <AnimatePresence>
          {dockOpen ? (
            <motion.div
              className={styles.dockPanel}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.2 }}
            >
              <button
                type="button"
                className={styles.dockItem}
                disabled={!mailEnabled}
                onClick={() => {
                  setDockOpen(false);
                  onOpenMail();
                }}
              >
                <span className={styles.dockItemMeta}>
                  <span className={styles.dockItemTitle}>{mailLabel}</span>
                  <span className={styles.dockItemHint}>{mailHint}</span>
                </span>
                <Mail size={16} />
              </button>

              <button
                type="button"
                className={styles.dockItem}
                onClick={() => {
                  setDockOpen(false);
                  onOpenGacha();
                }}
              >
                <span className={styles.dockItemMeta}>
                  <span className={styles.dockItemTitle}>
                    {navCfg.dockGachaTitle || dNav.dockGachaTitle}
                  </span>
                  <span className={styles.dockItemHint}>
                    {navCfg.dockGachaHint || dNav.dockGachaHint}
                  </span>
                </span>
                <Gift size={16} />
              </button>

              <button
                type="button"
                className={styles.dockItem}
                onClick={() => {
                  setDockOpen(false);
                  onOpenGame();
                }}
              >
                <span className={styles.dockItemMeta}>
                  <span className={styles.dockItemTitle}>{gameLabel}</span>
                  <span className={styles.dockItemHint}>
                    {navCfg.dockGameHint || dNav.dockGameHint}
                  </span>
                </span>
                <Gamepad2 size={16} />
              </button>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <button
          type="button"
          className={styles.dockToggle}
          onClick={() => setDockOpen((v) => !v)}
          aria-expanded={dockOpen}
          aria-label="展开互动终端（发信箱、扭蛋机、小游戏）"
        >
          <Terminal size={17} />
          <span>
            {dockOpen
              ? navCfg.dockCloseLabel || dNav.dockCloseLabel
              : navCfg.dockOpenLabel || dNav.dockOpenLabel}
          </span>
        </button>
      </div>
    </>
  );
}
