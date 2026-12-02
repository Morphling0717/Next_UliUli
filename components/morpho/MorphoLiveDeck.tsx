"use client";

import React from "react";
import { ArrowUpRight, Calendar, Gamepad2, Gift, Info, Mail, Radio } from "lucide-react";
import type { LiveLink, SiteConfig } from "@/app/admin/types";
import { DEFAULT_SITE_CONFIG } from "@/lib/site-config";
import { Cross, FlickerReveal, FlickerText, PartsLine } from "./MorphoPrimitives";
import styles from "./morpho.module.css";

export function MorphoLiveDeck({
  liveStatus,
  config,
  mailEnabled,
  onOpenGame,
  onOpenMail,
  onOpenGacha,
}: {
  liveStatus: boolean;
  config?: SiteConfig;
  mailEnabled: boolean;
  onOpenGame: () => void;
  onOpenMail: () => void;
  onOpenGacha: () => void;
}) {
  const dLive = DEFAULT_SITE_CONFIG.live;
  const dMail = DEFAULT_SITE_CONFIG.mail;
  const cfg = config?.live || {};
  const mailCfg = config?.mail || {};
  const links: LiveLink[] = Array.isArray(cfg.links) ? cfg.links : dLive.links;
  const rules: string[] = Array.isArray(cfg.rules) ? cfg.rules : dLive.rules;
  const roomId = cfg.roomId || dLive.roomId;

  return (
    <section id="live-section" className={`${styles.section} ${styles.liveSection}`}>
      <PartsLine />

      <div className={styles.sectionHeader}>
        <div>
          <div className={styles.sectionMeta}>
            <Cross />
            <span>{cfg.sectionMeta || dLive.sectionMeta}</span>
          </div>
          <h2 className={styles.monumentTitle}>
            <FlickerText>{cfg.titlePrefix || dLive.titlePrefix}</FlickerText>
            <span className={styles.monumentAccent}>
              <FlickerText delay={0.12}>{cfg.titleSuffix || dLive.titleSuffix}</FlickerText>
            </span>
          </h2>
        </div>

        <div className={styles.sectionSideBadge}>
          <div>
            {cfg.sideRoomPrefix || dLive.sideRoomPrefix} {roomId}
          </div>
          <div style={{ color: "var(--signal)", marginTop: 4 }}>
            {liveStatus
              ? cfg.sideOnlineStatus || dLive.sideOnlineStatus
              : cfg.sideStandbyStatus || dLive.sideStandbyStatus}
          </div>
        </div>
      </div>

      <div className={styles.staggeredBoard}>
        {/* Slab 1: Right-anchored High-Voltage Live Transmitter */}
        <FlickerReveal
          className={styles.slabLive}
          delay={0.05}
          dataLive={liveStatus ? "true" : "false"}
        >
          <div>
            <div className={styles.slabKicker}>
              <Cross />
              <Radio size={14} />
              <span>
                {liveStatus
                  ? cfg.transmitterActiveText || dLive.transmitterActiveText
                  : cfg.transmitterStandbyText || dLive.transmitterStandbyText}
              </span>
            </div>

            <h3 className={styles.liveBigTitle}>
              <span>{cfg.title || dLive.title}</span>
              <span
                className={`${styles.beaconDot} ${liveStatus ? styles.beaconDotLive : ""}`}
                style={{ width: 14, height: 14 }}
              />
            </h3>

            <p className={styles.liveRoomMeta}>
              {cfg.roomPrefix || dLive.roomPrefix} {roomId} {"//"}{" "}
              {cfg.roomPlatformTag || dLive.roomPlatformTag}
            </p>

            <div className={styles.waveform} aria-hidden="true">
              {Array.from({ length: 24 }).map((_, idx) => (
                <span
                  key={idx}
                  className={`${styles.waveBar} ${liveStatus ? styles.waveBarLive : ""}`}
                  style={{
                    height: `${24 + ((idx * 29) % 72)}%`,
                    animationDelay: `${(idx % 7) * 0.12}s`,
                  }}
                />
              ))}
            </div>

            <a
              href={`https://live.bilibili.com/${roomId}`}
              target="_blank"
              rel="noreferrer"
              className={styles.liveEnterBtn}
            >
              <span>
                {liveStatus
                  ? cfg.liveNowText || dLive.liveNowText
                  : cfg.offlineText || dLive.offlineText}
              </span>
              <ArrowUpRight size={18} />
            </a>
          </div>
        </FlickerReveal>

        {/* Slab 2: Center-stepped Inverted Cold-Ice Concert Timetable */}
        <FlickerReveal className={styles.slabSchedule} delay={0.12}>
          <div>
            <h3 className={styles.scheduleHeading}>
              <Calendar size={15} />
              <span>{cfg.scheduleTitle || dLive.scheduleTitle}</span>
            </h3>
            <div className={styles.scheduleRow}>
              {cfg.schedule?.morning || dLive.schedule.morning}
            </div>
            <div className={styles.scheduleRow}>
              {cfg.schedule?.evening || dLive.schedule.evening}
            </div>
            <span className={styles.offDayBadge}>
              {cfg.offDayPrefix || dLive.offDayPrefix}{" "}
              {cfg.schedule?.off || dLive.schedule.off}
            </span>
          </div>

          <div>
            <h3 className={styles.scheduleHeading}>
              <Info size={15} />
              <span>{cfg.rulesTitle || dLive.rulesTitle}</span>
            </h3>
            <ul className={styles.rulesList}>
              {rules.map((rule, idx) => (
                <li key={`${rule}-${idx}`}>
                  <Cross />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </FlickerReveal>

        {/* Slab 3: Left-anchored Bilibili Channel Index + Right Interactive Hardware Bay */}
        <div className={styles.slabChannelsRow}>
          <FlickerReveal className={styles.channelsBlock} delay={0.16}>
            <div className={styles.channelsBlockHeader}>
              <span className={styles.channelsHeaderLabel}>
                <span>{cfg.channelsHeaderEn || dLive.channelsHeaderEn}</span>
                <span className={styles.channelsHeaderSep} aria-hidden="true">{"//"}</span>
                <span>{cfg.channelsHeaderCn || dLive.channelsHeaderCn}</span>
              </span>
              <span className={styles.channelsHeaderCount}>
                {String(links.length).padStart(2, "0")}{" "}
                {cfg.channelsCountUnit || dLive.channelsCountUnit}
              </span>
            </div>

            {links.map((item, idx) => {
              const subTag = (item.subtitleTag ?? "").trim();
              const subCn = (item.subtitleCn ?? "").trim();
              return (
                <a
                  key={`${item.title}-${idx}`}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.channelStrip}
                >
                  <div className={styles.channelStripInner}>
                    <span className={styles.channelIndex}>
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className={styles.channelTextCol}>
                      <div className={styles.channelName}>{item.title}</div>
                      <div className={styles.channelSub}>
                        {subTag && subCn ? (
                          <>
                            <span className={styles.channelSubTag}>{subTag}</span>
                            <span aria-hidden="true" className={styles.channelSubSep}>{"//"}</span>
                            <span className={styles.channelSubCn}>{subCn}</span>
                          </>
                        ) : subTag ? (
                          <span className={styles.channelSubTag}>{subTag}</span>
                        ) : subCn ? (
                          <span className={styles.channelSubCn}>{subCn}</span>
                        ) : (
                          <span className={styles.channelSubTag}>
                            {cfg.channelFallbackSub || dLive.channelFallbackSub}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <span className={styles.channelArrow}>
                    {cfg.channelOpenLabel || dLive.channelOpenLabel}
                  </span>
                </a>
              );
            })}
          </FlickerReveal>

          <FlickerReveal className={styles.systemsBay} delay={0.2}>
            <div className={styles.slabKicker} style={{ marginBottom: 4 }}>
              <Cross />
              <span>{cfg.systemsHeader || dLive.systemsHeader}</span>
            </div>

            <div className={styles.systemsGrid}>
              <button
                type="button"
                onClick={onOpenGame}
                className={`${styles.systemTrigger} ${styles.systemTriggerAccent}`}
              >
                <div>
                  <span className={styles.systemTriggerTitle}>
                    {cfg.gamePortalText || dLive.gamePortalText}
                  </span>
                  <span className={styles.systemTriggerDesc}>
                    {cfg.gamePortalDesc || dLive.gamePortalDesc}
                  </span>
                </div>
                <span className={styles.systemTriggerTag}>
                  <Gamepad2 size={18} />
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenMail}
                disabled={!mailEnabled}
                className={styles.systemTrigger}
              >
                <div>
                  <span className={styles.systemTriggerTitle}>
                    {mailCfg.entryLabel || dMail.entryLabel} {"//"}{" "}
                    {cfg.mailCardTag || dLive.mailCardTag}
                  </span>
                  <span className={styles.systemTriggerDesc}>
                    {mailEnabled
                      ? mailCfg.entryHint || dMail.entryHint
                      : mailCfg.entryHintDisabled || dMail.entryHintDisabled}
                  </span>
                </div>
                <span className={styles.systemTriggerTag}>
                  <Mail size={18} />
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenGacha}
                className={styles.systemTrigger}
              >
                <div>
                  <span className={styles.systemTriggerTitle}>
                    {cfg.gachaCardTitle || dLive.gachaCardTitle}
                  </span>
                  <span className={styles.systemTriggerDesc}>
                    {cfg.gachaCardDesc || dLive.gachaCardDesc}
                  </span>
                </div>
                <span className={styles.systemTriggerTag}>
                  <Gift size={18} />
                </span>
              </button>
            </div>
          </FlickerReveal>
        </div>
      </div>
    </section>
  );
}
