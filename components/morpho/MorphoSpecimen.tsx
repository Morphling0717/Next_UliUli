"use client";

/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ZoomIn } from "lucide-react";
import type { SiteConfig } from "@/app/admin/types";
import type { CreditInfo, DetailItem } from "@/components/Dashboard";
import { Cross, FlickerReveal, FlickerText, PartsLine } from "./MorphoPrimitives";
import styles from "./morpho.module.css";

const withAssetVersion = (src: string, assetVersion?: number) => {
  if (!src || !assetVersion) return src;
  if (/^https?:\/\//i.test(src)) return src;
  return src.includes("?") ? `${src}&v=${assetVersion}` : `${src}?v=${assetVersion}`;
};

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
  const cfg = config?.model || {};
  const details: DetailItem[] = cfg.details || [];
  const credits: CreditInfo[] = cfg.credits || [];
  const [zoomedDetail, setZoomedDetail] = useState<DetailItem | null>(null);

  useEffect(() => {
    if (!zoomedDetail) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomedDetail(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomedDetail]);

  const filledSegments = isUnlocked ? 10 : Math.min(tapCount, 10);

  return (
    <section id="model-section" className={`${styles.section} ${styles.specimenSection}`}>
      <PartsLine />

      <div className={styles.sectionHeader}>
        <div>
          <div className={styles.sectionMeta}>
            <Cross />
            <span>ACT 02 // SPECIMEN BLUEPRINT &amp; PROTOCOL</span>
          </div>
          <h2 className={styles.monumentTitle}>
            <FlickerText>{cfg.titlePrefix || "PROJECT"}</FlickerText>
            <span className={styles.monumentAccent}>
              <FlickerText delay={0.14}>{cfg.titleSuffix || "_DATA"}</FlickerText>
            </span>
          </h2>
        </div>

        <div className={styles.sectionSideBadge}>
          <div>{cfg.syncRate || "SYNC_RATE: 100%"}</div>
          <div style={{ color: "var(--signal)", marginTop: 4 }}>
            {isUnlocked ? "STATUS // OVERDRIVE UNLOCKED" : "UNIT_02 // TAP SPECIMEN 10X"}
          </div>
        </div>
      </div>

      <FlickerReveal className={styles.specimenGrid} delay={0.08}>
        {/* Column 1: Detail Loupe Strips */}
        <div className={styles.detailCol}>
          {details.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={styles.detailCard}
              onClick={() => setZoomedDetail(item)}
              aria-label={`放大查看 ${item.id} 角色细节`}
            >
              <img
                src={`/${withAssetVersion(item.img, assetVersion)}`}
                alt={`${item.id} detail`}
                className={styles.detailCardImg}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = "none";
                }}
              />
              <div className={styles.detailCardShade} />
              <div className={styles.detailCardTop}>
                <span>[{String(idx + 1).padStart(2, "0")}]</span>
                <ZoomIn size={14} />
              </div>
              <div className={styles.detailCardBottom}>
                <span>{item.id}_DETAIL</span>
                <Cross />
              </div>
            </button>
          ))}
        </div>

        {/* Columns 2-3: Full-Body Holographic Specimen Chamber */}
        <div className={styles.chamberCol}>
          <div className={styles.chamberHalo} aria-hidden="true" />
          <div className={styles.chamberHaloInner} aria-hidden="true" />
          <div className={styles.chamberRuler} aria-hidden="true">
            <span>180 CM</span>
            <span>150 CM</span>
            <span>120 CM</span>
            <span>090 CM</span>
            <span>060 CM</span>
            <span>030 CM</span>
          </div>

          <button
            type="button"
            onClick={onAvatarClick}
            className={styles.chamberModelBtn}
            aria-label={
              isUnlocked
                ? "隐藏形态已解锁，点击触发提示"
                : `点击丝瓜Uli立绘（${filledSegments}/10）`
            }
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

          <div className={styles.overrideBar}>
            <span className={styles.overrideLabel}>
              {isUnlocked
                ? "OVERRIDE // PROTOCOL_02 ACTIVE"
                : `OVERRIDE GAUGE // ${String(filledSegments).padStart(2, "0")} / 10`}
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
        </div>

        {/* Column 4: High-Contrast Inverted Cold-Ice Credits Dossier */}
        <aside className={styles.creditsCol} aria-label="制作人员档案">
          <div>
            <div className={styles.creditsStamp}>
              <span>DOSSIER // 02</span>
              <Cross />
            </div>

            <div className={styles.creditsList} style={{ marginTop: 26 }}>
              {credits.map((group) => (
                <div key={group.label} className={styles.creditGroup}>
                  <div className={styles.creditRole}>
                    <span>{"///"}</span>
                    <span>{group.label}</span>
                  </div>
                  {group.val.map((person, idx) =>
                    person.link?.trim() ? (
                      <a
                        key={`${person.name}-${idx}`}
                        href={person.link}
                        target="_blank"
                        rel="noreferrer"
                        className={styles.creditPerson}
                      >
                        <span>{person.name}</span>
                        <ArrowUpRight size={18} />
                      </a>
                    ) : (
                      <div key={`${person.name}-${idx}`} className={styles.creditPerson}>
                        <span>{person.name}</span>
                      </div>
                    ),
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className={styles.creditsFooterNote}>
            PROJECT BLUE MORPHO · SPECIMEN SHEET
            <br />
            {isUnlocked
              ? "HIDDEN ARCHIVE & CLASSIFIED SONGS UNLOCKED"
              : "TIP: CLICK SPECIMEN 10X OR TRY ↑↑↓↓←→←→BA"}
          </div>
        </aside>
      </FlickerReveal>

      {/* Detail Lightbox */}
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
                <span>SPECIMEN MAGNIFIER // {zoomedDetail.id}_DETAIL</span>
                <button
                  type="button"
                  className={styles.lightboxClose}
                  onClick={() => setZoomedDetail(null)}
                >
                  CLOSE [ESC]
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
