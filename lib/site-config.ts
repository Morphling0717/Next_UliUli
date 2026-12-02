import type { ActiveTopicSummary } from "@/components/mail/mail-topic-types";

export interface DetailItem {
  id: string;
  img: string;
}

export interface CreditPerson {
  name: string;
  link: string;
}

export interface CreditInfo {
  label: string;
  val: CreditPerson[];
}

export interface SongCategory {
  id: string;
  label: string;
}

export interface LiveSchedule {
  morning: string;
  evening: string;
  off: string;
}

export interface LiveLink {
  title: string;
  url: string;
  icon: string;
  color: string;
  subtitleTag: string;
  subtitleCn: string;
}

export interface NavMenuItem {
  idx: string;
  label: string;
  cn: string;
  href: string;
}

export interface EditableSiteConfig {
  seo: {
    title: string;
    description: string;
    keywords: string[];
    siteName: string;
    playlistName: string;
    playlistDescription: string;
  };
  pwa: {
    manifestName: string;
    manifestShortName: string;
    manifestDescription: string;
    installTitle: string;
    installDescription: string;
    installIosDescription: string;
    installButton: string;
    iosStepOne: string;
    iosStepTwo: string;
    updateTitle: string;
    updateDescription: string;
    updateButton: string;
  };
  offline: {
    metadataTitle: string;
    metadataDescription: string;
    title: string;
    body: string;
    statusText: string;
    retryButton: string;
  };
  system: {
    configUpdatedToast: string;
  };
  entrance: {
    eyebrow: string;
    eyebrowOverdrive: string;
    mainWord: string;
    skipLabel: string;
    skipKeyHint: string;
    syncLabel: string;
    statusSteps: string[];
  };
  navigation: {
    brandTitle: string;
    brandSub: string;
    brandSubOverdrive: string;
    liveOnlineBadge: string;
    liveStandbyBadge: string;
    menuOpenLabel: string;
    menuCloseLabel: string;
    drawerHeader: string;
    menuLinks: NavMenuItem[];
    drawerSysMailTag: string;
    drawerSysGachaTag: string;
    drawerSysGameTag: string;
    gachaMenuLabel: string;
    roomPrefix: string;
    replayIntroLabel: string;
    bilibiliLiveLabel: string;
    bilibiliSpaceLabel: string;
    bilibiliSpaceUrl: string;
    dockOpenLabel: string;
    dockCloseLabel: string;
    dockGachaTitle: string;
    dockGachaHint: string;
    dockGameHint: string;
  };
  hero: {
    code: string;
    title: string;
    subtitle: string;
    projectName: string;
    startBtn: string;
    scrollText: string;
    statusText: string;
    followersText: string;
    statsLoadingText: string;
    statsErrorText: string;
    statsOfflineText: string;
    ghostWord: string;
    ghostWordOverdrive: string;
    sideSignalText: string;
    sideSignalOverdriveText: string;
    sideRightText: string;
    crestTag: string;
    crestTagOverdrive: string;
    telemetrySystemOnline: string;
    telemetrySystemOverdrive: string;
    telemetryLiveLabel: string;
    telemetryStandbyLabel: string;
    liveRoomBtnText: string;
    marqueeOverdriveText: string;
    marqueeLiveTemplate: string;
    marqueeStandbyTemplate: string;
    scrollIndexText: string;
  };
  model: {
    sectionMeta: string;
    titlePrefix: string;
    titleSuffix: string;
    syncRate: string;
    statusOnline: string;
    statusOverdrive: string;
    chamberGhostTitle: string;
    chamberGhostTitleOverdrive: string;
    chamberScanBadge: string;
    chamberScanBadgeOverdrive: string;
    lockPrefix: string;
    detailSuffix: string;
    calibrationReadyText: string;
    rulerMarks: string[];
    overrideActiveLabel: string;
    overrideGaugePrefix: string;
    chamberFooterLabel: string;
    chamberInspectHint: string;
    fullHdBtnLabel: string;
    loupeIdleLabel: string;
    loupeActiveLabel: string;
    dossierTitle: string;
    dossierFooter: string;
    dossierUnlockBadge: string;
    lightboxPrefix: string;
    lightboxCloseLabel: string;
    details: DetailItem[];
    credits: CreditInfo[];
  };
  live: {
    sectionMeta: string;
    titlePrefix: string;
    titleSuffix: string;
    title: string;
    roomId: string;
    roomPrefix: string;
    roomPlatformTag: string;
    sideRoomPrefix: string;
    sideOnlineStatus: string;
    sideStandbyStatus: string;
    transmitterActiveText: string;
    transmitterStandbyText: string;
    liveNowText: string;
    offlineText: string;
    scheduleTitle: string;
    offDayPrefix: string;
    rulesTitle: string;
    channelsHeaderEn: string;
    channelsHeaderCn: string;
    channelsCountUnit: string;
    channelFallbackSub: string;
    channelOpenLabel: string;
    systemsHeader: string;
    gamePortalText: string;
    gamePortalDesc: string;
    mailCardTag: string;
    gachaCardTitle: string;
    gachaCardDesc: string;
    schedule: LiveSchedule;
    rules: string[];
    links: LiveLink[];
  };
  gallery: {
    sectionMeta: string;
    titlePrefix: string;
    titleSuffix: string;
    scrollText: string;
    datePrefix: string;
    submissionsUnit: string;
    syncingFeedText: string;
    durationPrefix: string;
    watchBtnLabel: string;
    scrollCuePrefix: string;
    continueCueLabel: string;
    desktopFeedHeader: string;
    mobileFeedHeader: string;
    openSpaceLabel: string;
    fallbackMessage: string;
    fallbackBtnLabel: string;
  };
  song_ui: {
    sectionMeta: string;
    titlePrefix: string;
    titleSuffix: string;
    tracksIndexedUnit: string;
    sideHintText: string;
    discCoreLabel: string;
    previewDefaultLabel: string;
    previewHiddenLabel: string;
    previewEmptyTitle: string;
    previewDefaultArtist: string;
    previewEmptyDesc: string;
    serverText: string;
    serverOnline: string;
    serverOffline: string;
    pityText: string;
    searchPlaceholder: string;
    randomizeBtn: string;
    syncingBtn: string;
    copiedPrefix: string;
    copyCommandPrefix: string;
    emptyText: string;
    secretTag: string;
    copiedTag: string;
    copyTag: string;
    hiddenCategoryLabel: string;
    hiddenArtistLabel: string;
    categories: SongCategory[];
  };
  games: {
    lobbyTitlePrefix: string;
    lobbyTitleSuffix: string;
    lobbySubtitle: string;
    arenaTitle: string;
    arenaDesc: string;
    arenaStatus: string;
    dgpTitle: string;
    dgpDesc: string;
    dgpStatus: string;
    returnText: string;
  };
  videos: {
    sectionMeta: string;
    titlePrefix: string;
    titleSuffix: string;
    hiddenTitlePrefix: string;
    hiddenTitleSuffix: string;
    channelNormal: string;
    channelHidden: string;
    signalNormal: string;
    signalHidden: string;
    monitorStatusNormal: string;
    monitorStatusHidden: string;
    hiddenTitle: string;
    unlockedTitle: string;
  };
  footer: {
    text: string;
    finaleTitle: string;
    finaleSubtitle: string;
  };
  pet: {
    enabled: boolean;
    name: string;
    wakeupLabel: string;
    minimizeTitle: string;
    resetPosTitle: string;
    talkTitle: string;
    expressionTitle: string;
    resetExpressionLabel: string;
    loadingText: string;
    expressionNames: {
      key1: string;
      key2: string;
      key3: string;
      key4: string;
      key5: string;
    };
    greetings: string[];
    headPatLines: string[];
    pokeLines: string[];
    dragLines: string[];
    micLines: string[];
    overdriveLine: string;
    idleLines: string[];
  };
  notifications: {
    modelClicked: string;
    clickWarning: string;
    unlocked: string;
    alreadyUnlocked: string;
    goldenAlertTitle: string;
    goldenAlertSubtitle: string;
    goldenCongratsTitle: string;
    goldenBody: string;
    timestampPrefix: string;
    acknowledgeText: string;
  };
  errors: {
    title: string;
    message: string;
    retryText: string;
  };
  gacha: {
    pityThreshold: number;
    softPityStart: number;
    baseRate: number;
    maxRate: number;
  };
  /** 发信箱（主站访客侧）可编辑文案；后台 /mail 页面的文案仍硬编码。 */
  mail: {
    entryLabel: string;
    entryHint: string;
    entryHintDisabled: string;
    disabledBanner: string;
    senderTitle: string;
    senderTagline: string;
    statusOpen: string;
    statusPaused: string;
    pausedMessage: string;
    placeholderText: string;
    placeholderNickname: string;
    placeholderLink: string;
    successMessage: string;
  };
}

export type RuntimeSiteConfig = EditableSiteConfig & {
  api: {
    bilibili: string;
  };
  activeTopics: ActiveTopicSummary[];
  mailEnabled: boolean;
};

export const DEFAULT_SITE_CONFIG: EditableSiteConfig = {
  seo: {
    title: "丝瓜Uli | UliUli 主站",
    description:
      "丝瓜Uli（丝瓜 / 丝瓜ULI / UliUli）官方主站，集中展示直播、歌回、视频、点歌与互动内容。",
    keywords: [
      "丝瓜",
      "丝瓜Uli",
      "丝瓜ULI",
      "UliUli",
      "ULI",
      "VTuber",
      "虚拟主播",
      "歌回",
      "直播",
      "点歌",
      "主站",
    ],
    siteName: "丝瓜Uli | UliUli",
    playlistName: "丝瓜Uli 点歌单",
    playlistDescription:
      "丝瓜Uli（UliUli）的点歌歌单，包含古风、流行、英文、日文等多类目曲目。",
  },
  pwa: {
    manifestName: "项目：丝瓜ULI",
    manifestShortName: "UliUli",
    manifestDescription: "丝瓜ULI 的可安装网页应用，启动后直接进入专用 App 模式。",
    installTitle: "获取 UliUli App",
    installDescription: "丝滑沉浸体验，直接添加至桌面",
    installIosDescription: "在 Safari 点击分享并添加到主屏幕",
    installButton: "立即安装",
    iosStepOne: "1. 底部点击",
    iosStepTwo: "2. 选择",
    updateTitle: "发现新版本",
    updateDescription: "点击立即应用，无需重装",
    updateButton: "更新",
  },
  offline: {
    metadataTitle: "离线模式 · UliUli",
    metadataDescription: "暂时连不上网络，已在离线模式下显示。",
    title: "网络信号丢失",
    body: "App 暂时连不上 Uli 的服务器。\n稍后会自动恢复，或者你也可以手动重试。",
    statusText: "OFFLINE · CACHED SHELL",
    retryButton: "重新连接",
  },
  system: {
    configUpdatedToast: "站点数据已更新，内容已自动刷新",
  },
  entrance: {
    eyebrow: "PROJECT BLUE MORPHO",
    eyebrowOverdrive: "OVERDRIVE PROTOCOL",
    mainWord: "SIGUA ULI",
    skipLabel: "SKIP",
    skipKeyHint: "ESC",
    syncLabel: "SYNC",
    statusSteps: [
      "01 // GRID_CALIBRATION",
      "02 // MORPHO_RESONANCE",
      "03 // SIGNAL_LOCKED",
      "04 // CURTAIN_IGNITION",
    ],
  },
  navigation: {
    brandTitle: "ULIULI",
    brandSub: "BLUE MORPHO",
    brandSubOverdrive: "OVERDRIVE",
    liveOnlineBadge: "ON AIR",
    liveStandbyBadge: "STANDBY",
    menuOpenLabel: "MENU",
    menuCloseLabel: "CLOSE",
    drawerHeader: "PROJECT BLUE MORPHO // NAVIGATION",
    menuLinks: [
      { idx: "01", label: "STAGE", cn: "入梦主舞台", href: "#home" },
      { idx: "02", label: "SPECIMEN", cn: "角色机能档案", href: "#model-section" },
      { idx: "03", label: "LIVE_SIGNAL", cn: "直播信号与频道", href: "#live-section" },
      { idx: "04", label: "SONG_DECK", cn: "点歌控制台", href: "#song-system" },
      { idx: "05", label: "ARCHIVE", cn: "B站投稿影院", href: "#visual-archive" },
      { idx: "06", label: "BROADCAST", cn: "站内影像监视器", href: "#video-feed" },
    ],
    drawerSysMailTag: "SYS // 01",
    drawerSysGachaTag: "SYS // 02",
    drawerSysGameTag: "SYS // 03",
    gachaMenuLabel: "表情包扭蛋机",
    roomPrefix: "ROOM //",
    replayIntroLabel: "REPLAY INTRO",
    bilibiliLiveLabel: "BILIBILI LIVE ↗",
    bilibiliSpaceLabel: "BILIBILI SPACE ↗",
    bilibiliSpaceUrl: "https://space.bilibili.com/3546779356235807",
    dockOpenLabel: "SYS",
    dockCloseLabel: "CLOSE",
    dockGachaTitle: "扭蛋机",
    dockGachaHint: "抽取收藏表情包",
    dockGameHint: "名字大乱斗 · DGP",
  },
  hero: {
    code: "PROJECT CODE: SIGUAULI",
    title: "“大家好。初次入梦，幸会”",
    subtitle: "蝴蝶梦中歌唱，彼方沉眠",
    projectName: "“项目名称: 丝瓜ULI”",
    startBtn: "START_STAGE",
    scrollText: "SCROLL",
    statusText: "项目状态: 存活",
    followersText: "现有追随者:",
    statsLoadingText: "SYNCING...",
    statsErrorText: "ERROR",
    statsOfflineText: "OFFLINE",
    ghostWord: "BLUE MORPHO",
    ghostWordOverdrive: "OVERDRIVE",
    sideSignalText: "SIGNAL // NOCTURNAL STAGE",
    sideSignalOverdriveText: "REALITY_LAYER // INVERTED",
    sideRightText: "VIRTUAL IDOL // PROJECT BLUE MORPHO",
    crestTag: "VIRTUAL SINGER // BLUE MORPHO",
    crestTagOverdrive: "OVERDRIVE // ACTIVE",
    telemetrySystemOnline: "SYS // ONLINE",
    telemetrySystemOverdrive: "SYS // OVERDRIVE",
    telemetryLiveLabel: "● LIVE NOW",
    telemetryStandbyLabel: "○ STANDBY",
    liveRoomBtnText: "LIVE ROOM",
    marqueeOverdriveText: "PROTOCOL OVERDRIVE ACTIVE // HIDDEN STAGE UNLOCKED",
    marqueeLiveTemplate: "ON AIR NOW // BILIBILI ROOM {roomId}",
    marqueeStandbyTemplate: "BILIBILI LIVE ROOM {roomId} // {schedule}",
    scrollIndexText: "01 / 06",
  },
  model: {
    sectionMeta: "ACT 02 // SPECIMEN ANATOMY",
    titlePrefix: "PROJECT",
    titleSuffix: "_DATA",
    syncRate: "SYNC_RATE: 100%",
    statusOnline: "STATUS // SPECIMEN ONLINE",
    statusOverdrive: "STATUS // OVERDRIVE UNLOCKED",
    chamberGhostTitle: "MORPHO",
    chamberGhostTitleOverdrive: "OVERDRIVE",
    chamberScanBadge: "OPTICAL_SCAN // LIVE",
    chamberScanBadgeOverdrive: "OVERDRIVE // ACTIVE",
    lockPrefix: "LOCK //",
    detailSuffix: "_DETAIL",
    calibrationReadyText: "CALIBRATION // READY",
    rulerMarks: ["180 CM", "150 CM", "120 CM", "090 CM", "060 CM", "030 CM"],
    overrideActiveLabel: "OVERRIDE // ACTIVE",
    overrideGaugePrefix: "OVERRIDE GAUGE //",
    chamberFooterLabel: "SIGUA ULI // HOLOGRAPHIC SPECIMEN",
    chamberInspectHint: "SELECT NODE TO INSPECT",
    fullHdBtnLabel: "FULL HD",
    loupeIdleLabel: "HOVER LOUPE · 1.0X",
    loupeActiveLabel: "MAG // 2.15X",
    dossierTitle: "PRODUCTION DOSSIER",
    dossierFooter: "PROJECT BLUE MORPHO · SPECIMEN SHEET",
    dossierUnlockBadge: "OVERDRIVE ARCHIVE UNLOCKED",
    lightboxPrefix: "SPECIMEN MAGNIFIER //",
    lightboxCloseLabel: "CLOSE [ESC]",
    details: [
      { id: "MIC", img: "pic/mic_detail.jpg" },
      { id: "THIGH", img: "pic/optic_detail.jpg" },
      { id: "CHEST", img: "pic/armor_detail.jpg" },
    ],
    credits: [
      {
        label: "ILLUSTRATOR",
        val: [
          { name: "一沙今天不在家", link: "https://space.bilibili.com/34173126" },
          { name: "克蕾儿丝菲尔", link: "https://space.bilibili.com/3896410" },
        ],
      },
      {
        label: "MODELER",
        val: [
          { name: "一绪临", link: "https://space.bilibili.com/34327258" },
        ],
      },
      {
        label: "OWNER",
        val: [
          { name: "丝瓜ULI", link: "https://space.bilibili.com/3546779356235807" },
        ],
      },
    ],
  },
  live: {
    sectionMeta: "ACT 03 // LIVE SIGNAL & CHANNELS",
    titlePrefix: "LIVE_",
    titleSuffix: "SIGNAL",
    title: "直播状态",
    roomId: "1900561793",
    roomPrefix: "Room:",
    roomPlatformTag: "BILIBILI LIVE",
    sideRoomPrefix: "BILIBILI ROOM //",
    sideOnlineStatus: "SIGNAL LOCKED · ON AIR",
    sideStandbyStatus: "STANDBY · AWAITING BROADCAST",
    transmitterActiveText: "TRANSMISSION ACTIVE",
    transmitterStandbyText: "TRANSMITTER STANDBY",
    liveNowText: "LIVE NOW",
    offlineText: "OFFLINE",
    scheduleTitle: "直播时间",
    offDayPrefix: "OFF //",
    rulesTitle: "点歌规则",
    channelsHeaderEn: "CURATED CHANNELS",
    channelsHeaderCn: "B站官方合集",
    channelsCountUnit: "SERIES",
    channelFallbackSub: "BILIBILI OFFICIAL SEASON",
    channelOpenLabel: "OPEN ↗",
    systemsHeader: "INTERACTIVE MODULES // 站内互动终端",
    gamePortalText: "小游戏传送门",
    gamePortalDesc: "名字大乱斗 V4 · 欲望大奖赛 DGP 模拟器",
    mailCardTag: "MAIL_BOX",
    gachaCardTitle: "表情包扭蛋机 // GACHA",
    gachaCardDesc: "领币抽卡 · 库存收藏 · 兑换码系统",
    schedule: {
      morning: "早场: 10:00 - 13:00",
      evening: "晚场: 17:00 - 20:00",
      off: "周一休",
    },
    rules: ["优先点歌单内的歌曲"],
    links: [
      {
        title: "丝瓜歌锅里",
        url: "https://space.bilibili.com/3546779356235807/lists/5897743?type=season",
        icon: "Music",
        color: "pink",
        subtitleTag: "VOCAL ARCHIVE",
        subtitleCn: "直播歌切与翻唱合集",
      },
      {
        title: "丝瓜切片煮",
        url: "https://space.bilibili.com/3546779356235807/lists/5897583?type=season",
        icon: "Video",
        color: "cyan",
        subtitleTag: "HIGHLIGHT CLIPS",
        subtitleCn: "高浓度直播现场切片",
      },
      {
        title: "蝶梦聆境",
        url: "https://space.bilibili.com/3546779356235807/lists/5897534?type=season",
        icon: "Sparkles",
        color: "purple",
        subtitleTag: "MIDNIGHT RADIO",
        subtitleCn: "晚间电台与听书入眠",
      },
    ],
  },
  gallery: {
    sectionMeta: "ACT 05 // BILIBILI ARCHIVE CINEMA",
    titlePrefix: "VISUAL",
    titleSuffix: "_ARCHIVE",
    scrollText: "SCROLL TO EXPLORE >>>",
    datePrefix: "DATE //",
    submissionsUnit: "LIVE SUBMISSIONS",
    syncingFeedText: "SYNCING BILIBILI FEED",
    durationPrefix: "LEN //",
    watchBtnLabel: "WATCH ON BILIBILI",
    scrollCuePrefix: "SCROLL ·",
    continueCueLabel: "CONTINUE ↓",
    desktopFeedHeader: "COMPLETE FEED // 全部最新投稿",
    mobileFeedHeader: "RECENT FEED // 近期投稿",
    openSpaceLabel: "OPEN BILIBILI SPACE",
    fallbackMessage: "/// WAITING FOR BILIBILI UPSTREAM SIGNAL — VISIT SPACE DIRECTLY ///",
    fallbackBtnLabel: "BILIBILI SPACE",
  },
  song_ui: {
    sectionMeta: "ACT 04 // SETLIST TERMINAL",
    titlePrefix: "SONG",
    titleSuffix: "_DATABASE",
    tracksIndexedUnit: "TRACKS INDEXED",
    sideHintText: "CLICK ANY TRACK TO COPY CHAT COMMAND",
    discCoreLabel: "ULI",
    previewDefaultLabel: "NOW TARGETING // SETLIST DECK",
    previewHiddenLabel: "CLASSIFIED // HIDDEN TRACK",
    previewEmptyTitle: "等待载入曲库",
    previewDefaultArtist: "SIGUA ULI ARCHIVE",
    previewEmptyDesc: "请在后台添加歌曲或等待同步",
    serverText: "SERVER:",
    serverOnline: "ONLINE",
    serverOffline: "OFFLINE",
    pityText: "PITY:",
    searchPlaceholder: "SEARCH...",
    randomizeBtn: "RANDOMIZE",
    syncingBtn: "SYNC...",
    copiedPrefix: "COPIED:",
    copyCommandPrefix: "点歌",
    emptyText: "/// DATA NOT FOUND ///",
    secretTag: "SECRET",
    copiedTag: "COPIED",
    copyTag: "COPY",
    hiddenCategoryLabel: "CLASSIFIED",
    hiddenArtistLabel: "UNKNOWN_ENTITY",
    categories: [
      { id: "all", label: "ALL" },
      { id: "gufeng", label: "ANCIENT" },
      { id: "liuxing", label: "POP" },
      { id: "yingyu", label: "ENGLISH" },
      { id: "riyu", label: "JAPANESE" },
    ],
  },
  games: {
    lobbyTitlePrefix: "SELECT",
    lobbyTitleSuffix: "MODULE",
    lobbySubtitle: "/// PLEASE SELECT A GAME TO INITIALIZE ///",
    arenaTitle: "名字大乱斗 V4",
    arenaDesc: "输入名字，生成属性，决出最强王者。",
    arenaStatus: "STATUS: ONLINE",
    dgpTitle: "欲望大奖赛 (DGP)",
    dgpDesc: "基于核心硬币与欲望的生存游戏模拟器。",
    dgpStatus: "STATUS: ONLINE",
    returnText: "RETURN TO LOBBY",
  },
  videos: {
    sectionMeta: "ACT 06 // LOCAL BROADCAST MONITOR",
    titlePrefix: "SYSTEM_",
    titleSuffix: "FEED",
    hiddenTitlePrefix: "HIDDEN_",
    hiddenTitleSuffix: "ARCHIVE",
    channelNormal: "CH-01 // STAGE LOOP",
    channelHidden: "CH-99 // OVERDRIVE STREAM",
    signalNormal: "LOCAL SIGNAL · 16:9",
    signalHidden: "AUDIO UNLOCKED · 00:56",
    monitorStatusNormal: "LIVE_LOOP // READY",
    monitorStatusHidden: "PROTOCOL_02 // ACTIVE",
    hiddenTitle: "🔓 HIDDEN_ARCHIVE_UNLOCKED",
    unlockedTitle: "📺 SYSTEM_VIDEO_FEED",
  },
  footer: {
    text: "© 2025 PROJECT BLUE MORPHO | 丝瓜Uli & 水人Morphling",
    finaleTitle: "BLUE MORPHO",
    finaleSubtitle: "",
  },
  pet: {
    enabled: true,
    name: "Q版丝瓜",
    wakeupLabel: "唤醒丝瓜",
    minimizeTitle: "收起桌宠",
    resetPosTitle: "回到默认位置",
    talkTitle: "戳一戳",
    expressionTitle: "切换表情",
    resetExpressionLabel: "默认",
    loadingText: "正在唤醒 Q版丝瓜...",
    expressionNames: {
      key1: "流汗",
      key2: "嘻嘻",
      key3: "豆豆眼",
      key4: "撅嘴",
      key5: "麦克风",
    },
    greetings: [
      "欢迎来到蓝蝶舞台，今天想听什么歌呀？",
      "初次入梦，幸会！我可以陪你逛逛网站哦～",
      "小丝瓜已上线！摸摸头或者点我可以互动哦～",
    ],
    headPatLines: [
      "嘿嘿，摸头好舒服～",
      "再摸一下呆毛要翘起来啦！",
      "收到来自你的摸头能量！",
      "嘻嘻，感觉今天能多唱三首歌～",
    ],
    pokeLines: [
      "呀，干嘛戳我！",
      "点歌台在下面哦，快去挑一首吧～",
      "嗯哼？被你发现了～",
      "嘻嘻，要听我清唱一段吗？",
    ],
    dragLines: [
      "哇啊——被拎起来啦！",
      "轻点轻点，蝴蝶耳朵要晃晕了～",
      "要带我去哪边逛逛呀？",
    ],
    micLines: [
      "麦克风就位！随时可以开唱～",
      "试音试音，1、2、3，蓝蝶舞台准备完毕！",
      "点一首歌吧，小丝瓜给你打拍子～",
    ],
    overdriveLine: "哇！隐藏协议被你触发啦，欢迎来到里世界舞台！",
    idleLines: [
      "点右上角 MENU 可以快速跳转各个板块哦～",
      "拖着我可以把我放到屏幕任何角落～",
      "鼠标动来动去，我的眼睛也会跟着你看哦！",
      "去点歌台试试手气，说不定能触发隐藏彩蛋～",
    ],
  },
  notifications: {
    modelClicked: "MODEL CLICKED",
    clickWarning: "WARNING: {count} CLICKS TO OVERRIDE",
    unlocked: "SYSTEM OVERRIDE: HIDDEN PROTOCOL ACTIVATED",
    alreadyUnlocked: "MODEL ARCHIVE ALREADY UNLOCKED",
    goldenAlertTitle: "SYSTEM ALERT",
    goldenAlertSubtitle: "HIDDEN EVENT TRIGGERED",
    goldenCongratsTitle: "✨ 恭喜出金！✨",
    goldenBody:
      "如果你是舰长，截图发到群里便可以免费领取一首隐藏歌单。如果不是，两个心动盲盒就能领取！",
    timestampPrefix: "TIMESTAMP:",
    acknowledgeText: "ACKNOWLEDGE",
  },
  errors: {
    title: "⚠ 页面遇到了一点小故障 (Page Crashed)",
    message: "请不用担心，这是一个程序错误，不是你的问题。",
    retryText: "刷新页面重试",
  },
  gacha: {
    pityThreshold: 8000,
    softPityStart: 5000,
    baseRate: 0.0001,
    maxRate: 0.6,
  },
  mail: {
    entryLabel: "发信箱",
    entryHint: "匿名投信给 Uli",
    entryHintDisabled: "发信箱暂时关闭",
    disabledBanner: "发信箱暂时关闭，稍后再来投递吧 ~",
    senderTitle: "MAIL_BOX",
    senderTagline: "把想对 Uli 说的话，匿名地投进这个信箱",
    statusOpen: "ONLINE",
    statusPaused: "OFFLINE",
    pausedMessage: "OFFLINE · 发信箱暂时关闭，稍后再来投递吧 ~",
    placeholderText: "在这里写下你想说的话…",
    placeholderNickname: "称呼（可选）",
    placeholderLink: "B站 / X / 外站链接（可选）",
    successMessage: "SIGNAL SENT · 信号已送达，Uli 会在直播时读到 ~",
  },
};

type AnyRecord = Record<string, unknown>;

function isRecord(value: unknown): value is AnyRecord {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function deepMerge<T>(base: T, override: unknown): T {
  if (!isRecord(base)) return clone(base);
  if (!isRecord(override)) return clone(base);

  const result: AnyRecord = clone(base) as AnyRecord;
  for (const [key, value] of Object.entries(override)) {
    if (value === undefined) continue;
    const baseValue = result[key];
    if (Array.isArray(value)) {
      result[key] = clone(value);
    } else if (isRecord(baseValue) && isRecord(value)) {
      result[key] = deepMerge(baseValue, value);
    } else {
      result[key] = value;
    }
  }
  return result as T;
}

/**
 * 读取非空展示文案。历史数据库里可能存了缺失键或意外保存的空字符串 ""，
 * 此时统一回落到前端实际生效的默认文案，保证后台与前台所见一致。
 */
function normalizeNonEmptyString(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim().length > 0 ? value : fallback;
}

/** 读取允许显式留空的字符串（例如制作人员外链）。 */
function normalizeOptionalString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function normalizeFiniteNumber(
  value: unknown,
  fallback: number,
  options: { min?: number; max?: number; integer?: boolean } = {},
): number {
  const parsed = Number(value);
  let next = Number.isFinite(parsed) ? parsed : fallback;
  if (options.integer) next = Math.round(next);
  if (options.min !== undefined) next = Math.max(options.min, next);
  if (options.max !== undefined) next = Math.min(options.max, next);
  return next;
}

function normalizeKeywordArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return [...fallback];
  const normalized = value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
  return normalized.length > 0 ? Array.from(new Set(normalized)) : [...fallback];
}

function normalizeRulesArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return [...fallback];
  return value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
}

function normalizeDetailsArray(value: unknown, fallback: DetailItem[]): DetailItem[] {
  if (!Array.isArray(value)) return clone(fallback);
  return value.map((item, index) => {
    const record = isRecord(item) ? item : {};
    return {
      id: normalizeOptionalString(record.id, fallback[index]?.id ?? ""),
      img: normalizeOptionalString(record.img, fallback[index]?.img ?? ""),
    };
  });
}

function normalizeCreditsArray(value: unknown, fallback: CreditInfo[]): CreditInfo[] {
  if (!Array.isArray(value)) return clone(fallback);
  return value.map((item, index) => {
    const record = isRecord(item) ? item : {};
    const fallbackGroup = fallback[index];
    const rawPeople = Array.isArray(record.val) ? record.val : fallbackGroup?.val ?? [];
    const val: CreditPerson[] = rawPeople.map((person, pIndex) => {
      const pRec = isRecord(person) ? person : {};
      return {
        name: normalizeOptionalString(pRec.name, fallbackGroup?.val[pIndex]?.name ?? ""),
        link: normalizeOptionalString(pRec.link, fallbackGroup?.val[pIndex]?.link ?? ""),
      };
    });
    return {
      label: normalizeOptionalString(record.label, fallbackGroup?.label ?? ""),
      val,
    };
  });
}

function normalizeNonEmptyStringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return [...fallback];
  const normalized = value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
  return normalized.length > 0 ? normalized : [...fallback];
}

function normalizeNavMenuLinks(value: unknown, fallback: NavMenuItem[]): NavMenuItem[] {
  if (!Array.isArray(value)) return clone(fallback);
  const normalized = value
    .map((item, index) => {
      const record = isRecord(item) ? item : {};
      const fb = fallback[index];
      const idx = normalizeOptionalString(
        record.idx,
        fb?.idx ?? String(index + 1).padStart(2, "0"),
      ).trim();
      const label = normalizeOptionalString(record.label, fb?.label ?? "").trim();
      const cn = normalizeOptionalString(record.cn, fb?.cn ?? "").trim();
      const href = normalizeOptionalString(record.href, fb?.href ?? "#home").trim();
      return label || cn
        ? {
            idx: idx || String(index + 1).padStart(2, "0"),
            label,
            cn,
            href: href || "#home",
          }
        : null;
    })
    .filter((item): item is NavMenuItem => Boolean(item));
  return normalized.length > 0 ? normalized : clone(fallback);
}

function normalizeLiveLinks(value: unknown, fallback: LiveLink[]): LiveLink[] {
  if (!Array.isArray(value)) return clone(fallback);
  return value.map((item, index) => {
    const record = isRecord(item) ? item : {};
    const title = normalizeOptionalString(record.title, fallback[index]?.title ?? "");
    const matchedFallback =
      fallback.find((f) => f.title === title) ?? fallback[index];
    return {
      title,
      url: normalizeOptionalString(record.url, matchedFallback?.url ?? ""),
      icon: normalizeNonEmptyString(record.icon, matchedFallback?.icon ?? "Music"),
      color: normalizeNonEmptyString(record.color, matchedFallback?.color ?? "cyan"),
      subtitleTag: normalizeOptionalString(
        record.subtitleTag,
        matchedFallback?.subtitleTag ?? "",
      ),
      subtitleCn: normalizeOptionalString(
        record.subtitleCn,
        matchedFallback?.subtitleCn ?? "",
      ),
    };
  });
}

function normalizeCategories(value: unknown, fallback: SongCategory[]): SongCategory[] {
  if (!Array.isArray(value)) return clone(fallback);
  const normalized = value
    .map((item, index) => {
      const record = isRecord(item) ? item : {};
      const id = normalizeOptionalString(record.id, fallback[index]?.id ?? "").trim();
      const label = normalizeOptionalString(record.label, fallback[index]?.label ?? "").trim();
      return id && label ? { id, label } : null;
    })
    .filter((item): item is SongCategory => Boolean(item));
  return normalized.length > 0 ? normalized : clone(fallback);
}

export function mergeSiteConfig(raw: unknown): EditableSiteConfig {
  return deepMerge(DEFAULT_SITE_CONFIG, raw);
}

/**
 * 归一化并清洗可编辑配置：
 * - 用 DEFAULT_SITE_CONFIG 填补缺失或历史空串字段；
 * - 剥离运行时派生字段（activeTopics、mailEnabled、api.bilibili）及已废弃死字段。
 */
export function sanitizeEditableSiteConfig(raw: unknown): EditableSiteConfig {
  const merged = mergeSiteConfig(raw);
  const d = DEFAULT_SITE_CONFIG;

  const baseRate = normalizeFiniteNumber(merged.gacha.baseRate, d.gacha.baseRate, {
    min: 0,
    max: 1,
  });

  return {
    seo: {
      title: normalizeNonEmptyString(merged.seo.title, d.seo.title),
      description: normalizeNonEmptyString(merged.seo.description, d.seo.description),
      keywords: normalizeKeywordArray(merged.seo.keywords, d.seo.keywords),
      siteName: normalizeNonEmptyString(merged.seo.siteName, d.seo.siteName),
      playlistName: normalizeNonEmptyString(merged.seo.playlistName, d.seo.playlistName),
      playlistDescription: normalizeNonEmptyString(
        merged.seo.playlistDescription,
        d.seo.playlistDescription,
      ),
    },
    pwa: {
      manifestName: normalizeNonEmptyString(merged.pwa.manifestName, d.pwa.manifestName),
      manifestShortName: normalizeNonEmptyString(
        merged.pwa.manifestShortName,
        d.pwa.manifestShortName,
      ),
      manifestDescription: normalizeNonEmptyString(
        merged.pwa.manifestDescription,
        d.pwa.manifestDescription,
      ),
      installTitle: normalizeNonEmptyString(merged.pwa.installTitle, d.pwa.installTitle),
      installDescription: normalizeNonEmptyString(
        merged.pwa.installDescription,
        d.pwa.installDescription,
      ),
      installIosDescription: normalizeNonEmptyString(
        merged.pwa.installIosDescription,
        d.pwa.installIosDescription,
      ),
      installButton: normalizeNonEmptyString(merged.pwa.installButton, d.pwa.installButton),
      iosStepOne: normalizeNonEmptyString(merged.pwa.iosStepOne, d.pwa.iosStepOne),
      iosStepTwo: normalizeNonEmptyString(merged.pwa.iosStepTwo, d.pwa.iosStepTwo),
      updateTitle: normalizeNonEmptyString(merged.pwa.updateTitle, d.pwa.updateTitle),
      updateDescription: normalizeNonEmptyString(
        merged.pwa.updateDescription,
        d.pwa.updateDescription,
      ),
      updateButton: normalizeNonEmptyString(merged.pwa.updateButton, d.pwa.updateButton),
    },
    offline: {
      metadataTitle: normalizeNonEmptyString(
        merged.offline.metadataTitle,
        d.offline.metadataTitle,
      ),
      metadataDescription: normalizeNonEmptyString(
        merged.offline.metadataDescription,
        d.offline.metadataDescription,
      ),
      title: normalizeNonEmptyString(merged.offline.title, d.offline.title),
      body: normalizeNonEmptyString(merged.offline.body, d.offline.body),
      statusText: normalizeNonEmptyString(merged.offline.statusText, d.offline.statusText),
      retryButton: normalizeNonEmptyString(merged.offline.retryButton, d.offline.retryButton),
    },
    system: {
      configUpdatedToast: normalizeNonEmptyString(
        merged.system.configUpdatedToast,
        d.system.configUpdatedToast,
      ),
    },
    entrance: {
      eyebrow: normalizeNonEmptyString(merged.entrance.eyebrow, d.entrance.eyebrow),
      eyebrowOverdrive: normalizeNonEmptyString(
        merged.entrance.eyebrowOverdrive,
        d.entrance.eyebrowOverdrive,
      ),
      mainWord: normalizeNonEmptyString(merged.entrance.mainWord, d.entrance.mainWord),
      skipLabel: normalizeNonEmptyString(merged.entrance.skipLabel, d.entrance.skipLabel),
      skipKeyHint: normalizeNonEmptyString(merged.entrance.skipKeyHint, d.entrance.skipKeyHint),
      syncLabel: normalizeNonEmptyString(merged.entrance.syncLabel, d.entrance.syncLabel),
      statusSteps: normalizeNonEmptyStringArray(
        merged.entrance.statusSteps,
        d.entrance.statusSteps,
      ),
    },
    navigation: {
      brandTitle: normalizeNonEmptyString(merged.navigation.brandTitle, d.navigation.brandTitle),
      brandSub: normalizeNonEmptyString(merged.navigation.brandSub, d.navigation.brandSub),
      brandSubOverdrive: normalizeNonEmptyString(
        merged.navigation.brandSubOverdrive,
        d.navigation.brandSubOverdrive,
      ),
      liveOnlineBadge: normalizeNonEmptyString(
        merged.navigation.liveOnlineBadge,
        d.navigation.liveOnlineBadge,
      ),
      liveStandbyBadge: normalizeNonEmptyString(
        merged.navigation.liveStandbyBadge,
        d.navigation.liveStandbyBadge,
      ),
      menuOpenLabel: normalizeNonEmptyString(
        merged.navigation.menuOpenLabel,
        d.navigation.menuOpenLabel,
      ),
      menuCloseLabel: normalizeNonEmptyString(
        merged.navigation.menuCloseLabel,
        d.navigation.menuCloseLabel,
      ),
      drawerHeader: normalizeNonEmptyString(
        merged.navigation.drawerHeader,
        d.navigation.drawerHeader,
      ),
      menuLinks: normalizeNavMenuLinks(merged.navigation.menuLinks, d.navigation.menuLinks),
      drawerSysMailTag: normalizeNonEmptyString(
        merged.navigation.drawerSysMailTag,
        d.navigation.drawerSysMailTag,
      ),
      drawerSysGachaTag: normalizeNonEmptyString(
        merged.navigation.drawerSysGachaTag,
        d.navigation.drawerSysGachaTag,
      ),
      drawerSysGameTag: normalizeNonEmptyString(
        merged.navigation.drawerSysGameTag,
        d.navigation.drawerSysGameTag,
      ),
      gachaMenuLabel: normalizeNonEmptyString(
        merged.navigation.gachaMenuLabel,
        d.navigation.gachaMenuLabel,
      ),
      roomPrefix: normalizeNonEmptyString(merged.navigation.roomPrefix, d.navigation.roomPrefix),
      replayIntroLabel: normalizeNonEmptyString(
        merged.navigation.replayIntroLabel,
        d.navigation.replayIntroLabel,
      ),
      bilibiliLiveLabel: normalizeNonEmptyString(
        merged.navigation.bilibiliLiveLabel,
        d.navigation.bilibiliLiveLabel,
      ),
      bilibiliSpaceLabel: normalizeNonEmptyString(
        merged.navigation.bilibiliSpaceLabel,
        d.navigation.bilibiliSpaceLabel,
      ),
      bilibiliSpaceUrl: normalizeNonEmptyString(
        merged.navigation.bilibiliSpaceUrl,
        d.navigation.bilibiliSpaceUrl,
      ),
      dockOpenLabel: normalizeNonEmptyString(
        merged.navigation.dockOpenLabel,
        d.navigation.dockOpenLabel,
      ),
      dockCloseLabel: normalizeNonEmptyString(
        merged.navigation.dockCloseLabel,
        d.navigation.dockCloseLabel,
      ),
      dockGachaTitle: normalizeNonEmptyString(
        merged.navigation.dockGachaTitle,
        d.navigation.dockGachaTitle,
      ),
      dockGachaHint: normalizeNonEmptyString(
        merged.navigation.dockGachaHint,
        d.navigation.dockGachaHint,
      ),
      dockGameHint: normalizeNonEmptyString(
        merged.navigation.dockGameHint,
        d.navigation.dockGameHint,
      ),
    },
    hero: {
      code: normalizeNonEmptyString(merged.hero.code, d.hero.code),
      title: normalizeNonEmptyString(merged.hero.title, d.hero.title),
      subtitle: normalizeNonEmptyString(merged.hero.subtitle, d.hero.subtitle),
      projectName: normalizeNonEmptyString(merged.hero.projectName, d.hero.projectName),
      startBtn: normalizeNonEmptyString(merged.hero.startBtn, d.hero.startBtn),
      scrollText: normalizeNonEmptyString(merged.hero.scrollText, d.hero.scrollText),
      statusText: normalizeNonEmptyString(merged.hero.statusText, d.hero.statusText),
      followersText: normalizeNonEmptyString(merged.hero.followersText, d.hero.followersText),
      statsLoadingText: normalizeNonEmptyString(
        merged.hero.statsLoadingText,
        d.hero.statsLoadingText,
      ),
      statsErrorText: normalizeNonEmptyString(merged.hero.statsErrorText, d.hero.statsErrorText),
      statsOfflineText: normalizeNonEmptyString(
        merged.hero.statsOfflineText,
        d.hero.statsOfflineText,
      ),
      ghostWord: normalizeNonEmptyString(merged.hero.ghostWord, d.hero.ghostWord),
      ghostWordOverdrive: normalizeNonEmptyString(
        merged.hero.ghostWordOverdrive,
        d.hero.ghostWordOverdrive,
      ),
      sideSignalText: normalizeNonEmptyString(merged.hero.sideSignalText, d.hero.sideSignalText),
      sideSignalOverdriveText: normalizeNonEmptyString(
        merged.hero.sideSignalOverdriveText,
        d.hero.sideSignalOverdriveText,
      ),
      sideRightText: normalizeNonEmptyString(merged.hero.sideRightText, d.hero.sideRightText),
      crestTag: normalizeNonEmptyString(merged.hero.crestTag, d.hero.crestTag),
      crestTagOverdrive: normalizeNonEmptyString(
        merged.hero.crestTagOverdrive,
        d.hero.crestTagOverdrive,
      ),
      telemetrySystemOnline: normalizeNonEmptyString(
        merged.hero.telemetrySystemOnline,
        d.hero.telemetrySystemOnline,
      ),
      telemetrySystemOverdrive: normalizeNonEmptyString(
        merged.hero.telemetrySystemOverdrive,
        d.hero.telemetrySystemOverdrive,
      ),
      telemetryLiveLabel: normalizeNonEmptyString(
        merged.hero.telemetryLiveLabel,
        d.hero.telemetryLiveLabel,
      ),
      telemetryStandbyLabel: normalizeNonEmptyString(
        merged.hero.telemetryStandbyLabel,
        d.hero.telemetryStandbyLabel,
      ),
      liveRoomBtnText: normalizeNonEmptyString(merged.hero.liveRoomBtnText, d.hero.liveRoomBtnText),
      marqueeOverdriveText: normalizeNonEmptyString(
        merged.hero.marqueeOverdriveText,
        d.hero.marqueeOverdriveText,
      ),
      marqueeLiveTemplate: normalizeNonEmptyString(
        merged.hero.marqueeLiveTemplate,
        d.hero.marqueeLiveTemplate,
      ),
      marqueeStandbyTemplate: normalizeNonEmptyString(
        merged.hero.marqueeStandbyTemplate,
        d.hero.marqueeStandbyTemplate,
      ),
      scrollIndexText: normalizeNonEmptyString(merged.hero.scrollIndexText, d.hero.scrollIndexText),
    },
    model: {
      sectionMeta: normalizeNonEmptyString(merged.model.sectionMeta, d.model.sectionMeta),
      titlePrefix: normalizeNonEmptyString(merged.model.titlePrefix, d.model.titlePrefix),
      titleSuffix: normalizeNonEmptyString(merged.model.titleSuffix, d.model.titleSuffix),
      syncRate: normalizeNonEmptyString(merged.model.syncRate, d.model.syncRate),
      statusOnline: normalizeNonEmptyString(merged.model.statusOnline, d.model.statusOnline),
      statusOverdrive: normalizeNonEmptyString(
        merged.model.statusOverdrive,
        d.model.statusOverdrive,
      ),
      chamberGhostTitle: normalizeNonEmptyString(
        merged.model.chamberGhostTitle,
        d.model.chamberGhostTitle,
      ),
      chamberGhostTitleOverdrive: normalizeNonEmptyString(
        merged.model.chamberGhostTitleOverdrive,
        d.model.chamberGhostTitleOverdrive,
      ),
      chamberScanBadge: normalizeNonEmptyString(
        merged.model.chamberScanBadge,
        d.model.chamberScanBadge,
      ),
      chamberScanBadgeOverdrive: normalizeNonEmptyString(
        merged.model.chamberScanBadgeOverdrive,
        d.model.chamberScanBadgeOverdrive,
      ),
      lockPrefix: normalizeNonEmptyString(merged.model.lockPrefix, d.model.lockPrefix),
      detailSuffix: normalizeNonEmptyString(merged.model.detailSuffix, d.model.detailSuffix),
      calibrationReadyText: normalizeNonEmptyString(
        merged.model.calibrationReadyText,
        d.model.calibrationReadyText,
      ),
      rulerMarks: normalizeRulesArray(merged.model.rulerMarks, d.model.rulerMarks),
      overrideActiveLabel: normalizeNonEmptyString(
        merged.model.overrideActiveLabel,
        d.model.overrideActiveLabel,
      ),
      overrideGaugePrefix: normalizeNonEmptyString(
        merged.model.overrideGaugePrefix,
        d.model.overrideGaugePrefix,
      ),
      chamberFooterLabel: normalizeNonEmptyString(
        merged.model.chamberFooterLabel,
        d.model.chamberFooterLabel,
      ),
      chamberInspectHint: normalizeNonEmptyString(
        merged.model.chamberInspectHint,
        d.model.chamberInspectHint,
      ),
      fullHdBtnLabel: normalizeNonEmptyString(merged.model.fullHdBtnLabel, d.model.fullHdBtnLabel),
      loupeIdleLabel: normalizeNonEmptyString(merged.model.loupeIdleLabel, d.model.loupeIdleLabel),
      loupeActiveLabel: normalizeNonEmptyString(
        merged.model.loupeActiveLabel,
        d.model.loupeActiveLabel,
      ),
      dossierTitle: normalizeNonEmptyString(merged.model.dossierTitle, d.model.dossierTitle),
      dossierFooter: normalizeNonEmptyString(merged.model.dossierFooter, d.model.dossierFooter),
      dossierUnlockBadge: normalizeNonEmptyString(
        merged.model.dossierUnlockBadge,
        d.model.dossierUnlockBadge,
      ),
      lightboxPrefix: normalizeNonEmptyString(merged.model.lightboxPrefix, d.model.lightboxPrefix),
      lightboxCloseLabel: normalizeNonEmptyString(
        merged.model.lightboxCloseLabel,
        d.model.lightboxCloseLabel,
      ),
      details: normalizeDetailsArray(merged.model.details, d.model.details),
      credits: normalizeCreditsArray(merged.model.credits, d.model.credits),
    },
    live: {
      sectionMeta: normalizeNonEmptyString(merged.live.sectionMeta, d.live.sectionMeta),
      titlePrefix: normalizeNonEmptyString(merged.live.titlePrefix, d.live.titlePrefix),
      titleSuffix: normalizeNonEmptyString(merged.live.titleSuffix, d.live.titleSuffix),
      title: normalizeNonEmptyString(merged.live.title, d.live.title),
      roomId: normalizeNonEmptyString(merged.live.roomId, d.live.roomId),
      roomPrefix: normalizeNonEmptyString(merged.live.roomPrefix, d.live.roomPrefix),
      roomPlatformTag: normalizeNonEmptyString(merged.live.roomPlatformTag, d.live.roomPlatformTag),
      sideRoomPrefix: normalizeNonEmptyString(merged.live.sideRoomPrefix, d.live.sideRoomPrefix),
      sideOnlineStatus: normalizeNonEmptyString(
        merged.live.sideOnlineStatus,
        d.live.sideOnlineStatus,
      ),
      sideStandbyStatus: normalizeNonEmptyString(
        merged.live.sideStandbyStatus,
        d.live.sideStandbyStatus,
      ),
      transmitterActiveText: normalizeNonEmptyString(
        merged.live.transmitterActiveText,
        d.live.transmitterActiveText,
      ),
      transmitterStandbyText: normalizeNonEmptyString(
        merged.live.transmitterStandbyText,
        d.live.transmitterStandbyText,
      ),
      liveNowText: normalizeNonEmptyString(merged.live.liveNowText, d.live.liveNowText),
      offlineText: normalizeNonEmptyString(merged.live.offlineText, d.live.offlineText),
      scheduleTitle: normalizeNonEmptyString(merged.live.scheduleTitle, d.live.scheduleTitle),
      offDayPrefix: normalizeNonEmptyString(merged.live.offDayPrefix, d.live.offDayPrefix),
      rulesTitle: normalizeNonEmptyString(merged.live.rulesTitle, d.live.rulesTitle),
      channelsHeaderEn: normalizeNonEmptyString(
        merged.live.channelsHeaderEn,
        d.live.channelsHeaderEn,
      ),
      channelsHeaderCn: normalizeNonEmptyString(
        merged.live.channelsHeaderCn,
        d.live.channelsHeaderCn,
      ),
      channelsCountUnit: normalizeNonEmptyString(
        merged.live.channelsCountUnit,
        d.live.channelsCountUnit,
      ),
      channelFallbackSub: normalizeNonEmptyString(
        merged.live.channelFallbackSub,
        d.live.channelFallbackSub,
      ),
      channelOpenLabel: normalizeNonEmptyString(
        merged.live.channelOpenLabel,
        d.live.channelOpenLabel,
      ),
      systemsHeader: normalizeNonEmptyString(merged.live.systemsHeader, d.live.systemsHeader),
      gamePortalText: normalizeNonEmptyString(merged.live.gamePortalText, d.live.gamePortalText),
      gamePortalDesc: normalizeNonEmptyString(merged.live.gamePortalDesc, d.live.gamePortalDesc),
      mailCardTag: normalizeNonEmptyString(merged.live.mailCardTag, d.live.mailCardTag),
      gachaCardTitle: normalizeNonEmptyString(merged.live.gachaCardTitle, d.live.gachaCardTitle),
      gachaCardDesc: normalizeNonEmptyString(merged.live.gachaCardDesc, d.live.gachaCardDesc),
      schedule: {
        morning: normalizeNonEmptyString(merged.live.schedule.morning, d.live.schedule.morning),
        evening: normalizeNonEmptyString(merged.live.schedule.evening, d.live.schedule.evening),
        off: normalizeNonEmptyString(merged.live.schedule.off, d.live.schedule.off),
      },
      rules: normalizeRulesArray(merged.live.rules, d.live.rules),
      links: normalizeLiveLinks(merged.live.links, d.live.links),
    },
    gallery: {
      sectionMeta: normalizeNonEmptyString(merged.gallery.sectionMeta, d.gallery.sectionMeta),
      titlePrefix: normalizeNonEmptyString(merged.gallery.titlePrefix, d.gallery.titlePrefix),
      titleSuffix: normalizeNonEmptyString(merged.gallery.titleSuffix, d.gallery.titleSuffix),
      scrollText: normalizeNonEmptyString(merged.gallery.scrollText, d.gallery.scrollText),
      datePrefix: normalizeNonEmptyString(merged.gallery.datePrefix, d.gallery.datePrefix),
      submissionsUnit: normalizeNonEmptyString(
        merged.gallery.submissionsUnit,
        d.gallery.submissionsUnit,
      ),
      syncingFeedText: normalizeNonEmptyString(
        merged.gallery.syncingFeedText,
        d.gallery.syncingFeedText,
      ),
      durationPrefix: normalizeNonEmptyString(
        merged.gallery.durationPrefix,
        d.gallery.durationPrefix,
      ),
      watchBtnLabel: normalizeNonEmptyString(merged.gallery.watchBtnLabel, d.gallery.watchBtnLabel),
      scrollCuePrefix: normalizeNonEmptyString(
        merged.gallery.scrollCuePrefix,
        d.gallery.scrollCuePrefix,
      ),
      continueCueLabel: normalizeNonEmptyString(
        merged.gallery.continueCueLabel,
        d.gallery.continueCueLabel,
      ),
      desktopFeedHeader: normalizeNonEmptyString(
        merged.gallery.desktopFeedHeader,
        d.gallery.desktopFeedHeader,
      ),
      mobileFeedHeader: normalizeNonEmptyString(
        merged.gallery.mobileFeedHeader,
        d.gallery.mobileFeedHeader,
      ),
      openSpaceLabel: normalizeNonEmptyString(
        merged.gallery.openSpaceLabel,
        d.gallery.openSpaceLabel,
      ),
      fallbackMessage: normalizeNonEmptyString(
        merged.gallery.fallbackMessage,
        d.gallery.fallbackMessage,
      ),
      fallbackBtnLabel: normalizeNonEmptyString(
        merged.gallery.fallbackBtnLabel,
        d.gallery.fallbackBtnLabel,
      ),
    },
    song_ui: {
      sectionMeta: normalizeNonEmptyString(merged.song_ui.sectionMeta, d.song_ui.sectionMeta),
      titlePrefix: normalizeNonEmptyString(merged.song_ui.titlePrefix, d.song_ui.titlePrefix),
      titleSuffix: normalizeNonEmptyString(merged.song_ui.titleSuffix, d.song_ui.titleSuffix),
      tracksIndexedUnit: normalizeNonEmptyString(
        merged.song_ui.tracksIndexedUnit,
        d.song_ui.tracksIndexedUnit,
      ),
      sideHintText: normalizeNonEmptyString(merged.song_ui.sideHintText, d.song_ui.sideHintText),
      discCoreLabel: normalizeNonEmptyString(merged.song_ui.discCoreLabel, d.song_ui.discCoreLabel),
      previewDefaultLabel: normalizeNonEmptyString(
        merged.song_ui.previewDefaultLabel,
        d.song_ui.previewDefaultLabel,
      ),
      previewHiddenLabel: normalizeNonEmptyString(
        merged.song_ui.previewHiddenLabel,
        d.song_ui.previewHiddenLabel,
      ),
      previewEmptyTitle: normalizeNonEmptyString(
        merged.song_ui.previewEmptyTitle,
        d.song_ui.previewEmptyTitle,
      ),
      previewDefaultArtist: normalizeNonEmptyString(
        merged.song_ui.previewDefaultArtist,
        d.song_ui.previewDefaultArtist,
      ),
      previewEmptyDesc: normalizeNonEmptyString(
        merged.song_ui.previewEmptyDesc,
        d.song_ui.previewEmptyDesc,
      ),
      serverText: normalizeNonEmptyString(merged.song_ui.serverText, d.song_ui.serverText),
      serverOnline: normalizeNonEmptyString(merged.song_ui.serverOnline, d.song_ui.serverOnline),
      serverOffline: normalizeNonEmptyString(
        merged.song_ui.serverOffline,
        d.song_ui.serverOffline,
      ),
      pityText: normalizeNonEmptyString(merged.song_ui.pityText, d.song_ui.pityText),
      searchPlaceholder: normalizeNonEmptyString(
        merged.song_ui.searchPlaceholder,
        d.song_ui.searchPlaceholder,
      ),
      randomizeBtn: normalizeNonEmptyString(merged.song_ui.randomizeBtn, d.song_ui.randomizeBtn),
      syncingBtn: normalizeNonEmptyString(merged.song_ui.syncingBtn, d.song_ui.syncingBtn),
      copiedPrefix: normalizeNonEmptyString(merged.song_ui.copiedPrefix, d.song_ui.copiedPrefix),
      copyCommandPrefix: normalizeNonEmptyString(
        merged.song_ui.copyCommandPrefix,
        d.song_ui.copyCommandPrefix,
      ),
      emptyText: normalizeNonEmptyString(merged.song_ui.emptyText, d.song_ui.emptyText),
      secretTag: normalizeNonEmptyString(merged.song_ui.secretTag, d.song_ui.secretTag),
      copiedTag: normalizeNonEmptyString(merged.song_ui.copiedTag, d.song_ui.copiedTag),
      copyTag: normalizeNonEmptyString(merged.song_ui.copyTag, d.song_ui.copyTag),
      hiddenCategoryLabel: normalizeNonEmptyString(
        merged.song_ui.hiddenCategoryLabel,
        d.song_ui.hiddenCategoryLabel,
      ),
      hiddenArtistLabel: normalizeNonEmptyString(
        merged.song_ui.hiddenArtistLabel,
        d.song_ui.hiddenArtistLabel,
      ),
      categories: normalizeCategories(merged.song_ui.categories, d.song_ui.categories),
    },
    games: {
      lobbyTitlePrefix: normalizeNonEmptyString(
        merged.games.lobbyTitlePrefix,
        d.games.lobbyTitlePrefix,
      ),
      lobbyTitleSuffix: normalizeNonEmptyString(
        merged.games.lobbyTitleSuffix,
        d.games.lobbyTitleSuffix,
      ),
      lobbySubtitle: normalizeNonEmptyString(merged.games.lobbySubtitle, d.games.lobbySubtitle),
      arenaTitle: normalizeNonEmptyString(merged.games.arenaTitle, d.games.arenaTitle),
      arenaDesc: normalizeNonEmptyString(merged.games.arenaDesc, d.games.arenaDesc),
      arenaStatus: normalizeNonEmptyString(merged.games.arenaStatus, d.games.arenaStatus),
      dgpTitle: normalizeNonEmptyString(merged.games.dgpTitle, d.games.dgpTitle),
      dgpDesc: normalizeNonEmptyString(merged.games.dgpDesc, d.games.dgpDesc),
      dgpStatus: normalizeNonEmptyString(merged.games.dgpStatus, d.games.dgpStatus),
      returnText: normalizeNonEmptyString(merged.games.returnText, d.games.returnText),
    },
    videos: {
      sectionMeta: normalizeNonEmptyString(merged.videos.sectionMeta, d.videos.sectionMeta),
      titlePrefix: normalizeNonEmptyString(merged.videos.titlePrefix, d.videos.titlePrefix),
      titleSuffix: normalizeNonEmptyString(merged.videos.titleSuffix, d.videos.titleSuffix),
      hiddenTitlePrefix: normalizeNonEmptyString(
        merged.videos.hiddenTitlePrefix,
        d.videos.hiddenTitlePrefix,
      ),
      hiddenTitleSuffix: normalizeNonEmptyString(
        merged.videos.hiddenTitleSuffix,
        d.videos.hiddenTitleSuffix,
      ),
      channelNormal: normalizeNonEmptyString(merged.videos.channelNormal, d.videos.channelNormal),
      channelHidden: normalizeNonEmptyString(merged.videos.channelHidden, d.videos.channelHidden),
      signalNormal: normalizeNonEmptyString(merged.videos.signalNormal, d.videos.signalNormal),
      signalHidden: normalizeNonEmptyString(merged.videos.signalHidden, d.videos.signalHidden),
      monitorStatusNormal: normalizeNonEmptyString(
        merged.videos.monitorStatusNormal,
        d.videos.monitorStatusNormal,
      ),
      monitorStatusHidden: normalizeNonEmptyString(
        merged.videos.monitorStatusHidden,
        d.videos.monitorStatusHidden,
      ),
      hiddenTitle: normalizeNonEmptyString(merged.videos.hiddenTitle, d.videos.hiddenTitle),
      unlockedTitle: normalizeNonEmptyString(merged.videos.unlockedTitle, d.videos.unlockedTitle),
    },
    footer: {
      text: normalizeNonEmptyString(merged.footer.text, d.footer.text),
      finaleTitle: normalizeNonEmptyString(merged.footer.finaleTitle, d.footer.finaleTitle),
      finaleSubtitle: normalizeOptionalString(
        merged.footer.finaleSubtitle,
        d.footer.finaleSubtitle,
      ),
    },
    pet: {
      enabled:
        typeof merged.pet.enabled === "boolean" ? merged.pet.enabled : d.pet.enabled,
      name: normalizeNonEmptyString(merged.pet.name, d.pet.name),
      wakeupLabel: normalizeNonEmptyString(merged.pet.wakeupLabel, d.pet.wakeupLabel),
      minimizeTitle: normalizeNonEmptyString(merged.pet.minimizeTitle, d.pet.minimizeTitle),
      resetPosTitle: normalizeNonEmptyString(merged.pet.resetPosTitle, d.pet.resetPosTitle),
      talkTitle: normalizeNonEmptyString(merged.pet.talkTitle, d.pet.talkTitle),
      expressionTitle: normalizeNonEmptyString(
        merged.pet.expressionTitle,
        d.pet.expressionTitle,
      ),
      resetExpressionLabel: normalizeNonEmptyString(
        merged.pet.resetExpressionLabel,
        d.pet.resetExpressionLabel,
      ),
      loadingText: normalizeNonEmptyString(merged.pet.loadingText, d.pet.loadingText),
      expressionNames: {
        key1: normalizeNonEmptyString(
          merged.pet.expressionNames.key1,
          d.pet.expressionNames.key1,
        ),
        key2: normalizeNonEmptyString(
          merged.pet.expressionNames.key2,
          d.pet.expressionNames.key2,
        ),
        key3: normalizeNonEmptyString(
          merged.pet.expressionNames.key3,
          d.pet.expressionNames.key3,
        ),
        key4: normalizeNonEmptyString(
          merged.pet.expressionNames.key4,
          d.pet.expressionNames.key4,
        ),
        key5: normalizeNonEmptyString(
          merged.pet.expressionNames.key5,
          d.pet.expressionNames.key5,
        ),
      },
      greetings: normalizeNonEmptyStringArray(merged.pet.greetings, d.pet.greetings),
      headPatLines: normalizeNonEmptyStringArray(
        merged.pet.headPatLines,
        d.pet.headPatLines,
      ),
      pokeLines: normalizeNonEmptyStringArray(merged.pet.pokeLines, d.pet.pokeLines),
      dragLines: normalizeNonEmptyStringArray(merged.pet.dragLines, d.pet.dragLines),
      micLines: normalizeNonEmptyStringArray(merged.pet.micLines, d.pet.micLines),
      overdriveLine: normalizeNonEmptyString(merged.pet.overdriveLine, d.pet.overdriveLine),
      idleLines: normalizeRulesArray(merged.pet.idleLines, d.pet.idleLines),
    },
    notifications: {
      modelClicked: normalizeNonEmptyString(
        merged.notifications.modelClicked,
        d.notifications.modelClicked,
      ),
      clickWarning: normalizeNonEmptyString(
        merged.notifications.clickWarning,
        d.notifications.clickWarning,
      ),
      unlocked: normalizeNonEmptyString(merged.notifications.unlocked, d.notifications.unlocked),
      alreadyUnlocked: normalizeNonEmptyString(
        merged.notifications.alreadyUnlocked,
        d.notifications.alreadyUnlocked,
      ),
      goldenAlertTitle: normalizeNonEmptyString(
        merged.notifications.goldenAlertTitle,
        d.notifications.goldenAlertTitle,
      ),
      goldenAlertSubtitle: normalizeNonEmptyString(
        merged.notifications.goldenAlertSubtitle,
        d.notifications.goldenAlertSubtitle,
      ),
      goldenCongratsTitle: normalizeNonEmptyString(
        merged.notifications.goldenCongratsTitle,
        d.notifications.goldenCongratsTitle,
      ),
      goldenBody: normalizeNonEmptyString(
        merged.notifications.goldenBody,
        d.notifications.goldenBody,
      ),
      timestampPrefix: normalizeNonEmptyString(
        merged.notifications.timestampPrefix,
        d.notifications.timestampPrefix,
      ),
      acknowledgeText: normalizeNonEmptyString(
        merged.notifications.acknowledgeText,
        d.notifications.acknowledgeText,
      ),
    },
    errors: {
      title: normalizeNonEmptyString(merged.errors.title, d.errors.title),
      message: normalizeNonEmptyString(merged.errors.message, d.errors.message),
      retryText: normalizeNonEmptyString(merged.errors.retryText, d.errors.retryText),
    },
    gacha: {
      pityThreshold: normalizeFiniteNumber(merged.gacha.pityThreshold, d.gacha.pityThreshold, {
        min: 1,
        integer: true,
      }),
      softPityStart: normalizeFiniteNumber(merged.gacha.softPityStart, d.gacha.softPityStart, {
        min: 0,
        integer: true,
      }),
      baseRate,
      maxRate: normalizeFiniteNumber(merged.gacha.maxRate, d.gacha.maxRate, {
        min: baseRate,
        max: 1,
      }),
    },
    mail: {
      entryLabel: normalizeNonEmptyString(merged.mail.entryLabel, d.mail.entryLabel),
      entryHint: normalizeNonEmptyString(merged.mail.entryHint, d.mail.entryHint),
      entryHintDisabled: normalizeNonEmptyString(
        merged.mail.entryHintDisabled,
        d.mail.entryHintDisabled,
      ),
      disabledBanner: normalizeNonEmptyString(merged.mail.disabledBanner, d.mail.disabledBanner),
      senderTitle: normalizeNonEmptyString(merged.mail.senderTitle, d.mail.senderTitle),
      senderTagline: normalizeNonEmptyString(merged.mail.senderTagline, d.mail.senderTagline),
      statusOpen: normalizeNonEmptyString(merged.mail.statusOpen, d.mail.statusOpen),
      statusPaused: normalizeNonEmptyString(merged.mail.statusPaused, d.mail.statusPaused),
      pausedMessage: normalizeNonEmptyString(merged.mail.pausedMessage, d.mail.pausedMessage),
      placeholderText: normalizeNonEmptyString(
        merged.mail.placeholderText,
        d.mail.placeholderText,
      ),
      placeholderNickname: normalizeNonEmptyString(
        merged.mail.placeholderNickname,
        d.mail.placeholderNickname,
      ),
      placeholderLink: normalizeNonEmptyString(
        merged.mail.placeholderLink,
        d.mail.placeholderLink,
      ),
      successMessage: normalizeNonEmptyString(merged.mail.successMessage, d.mail.successMessage),
    },
  };
}

export function withRuntimeSiteConfig(
  editableConfig: EditableSiteConfig,
  runtime: { activeTopics?: ActiveTopicSummary[]; mailEnabled?: boolean } = {},
): RuntimeSiteConfig {
  return {
    ...editableConfig,
    api: { bilibili: "/api/bilibili" },
    activeTopics: runtime.activeTopics ?? [],
    mailEnabled: runtime.mailEnabled ?? true,
  };
}
