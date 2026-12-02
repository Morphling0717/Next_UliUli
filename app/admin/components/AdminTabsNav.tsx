"use client";

import { FolderOpen, Lock as LockIcon } from "lucide-react";
import { AdminTabId } from "../types";

interface AdminTabsNavProps {
  activeTab: AdminTabId;
  onSwitchTab: (tab: AdminTabId) => void;
}

const TABS: Array<{ id: AdminTabId; label: string; icon?: "lock" | "folder" }> = [
  { id: "hero", label: "首页 (Hero)" },
  { id: "entrance", label: "入场与导航 (Intro & Nav)" },
  { id: "pet", label: "桌宠 (Live2D)" },
  { id: "model", label: "档案 (Model)" },
  { id: "live", label: "直播 (Live)" },
  { id: "video", label: "视频墙 (Archive)" },
  { id: "videos", label: "广播监视器 (Broadcast)" },
  { id: "songs", label: "歌单 (Songs)" },
  { id: "games", label: "游戏弹窗 (Games)" },
  { id: "footer", label: "终幕与底部 (Footer)" },
  { id: "notifications", label: "通知 (Notifications)" },
  { id: "system", label: "系统文案 (System)" },
  { id: "mail", label: "发信箱 (Mail)" },
  { id: "hidden", label: "隐藏 (Hidden)", icon: "lock" },
  { id: "gacha", label: "出金概率 (Gacha)", icon: "lock" },
  { id: "assets", label: "资源 (Assets)", icon: "folder" },
];

export function AdminTabsNav({ activeTab, onSwitchTab }: AdminTabsNavProps) {
  return (
    <div className="flex flex-wrap gap-2 mb-6">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onSwitchTab(tab.id)}
          className={`px-4 py-2 rounded-lg font-bold transition text-sm flex items-center gap-1 ${
            activeTab === tab.id ? "tab-active" : "tab-inactive"
          }`}
        >
          {tab.icon === "lock" && <LockIcon className="w-3 h-3" />}
          {tab.icon === "folder" && <FolderOpen className="w-3 h-3" />}
          {tab.label}
        </button>
      ))}
    </div>
  );
}
