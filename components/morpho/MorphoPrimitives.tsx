"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Gamepad2, Gift, Mail, Terminal } from "lucide-react";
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

export function FlickerText({
  children,
  className = "",
  delay = 0,
}: {
  children: string;
  className?: string;
  delay?: number;
}) {
  const chars = useMemo(() => Array.from(children), [children]);

  return (
    <span className={`${styles.flickerText} ${className}`} aria-label={children}>
      {chars.map((char, index) => (
        <motion.span
          key={`${char}-${index}`}
          aria-hidden="true"
          initial={{ opacity: 0, x: 26 }}
          whileInView={{ opacity: [0, 1, 0, 1, 0, 1], x: 0 }}
          viewport={{ once: true, margin: "-8% 0px" }}
          transition={{
            duration: 0.24,
            ease: "linear",
            delay: delay + Math.min(index * 0.02, 0.36),
          }}
        >
          {char === " " ? "\u00a0" : char}
        </motion.span>
      ))}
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

const MENU_LINKS = [
  { idx: "01", label: "STAGE", cn: "入梦主舞台", href: "#home" },
  { idx: "02", label: "SPECIMEN", cn: "角色机能档案", href: "#model-section" },
  { idx: "03", label: "LIVE_SIGNAL", cn: "直播信号与频道", href: "#live-section" },
  { idx: "04", label: "SONG_DECK", cn: "点歌控制台", href: "#song-system" },
  { idx: "05", label: "ARCHIVE", cn: "B站投稿影院", href: "#visual-archive" },
  { idx: "06", label: "BROADCAST", cn: "站内影像监视器", href: "#video-feed" },
];

export function StageChrome({
  liveStatus,
  roomId,
  overdrive,
  hasTopBanner,
  mailEnabled,
  mailLabel,
  gameLabel,
  onOpenMail,
  onOpenGacha,
  onOpenGame,
}: {
  liveStatus: boolean;
  roomId: string;
  overdrive: boolean;
  hasTopBanner: boolean;
  mailEnabled: boolean;
  mailLabel: string;
  gameLabel: string;
  onOpenMail: () => void;
  onOpenGacha: () => void;
  onOpenGame: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dockOpen, setDockOpen] = useState(false);
  const slats = [0, 1, 2, 3, 4];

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
        className={`${styles.cornerBeacon} ${hasTopBanner ? styles.cornerBeaconShifted : ""}`}
      >
        <a href="#home" className={styles.beaconBrand} aria-label="返回顶部">
          <MorphoEmblem className={styles.beaconGlyph} />
          <span className={styles.beaconText}>
            <span className={styles.beaconTitle}>ULIULI</span>
            <span className={styles.beaconSub}>
              {overdrive ? "OVERDRIVE // 02" : "BLUE MORPHO // 02"}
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
          <span>{liveStatus ? "ON AIR" : "STANDBY"}</span>
        </a>
      </div>

      {/* Top-Right Fixed Square MENU Shutter */}
      <header
        className={`${styles.menuTriggerWrap} ${hasTopBanner ? styles.menuTriggerShifted : ""} ${
          menuOpen ? styles.menuTriggerHidden : ""
        }`}
      >
        <button
          type="button"
          className={styles.menuTriggerBtn}
          onClick={() => setMenuOpen(true)}
          aria-label="打开全站导航幕布"
          aria-expanded={menuOpen}
        >
          MENU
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
                <span className={styles.menuCloseInner}>CLOSE</span>
              </button>

              <div>
                <div className={styles.menuTopHeader}>
                  <Cross />
                  <span>PROJECT BLUE MORPHO // NAVIGATION</span>
                </div>

                <nav aria-label="主站导航">
                  <ul className={styles.menuNavList}>
                    {MENU_LINKS.map((item) => (
                      <li key={item.href} className={styles.menuNavItem}>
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
                    <small>SYS // 01</small>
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
                    <small>SYS // 02</small>
                    <strong>表情包扭蛋机</strong>
                  </button>
                  <button
                    type="button"
                    className={styles.menuActionBtn}
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenGame();
                    }}
                  >
                    <small>SYS // 03</small>
                    <strong>{gameLabel}</strong>
                  </button>
                </div>
              </div>

              <div className={styles.menuMetaRow}>
                <span>ROOM // {roomId}</span>
                <div className={styles.menuRouteLinks}>
                  <a
                    href={`https://live.bilibili.com/${roomId}`}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setMenuOpen(false)}
                  >
                    BILIBILI LIVE ↗
                  </a>
                  <a
                    href="https://space.bilibili.com/3546779356235807"
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setMenuOpen(false)}
                  >
                    BILIBILI SPACE ↗
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.aside>
        ) : null}
      </AnimatePresence>

      {/* Bottom-Left Tactical Console Dock */}
      <div className={styles.consoleDock}>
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
                  <span className={styles.dockItemHint}>
                    {mailEnabled ? "匿名投信给 Uli" : "暂未开放"}
                  </span>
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
                  <span className={styles.dockItemTitle}>扭蛋机</span>
                  <span className={styles.dockItemHint}>抽取收藏表情包</span>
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
                  <span className={styles.dockItemHint}>名字大乱斗 · DGP</span>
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
          <span>{dockOpen ? "CLOSE" : "SYS"}</span>
        </button>
      </div>
    </>
  );
}
