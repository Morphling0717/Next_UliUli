"use client";

import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Check, Copy, Search, Shuffle } from "lucide-react";
import type { SiteConfig, SongCategory } from "@/app/admin/types";
import type { SongItem } from "@/components/SongSystem";
import { DEFAULT_SITE_CONFIG } from "@/lib/site-config";
import { Cross, FlickerReveal, FlickerText, PartsLine } from "./MorphoPrimitives";
import styles from "./morpho.module.css";

const SongRowItem = memo(function SongRowItem({
  song,
  idx,
  isCopied,
  secretTag,
  copiedTag,
  copyTag,
  onSelect,
  onCopy,
}: {
  song: SongItem;
  idx: number;
  isCopied: boolean;
  secretTag: string;
  copiedTag: string;
  copyTag: string;
  onSelect: (song: SongItem) => void;
  onCopy: (song: SongItem) => void;
}) {
  return (
    <button
      type="button"
      onMouseEnter={() => onSelect(song)}
      onClick={() => onCopy(song)}
      className={`${styles.songRow} ${song.isHidden ? styles.songRowSecret : ""}`}
    >
      <span className={styles.songRowIdx}>{String(idx + 1).padStart(3, "0")}</span>
      <span className={styles.songRowInfo}>
        <span className={styles.songRowTitle}>
          <span className={styles.songRowNameText}>{song.name}</span>
          {song.isHidden ? <span className={styles.secretChip}>{secretTag}</span> : null}
        </span>
        <span className={styles.songRowArtist}>{song.artist}</span>
      </span>
      <span className={styles.songRowAction}>
        {isCopied ? (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
            <Check size={13} />
            {copiedTag}
          </span>
        ) : (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
            <Copy size={13} />
            {copyTag}
          </span>
        )}
      </span>
    </button>
  );
});

export function MorphoSongDeck({
  onUnlockHidden,
  addNotification,
  isUnlocked,
  config,
  songs,
  hiddenSongs,
}: {
  onUnlockHidden: (showGoldenModal?: boolean) => void;
  addNotification: (msg: string) => void;
  isUnlocked: boolean;
  config?: SiteConfig;
  songs?: SongItem[];
  hiddenSongs?: SongItem[];
}) {
  const uiConfig = useMemo(() => {
    const dSong = DEFAULT_SITE_CONFIG.song_ui;
    const configured = config?.song_ui?.categories;
    return {
      sectionMeta: config?.song_ui?.sectionMeta || dSong.sectionMeta,
      titlePrefix: config?.song_ui?.titlePrefix || dSong.titlePrefix,
      titleSuffix: config?.song_ui?.titleSuffix || dSong.titleSuffix,
      tracksIndexedUnit: config?.song_ui?.tracksIndexedUnit || dSong.tracksIndexedUnit,
      sideHintText: config?.song_ui?.sideHintText || dSong.sideHintText,
      discCoreLabel: config?.song_ui?.discCoreLabel || dSong.discCoreLabel,
      previewDefaultLabel: config?.song_ui?.previewDefaultLabel || dSong.previewDefaultLabel,
      previewHiddenLabel: config?.song_ui?.previewHiddenLabel || dSong.previewHiddenLabel,
      previewEmptyTitle: config?.song_ui?.previewEmptyTitle || dSong.previewEmptyTitle,
      previewDefaultArtist: config?.song_ui?.previewDefaultArtist || dSong.previewDefaultArtist,
      previewEmptyDesc: config?.song_ui?.previewEmptyDesc || dSong.previewEmptyDesc,
      serverText: config?.song_ui?.serverText || dSong.serverText,
      serverOnline: config?.song_ui?.serverOnline || dSong.serverOnline,
      serverOffline: config?.song_ui?.serverOffline || dSong.serverOffline,
      pityText: config?.song_ui?.pityText || dSong.pityText,
      searchPlaceholder: config?.song_ui?.searchPlaceholder || dSong.searchPlaceholder,
      randomizeBtn: config?.song_ui?.randomizeBtn || dSong.randomizeBtn,
      syncingBtn: config?.song_ui?.syncingBtn || dSong.syncingBtn,
      copiedPrefix: config?.song_ui?.copiedPrefix || dSong.copiedPrefix,
      copyCommandPrefix: config?.song_ui?.copyCommandPrefix || dSong.copyCommandPrefix,
      emptyText: config?.song_ui?.emptyText || dSong.emptyText,
      secretTag: config?.song_ui?.secretTag || dSong.secretTag,
      copiedTag: config?.song_ui?.copiedTag || dSong.copiedTag,
      copyTag: config?.song_ui?.copyTag || dSong.copyTag,
      hiddenCategoryLabel: config?.song_ui?.hiddenCategoryLabel || dSong.hiddenCategoryLabel,
      hiddenArtistLabel: config?.song_ui?.hiddenArtistLabel || dSong.hiddenArtistLabel,
      categories: configured?.length ? configured : dSong.categories,
    };
  }, [config?.song_ui]);

  const pityThreshold = config?.gacha?.pityThreshold || DEFAULT_SITE_CONFIG.gacha.pityThreshold;

  const [activeTab, setActiveTab] = useState<string>(uiConfig.categories[0]?.id || "all");
  const [searchTerm, setSearchTerm] = useState("");
  const [copiedSong, setCopiedSong] = useState<string | null>(null);
  const [pityCount, setPityCount] = useState<string | number>("...");
  const [isOnline, setIsOnline] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const baseSongs = useMemo(() => songs ?? [], [songs]);
  const hiddenSongsRaw = useMemo(() => hiddenSongs ?? [], [hiddenSongs]);

  const categories = useMemo(() => {
    const cats: SongCategory[] = [...uiConfig.categories];
    if (isUnlocked && !cats.find((c) => c.id === "hidden")) {
      cats.push({ id: "hidden", label: uiConfig.hiddenCategoryLabel });
    }
    return cats;
  }, [uiConfig.categories, uiConfig.hiddenCategoryLabel, isUnlocked]);

  const songData = useMemo(() => {
    if (isUnlocked) {
      const formattedHidden: SongItem[] = hiddenSongsRaw.map((s) => ({
        name: s.name,
        artist: s.artist || uiConfig.hiddenArtistLabel,
        category: "hidden",
        isHidden: true,
      }));
      return [...baseSongs, ...formattedHidden];
    }
    return baseSongs;
  }, [baseSongs, hiddenSongsRaw, isUnlocked, uiConfig.hiddenArtistLabel]);

  const [selectedSong, setSelectedSong] = useState<SongItem | null>(null);

  useEffect(() => {
    fetch("/api/getCount")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        setPityCount(d.count);
        setIsOnline(true);
      })
      .catch(() => {
        setIsOnline(false);
        setPityCount(uiConfig.serverOffline);
      });
  }, [uiConfig.serverOffline]);

  const filteredSongs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return songData.filter((s) => {
      const matchCategory = activeTab === "all" || s.category === activeTab;
      const matchSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.artist.toLowerCase().includes(q);
      return matchCategory && matchSearch;
    });
  }, [activeTab, searchTerm, songData]);

  const activePreview = selectedSong || filteredSongs[0] || songData[0] || null;

  const buildCommand = useCallback(
    (song: SongItem) => {
      const prefix = uiConfig.copyCommandPrefix;
      return song.isHidden && song.artist === uiConfig.hiddenArtistLabel
        ? `${prefix} ${song.name}`
        : `${prefix} ${song.name}${song.artist ? ` ${song.artist}` : ""}`;
    },
    [uiConfig.copyCommandPrefix, uiConfig.hiddenArtistLabel],
  );

  const handleCopy = useCallback(
    (song: SongItem) => {
      const text = buildCommand(song);
      setSelectedSong(song);
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        navigator.clipboard
          .writeText(text)
          .then(() => {
            setCopiedSong(song.name);
            addNotification(`${uiConfig.copiedPrefix} ${song.name}`);
            window.setTimeout(() => setCopiedSong(null), 2000);
          })
          .catch(() => {
            addNotification(text);
          });
      } else {
        addNotification(text);
      }
    },
    [addNotification, buildCommand, uiConfig.copiedPrefix],
  );

  const handleRandom = async () => {
    const pool = filteredSongs.length > 0 ? filteredSongs : songData;
    if (pool.length === 0) return;
    setIsLoading(true);

    const picked = pool[Math.floor(Math.random() * pool.length)];
    handleCopy(picked);

    try {
      const res = await fetch("/api/increment", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        if (data.newCount !== undefined) {
          setPityCount(data.newCount);
          if (data.triggeredGoldenLuck) {
            onUnlockHidden(true);
          }
        }
      }
    } catch (e) {
      console.warn("Pity sync failed:", e);
    } finally {
      setIsLoading(false);
    }
  };

  const numericPity = typeof pityCount === "number" ? pityCount : Number(pityCount);
  const pityPercent =
    Number.isFinite(numericPity) && pityThreshold > 0
      ? Math.min(100, Math.max(2, (numericPity / pityThreshold) * 100))
      : 6;

  return (
    <section id="song-system" className={`${styles.section} ${styles.songSection}`}>
      <PartsLine />

      <div className={styles.sectionHeader}>
        <div>
          <div className={styles.sectionMeta}>
            <Cross />
            <span>{uiConfig.sectionMeta}</span>
          </div>
          <h2 className={styles.monumentTitle}>
            <FlickerText>{uiConfig.titlePrefix}</FlickerText>
            <span className={styles.monumentAccent}>
              <FlickerText delay={0.12}>{uiConfig.titleSuffix}</FlickerText>
            </span>
          </h2>
        </div>

        <div className={styles.sectionSideBadge}>
          <div>
            {songData.length} {uiConfig.tracksIndexedUnit}
          </div>
          <div style={{ color: "var(--signal)", marginTop: 4 }}>
            {uiConfig.sideHintText}
          </div>
        </div>
      </div>

      <FlickerReveal className={styles.songConsole} delay={0.08}>
        {/* Left Sticky Holographic Disc & Pity Reactor */}
        <aside className={styles.songDeckLeft}>
          <div className={styles.vinylStage}>
            <div className={styles.holoDisc} aria-hidden="true">
              <div className={styles.holoDiscInner}>
                <div className={styles.holoDiscCore}>{uiConfig.discCoreLabel}</div>
              </div>
            </div>

            <div className={styles.previewTrackBox}>
              <div className={styles.previewLabel}>
                {activePreview?.isHidden
                  ? uiConfig.previewHiddenLabel
                  : uiConfig.previewDefaultLabel}
              </div>
              <h3 className={styles.previewTitle}>
                {activePreview ? activePreview.name : uiConfig.previewEmptyTitle}
              </h3>
              <p className={styles.previewArtist}>
                {activePreview
                  ? activePreview.artist || uiConfig.previewDefaultArtist
                  : uiConfig.previewEmptyDesc}
              </p>
              {activePreview ? (
                <button
                  type="button"
                  onClick={() => handleCopy(activePreview)}
                  className={styles.previewCmd}
                  style={{ width: "100%", border: 0, borderLeft: "2px solid var(--signal)", textAlign: "left", cursor: "pointer" }}
                  title="点击复制该点歌口令"
                >
                  {buildCommand(activePreview)}
                </button>
              ) : null}
            </div>
          </div>

          <div className={styles.pityReactor}>
            <div className={styles.pityMeta}>
              <span>
                {uiConfig.serverText}{" "}
                <strong className={styles.pityOnline}>
                  {isOnline ? uiConfig.serverOnline : uiConfig.serverOffline}
                </strong>
              </span>
              <span>
                {uiConfig.pityText}{" "}
                <strong className={styles.pityOnline}>{pityCount}</strong>
              </span>
            </div>

            <div className={styles.pityMeterTrack} aria-hidden="true">
              <div
                className={styles.pityMeterFill}
                style={{ width: `${pityPercent}%` }}
              />
            </div>

            <button
              type="button"
              onClick={handleRandom}
              disabled={isLoading || songData.length === 0}
              className={styles.randomBtn}
            >
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                }}
              >
                <Shuffle size={15} />
                {isLoading ? uiConfig.syncingBtn : uiConfig.randomizeBtn}
              </span>
            </button>
          </div>
        </aside>

        {/* Right Track Matrix Ledger */}
        <div className={styles.songDeckRight}>
          <div className={styles.songToolbar}>
            <label className={styles.songSearchWrap}>
              <Search size={16} style={{ color: "var(--signal)", flexShrink: 0 }} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={uiConfig.searchPlaceholder}
                className={styles.songSearchInput}
                aria-label="搜索歌曲名或歌手"
              />
            </label>
            <div className={styles.songCountBadge}>
              {String(filteredSongs.length).padStart(3, "0")} / {String(songData.length).padStart(3, "0")}
            </div>
          </div>

          <div className={styles.songTabs} role="tablist" aria-label="歌曲分类">
            {categories.map((cat) => {
              const isHiddenTab = cat.id === "hidden";
              const isActive = activeTab === cat.id;
              const count =
                cat.id === "all"
                  ? songData.length
                  : songData.filter((s) => s.category === cat.id).length;

              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(cat.id)}
                  className={`${styles.songTab} ${
                    isActive
                      ? isHiddenTab
                        ? styles.songTabHiddenActive
                        : styles.songTabActive
                      : ""
                  }`}
                >
                  <span>{cat.label}</span>
                  <span className={styles.songTabCount}>{count}</span>
                </button>
              );
            })}
          </div>

          <div className={`${styles.songListScroll} custom-scrollbar`}>
            {filteredSongs.length === 0 ? (
              <div className={styles.songEmpty}>{uiConfig.emptyText}</div>
            ) : (
              filteredSongs.map((song, idx) => (
                <SongRowItem
                  key={`${song.name}-${song.artist}-${idx}`}
                  song={song}
                  idx={idx}
                  isCopied={copiedSong === song.name}
                  secretTag={uiConfig.secretTag}
                  copiedTag={uiConfig.copiedTag}
                  copyTag={uiConfig.copyTag}
                  onSelect={setSelectedSong}
                  onCopy={handleCopy}
                />
              ))
            )}
          </div>
        </div>
      </FlickerReveal>
    </section>
  );
}
