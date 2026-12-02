"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence } from "framer-motion";

import ErrorBoundary from "./ErrorBoundary";
import { GameModal } from "./GameModal";
import { GachaSystem } from "./Gacha";
import { GoldenLuckModal, ToastContainer } from "./UI";
import { GlobalMailBanner } from "./mail/GlobalMailBanner";
import { MailSendModal, type MailTexts } from "./mail/MailSendModal";
import type { SongItem as SongSystemSongItem } from "./SongSystem";
import type { VideoItem } from "./Dashboard";
import type { SiteConfig } from "@/app/admin/types";
import { DEFAULT_SITE_CONFIG } from "@/lib/site-config";

import { MorphoEntrance, type IntroPhase } from "./morpho/MorphoEntrance";
import { MorphoAtmosphere, StageChrome } from "./morpho/MorphoPrimitives";
import { MorphoHero } from "./morpho/MorphoHero";
import { MorphoSpecimen } from "./morpho/MorphoSpecimen";
import { MorphoLiveDeck } from "./morpho/MorphoLiveDeck";
import { MorphoSongDeck } from "./morpho/MorphoSongDeck";
import { MorphoBroadcastFinale, MorphoVisualArchive } from "./morpho/MorphoArchive";
import styles from "./morpho/morpho.module.css";

const MorphoPet = dynamic(
  () => import("./morpho/MorphoPet").then((m) => ({ default: m.MorphoPet })),
  { ssr: false, loading: () => null },
);

interface NotificationItem {
  id: number;
  message: string;
}

export interface HomeClientProps {
  initialSiteConfig: SiteConfig;
  initialConfigVersion: number;
  initialSongs: SongSystemSongItem[];
  initialHiddenSongs: SongSystemSongItem[];
}

export default function HomeClient({
  initialSiteConfig,
  initialConfigVersion,
  initialSongs,
  initialHiddenSongs,
}: HomeClientProps) {
  const [stats, setStats] = useState<string | number>(
    initialSiteConfig?.hero?.statsLoadingText || DEFAULT_SITE_CONFIG.hero.statsLoadingText,
  );
  const [liveStatus, setLiveStatus] = useState(false);
  const [videos, setVideos] = useState<VideoItem[]>([]);

  const [isUnlocked, setIsUnlocked] = useState(false);
  const [tapCount, setTapCount] = useState(0);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isGoldenModalOpen, setIsGoldenModalOpen] = useState(false);
  const [isGameOpen, setIsGameOpen] = useState(false);
  const [isMailOpen, setIsMailOpen] = useState(false);
  const [isGachaOpen, setIsGachaOpen] = useState(false);

  const [introPhase, setIntroPhase] = useState<IntroPhase>("curtain");
  const [introRunId, setIntroRunId] = useState(0);
  const introTimersRef = useRef<number[]>([]);

  const clearIntroTimers = useCallback(() => {
    for (const id of introTimersRef.current) {
      window.clearTimeout(id);
    }
    introTimersRef.current = [];
  }, []);

  const scheduleIntroSequence = useCallback(() => {
    clearIntroTimers();
    const revealTimer = window.setTimeout(() => {
      setIntroPhase("revealing");
    }, 1120);
    const doneTimer = window.setTimeout(() => {
      setIntroPhase("done");
    }, 1980);
    introTimersRef.current = [revealTimer, doneTimer];
  }, [clearIntroTimers]);

  const skipIntro = useCallback(() => {
    clearIntroTimers();
    setIntroPhase((prev) => {
      if (prev === "done") return "done";
      const doneTimer = window.setTimeout(() => {
        setIntroPhase("done");
      }, 820);
      introTimersRef.current = [doneTimer];
      return "revealing";
    });
  }, [clearIntroTimers]);

  const replayIntro = useCallback(() => {
    if (typeof window !== "undefined") {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
    setIntroRunId((n) => n + 1);
    setIntroPhase("curtain");
    scheduleIntroSequence();
  }, [scheduleIntroSequence]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      clearIntroTimers();
      const instantTimer = window.setTimeout(() => {
        setIntroPhase("done");
      }, 0);
      introTimersRef.current = [instantTimer];
      return () => clearIntroTimers();
    }
    scheduleIntroSequence();
    return () => clearIntroTimers();
  }, [clearIntroTimers, scheduleIntroSequence]);

  useEffect(() => {
    if (introPhase !== "curtain") return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        skipIntro();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.documentElement.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [introPhase, skipIntro]);

  const clickCountRef = useRef(0);
  const configVersionRef = useRef<number>(initialConfigVersion);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(initialSiteConfig);
  const [configVersion, setConfigVersion] = useState<number>(initialConfigVersion);
  const [songs, setSongs] = useState<SongSystemSongItem[]>(initialSongs);
  const [hiddenSongs, setHiddenSongs] = useState<SongSystemSongItem[]>(initialHiddenSongs);

  const notifs = siteConfig?.notifications || {};
  const footerText = siteConfig?.footer?.text || DEFAULT_SITE_CONFIG.footer.text;
  const mailEnabled = siteConfig?.mailEnabled !== false;
  const hasTopBanner = (siteConfig?.activeTopics?.length ?? 0) > 0;

  useEffect(() => {
    if (typeof window !== "undefined") {
      (window as Window & { SITE_CONFIG?: SiteConfig }).SITE_CONFIG = siteConfig;
    }
  }, [siteConfig]);

  // 15s polling for live admin CMS updates
  useEffect(() => {
    let isActive = true;

    const loadConfig = async (announceUpdate = false) => {
      try {
        const res = await fetch("/api/config", { cache: "no-store" });
        const data = await res.json();
        if (data.success && isActive) {
          const nextVersion = Number(data.config_version || 0);
          const previousVersion = configVersionRef.current;
          const hasUpdated =
            announceUpdate &&
            previousVersion > 0 &&
            nextVersion > 0 &&
            previousVersion !== nextVersion;

          setSiteConfig(data.site_config);
          setSongs(data.songs || []);
          setHiddenSongs(
            (data.hidden_songs || []).map((song: { name: string }) => ({
              name: song.name,
              artist: "",
              category: "hidden",
            })),
          );
          setConfigVersion(nextVersion);
          configVersionRef.current = nextVersion;

          if (hasUpdated) {
            const id = Date.now();
            const toastText =
              data.site_config?.system?.configUpdatedToast ||
              DEFAULT_SITE_CONFIG.system.configUpdatedToast;
            setNotifications((prev) => [...prev, { id, message: toastText }]);
            window.setTimeout(() => {
              setNotifications((prev) => prev.filter((n) => n.id !== id));
            }, 3000);
          }
        }
      } catch (error) {
        console.error("Failed to load config:", error);
      }
    };

    const timer = window.setInterval(() => {
      loadConfig(true);
    }, 15000);

    return () => {
      isActive = false;
      window.clearInterval(timer);
    };
  }, []);

  // Preload character models & videos
  useEffect(() => {
    const versionQuery = configVersion ? `?v=${configVersion}` : "";
    [`Model.webp${versionQuery}`, `Model2.webp${versionQuery}`].forEach((src) => {
      const img = new Image();
      img.src = "/" + src;
    });
  }, [configVersion]);

  // Fetch Bilibili live status & latest 15 videos
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("/api/bilibili", { cache: "no-store" });
        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            if (data.user) {
              setStats(data.user.fans);
              setLiveStatus(Boolean(data.user.is_live));
            }
            if (data.videos) {
              setVideos(data.videos);
            }
          } else {
            setStats(siteConfig?.hero?.statsErrorText || DEFAULT_SITE_CONFIG.hero.statsErrorText);
          }
        } else {
          setStats(siteConfig?.hero?.statsErrorText || DEFAULT_SITE_CONFIG.hero.statsErrorText);
        }
      } catch (error) {
        console.error("API Fetch Error:", error);
        setStats(siteConfig?.hero?.statsOfflineText || DEFAULT_SITE_CONFIG.hero.statsOfflineText);
      }
    };

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addNotification = (message: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setNotifications((prev) => [...prev, { id, message }]);
    window.setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 3000);
  };

  const unlockHidden = (showGoldenModal = false) => {
    if (!isUnlocked) {
      setIsUnlocked(true);
      setTapCount(10);
      addNotification(notifs.unlocked || "SYSTEM OVERRIDE: HIDDEN PROTOCOL ACTIVATED");
    }
    if (showGoldenModal) {
      setIsGoldenModalOpen(true);
    }
  };

  const handleAvatarClick = () => {
    if (isUnlocked) {
      addNotification(notifs.alreadyUnlocked || "MODEL ARCHIVE ALREADY UNLOCKED");
      return;
    }

    clickCountRef.current += 1;
    const count = clickCountRef.current;
    setTapCount(count);

    if (count >= 10) {
      unlockHidden(false);
      clickCountRef.current = 0;
    } else if (count >= 7) {
      const warningText = (notifs.clickWarning || "WARNING: {count} CLICKS TO OVERRIDE").replace(
        "{count}",
        String(10 - count),
      );
      addNotification(warningText);
    } else {
      addNotification(notifs.modelClicked || "MODEL CLICKED");
    }
  };

  // Konami cheat code listener
  useEffect(() => {
    if (isUnlocked) return;

    let cheatBuffer = "";
    const handleCheat = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;

      let key = e.key.toLowerCase();
      if (key === "arrowup") key = "u";
      else if (key === "arrowdown") key = "d";
      else if (key === "arrowleft") key = "l";
      else if (key === "arrowright") key = "r";

      cheatBuffer = (cheatBuffer + key).slice(-20);
      if (cheatBuffer.includes("uuddlrlrba")) {
        unlockHidden(false);
        cheatBuffer = "";
      }
    };

    window.addEventListener("keydown", handleCheat);
    return () => window.removeEventListener("keydown", handleCheat);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isUnlocked]);

  const assetVersionQuery = configVersion ? `?v=${configVersion}` : "";
  const stageReady = introPhase !== "curtain";

  return (
    <ErrorBoundary config={siteConfig}>
      <ToastContainer notifications={notifications} />

      <MorphoEntrance
        key={`morpho-intro-${introRunId}`}
        phase={introPhase}
        runId={introRunId}
        config={siteConfig}
        overdrive={isUnlocked}
        onSkip={skipIntro}
      />

      <div className={styles.stage} data-overdrive={isUnlocked ? "true" : "false"}>
        <MorphoAtmosphere overdrive={isUnlocked} />
        <GlobalMailBanner topics={siteConfig?.activeTopics} />

        <StageChrome
          liveStatus={liveStatus}
          config={siteConfig}
          overdrive={isUnlocked}
          hasTopBanner={hasTopBanner}
          mailEnabled={mailEnabled}
          stageReady={stageReady}
          onReplayIntro={replayIntro}
          onOpenMail={() => setIsMailOpen(true)}
          onOpenGacha={() => setIsGachaOpen(true)}
          onOpenGame={() => setIsGameOpen(true)}
        />

        <MorphoPet
          config={siteConfig}
          overdrive={isUnlocked}
          stageReady={stageReady}
          assetVersion={configVersion}
        />

        <main className="relative z-10 w-full block">
          <MorphoHero
            stats={stats}
            liveStatus={liveStatus}
            config={siteConfig}
            overdrive={isUnlocked}
            assetVersion={configVersion}
            stageReady={stageReady}
            introRunId={introRunId}
          />

          <MorphoSpecimen
            avatarSrc={`${isUnlocked ? "Model2.webp" : "Model.webp"}${assetVersionQuery}`}
            onAvatarClick={handleAvatarClick}
            tapCount={tapCount}
            isUnlocked={isUnlocked}
            config={siteConfig}
            assetVersion={configVersion}
          />

          <MorphoLiveDeck
            liveStatus={liveStatus}
            config={siteConfig}
            mailEnabled={mailEnabled}
            onOpenGame={() => setIsGameOpen(true)}
            onOpenMail={() => setIsMailOpen(true)}
            onOpenGacha={() => setIsGachaOpen(true)}
          />

          <MorphoSongDeck
            onUnlockHidden={() => unlockHidden(true)}
            addNotification={addNotification}
            isUnlocked={isUnlocked}
            config={siteConfig}
            songs={songs}
            hiddenSongs={hiddenSongs}
          />

          <MorphoVisualArchive videos={videos} config={siteConfig} />

          <MorphoBroadcastFinale
            isUnlocked={isUnlocked}
            config={siteConfig}
            configVersion={configVersion}
            footerText={footerText}
          />
        </main>
      </div>

      <div id="modal-container" className="relative z-[9999]">
        <AnimatePresence>
          {isGoldenModalOpen ? (
            <GoldenLuckModal
              key="golden-modal"
              isOpen={isGoldenModalOpen}
              onClose={() => setIsGoldenModalOpen(false)}
              config={siteConfig}
            />
          ) : null}
          {isGameOpen ? (
            <GameModal
              key="game-modal"
              isOpen={isGameOpen}
              onClose={() => setIsGameOpen(false)}
              config={siteConfig}
            />
          ) : null}
        </AnimatePresence>
      </div>

      <MailSendModal
        open={isMailOpen}
        onOpenChange={setIsMailOpen}
        texts={siteConfig?.mail as MailTexts | undefined}
        enabled={mailEnabled}
      />
      <GachaSystem hideLauncher open={isGachaOpen} onOpenChange={setIsGachaOpen} />
    </ErrorBoundary>
  );
}
