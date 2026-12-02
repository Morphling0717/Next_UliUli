"use client";

import React from "react";
import { ArrowUpRight, Calendar, Gamepad2, Gift, Info, Mail, Radio } from "lucide-react";
import type { SiteConfig } from "@/app/admin/types";
import type { LinkItem } from "@/components/Dashboard";
import { Cross, FlickerReveal, FlickerText, PartsLine } from "./MorphoPrimitives";
import styles from "./morpho.module.css";

const CHANNEL_SUBTITLES: Record<string, string> = {
  丝瓜歌锅里: "VOCAL ARCHIVE // 直播歌切与翻唱合集",
  丝瓜切片煮: "HIGHLIGHT CLIPS // 高浓度直播现场切片",
  蝶梦聆境: "MIDNIGHT RADIO // 晚间电台与听书入眠",
};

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
  const cfg = config?.live || {};
  const mailCfg = config?.mail || {};
  const links: LinkItem[] = cfg.links || [];
  const roomId = cfg.roomId || "1900561793";

  return (
    <section id="live-section" className={`${styles.section} ${styles.liveSection}`}>
      <PartsLine />

      <div className={styles.sectionHeader}>
        <div>
          <div className={styles.sectionMeta}>
            <Cross />
            <span>ACT 03 // BROADCAST SIGNAL &amp; CHANNELS</span>
          </div>
          <h2 className={styles.monumentTitle}>
            <FlickerText>LIVE_</FlickerText>
            <span className={styles.monumentAccent}>
              <FlickerText delay={0.12}>SIGNAL</FlickerText>
            </span>
          </h2>
        </div>

        <div className={styles.sectionSideBadge}>
          <div>BILIBILI ROOM // {roomId}</div>
          <div style={{ color: "var(--signal)", marginTop: 4 }}>
            {liveStatus ? "SIGNAL LOCKED · ON AIR" : "STANDBY · AWAITING BROADCAST"}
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
              <span>{liveStatus ? "TRANSMISSION ACTIVE" : "TRANSMITTER STANDBY"}</span>
            </div>

            <h3 className={styles.liveBigTitle}>
              <span>{cfg.title || "直播状态"}</span>
              <span
                className={`${styles.beaconDot} ${liveStatus ? styles.beaconDotLive : ""}`}
                style={{ width: 14, height: 14 }}
              />
            </h3>

            <p className={styles.liveRoomMeta}>
              {cfg.roomPrefix || "Room:"} {roomId} {"//"} BILIBILI LIVE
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
              <span>{liveStatus ? cfg.liveNowText || "LIVE NOW" : cfg.offlineText || "OFFLINE"}</span>
              <ArrowUpRight size={18} />
            </a>
          </div>
        </FlickerReveal>

        {/* Slab 2: Center-stepped Inverted Cold-Ice Concert Timetable */}
        <FlickerReveal className={styles.slabSchedule} delay={0.12}>
          <div>
            <h3 className={styles.scheduleHeading}>
              <Calendar size={15} />
              <span>{cfg.scheduleTitle || "直播时间"}</span>
            </h3>
            <div className={styles.scheduleRow}>
              {cfg.schedule?.morning || "早场: 10:00 - 13:00"}
            </div>
            <div className={styles.scheduleRow}>
              {cfg.schedule?.evening || "晚场: 17:00 - 20:00"}
            </div>
            <span className={styles.offDayBadge}>
              OFF // {cfg.schedule?.off || "周一休"}
            </span>
          </div>

          <div>
            <h3 className={styles.scheduleHeading}>
              <Info size={15} />
              <span>{cfg.rulesTitle || "点歌规则"}</span>
            </h3>
            <ul className={styles.rulesList}>
              {(cfg.rules || ["优先点歌单内的歌曲"]).map((rule, idx) => (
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
              <span>CURATED CHANNELS // B站官方合集</span>
              <span>{String(links.length).padStart(2, "0")} SERIES</span>
            </div>

            {links.map((item, idx) => (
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
                  <div>
                    <div className={styles.channelName}>{item.title}</div>
                    <div
                      style={{
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: 11,
                        opacity: 0.72,
                        marginTop: 4,
                      }}
                    >
                      {CHANNEL_SUBTITLES[item.title] || "BILIBILI OFFICIAL SEASON"}
                    </div>
                  </div>
                </div>
                <span className={styles.channelArrow}>OPEN ↗</span>
              </a>
            ))}
          </FlickerReveal>

          <FlickerReveal className={styles.systemsBay} delay={0.2}>
            <div className={styles.slabKicker} style={{ marginBottom: 4 }}>
              <Cross />
              <span>INTERACTIVE MODULES // 站内互动终端</span>
            </div>

            <div className={styles.systemsGrid}>
              <button
                type="button"
                onClick={onOpenGame}
                className={`${styles.systemTrigger} ${styles.systemTriggerAccent}`}
              >
                <div>
                  <span className={styles.systemTriggerTitle}>
                    {cfg.gamePortalText || "小游戏传送门"}
                  </span>
                  <span className={styles.systemTriggerDesc}>
                    名字大乱斗 V4 · 欲望大奖赛 DGP 模拟器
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
                    {mailCfg.entryLabel || "发信箱"} // MAIL_BOX
                  </span>
                  <span className={styles.systemTriggerDesc}>
                    {mailEnabled
                      ? mailCfg.entryHint || "匿名投信给 Uli"
                      : mailCfg.entryHintDisabled || "发信箱暂时关闭"}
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
                    表情包扭蛋机 // GACHA
                  </span>
                  <span className={styles.systemTriggerDesc}>
                    领币抽卡 · 库存收藏 · 兑换码系统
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
