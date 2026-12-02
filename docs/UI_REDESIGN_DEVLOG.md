# PROJECT BLUE MORPHO · 首页 UI 重构开发日志

> 记录日期：2026-12-02
>
> 适用仓库：`Morphling0717/Next_UliUli`
>
> 开发分支：`feat/cyber-idol-ui-redesign`（基于 `main` 提交 `7178716` 切出，**未合并进 `main`**）
>
> 本文不包含任何密码、私钥或生产环境敏感变量。

---

## 1. 背景与需求诊断

### 1.1 需求出发点
- 现有线上站点（`Next_UliUli`）功能完整，但首页视觉偏传统暗色卡片 + 毛玻璃堆叠，缺乏更强的创意识别度与舞台张力。
- 参考仓库 `Morphling0717/Next_NewUli`（受日系虚拟偶像企划官网启发的反 modern 排版与滚动编排）具有强烈的创意设计感，但直接套用存在两大硬冲突：
  1. **色调冲突**：`Next_NewUli` 采用日间亮冰蓝 `#cddee5` + 饱和宝蓝 `#003cff` + 荧光酸黄 `#f5ff14`，与丝瓜Uli 的核心角色视觉（`Model.webp` / `Model2.webp` / `Background.webp` 中的黑曜石机能风、暗夜蓝闪蝶鳞翅、生物荧光青 `#2de2e6` 与闪蝶钴蓝 `#0c52ff`）不兼容。
  2. **站点性质不匹配**：`Next_NewUli` 是静态宣传册模型（新闻 / 巡演 / 唱片 / 联系表单），而 `Next_UliUli` 是高互动的粉丝据点与控制台（实时 B 站直播与最新 15 条投稿、带服务端保底和出金弹窗的点歌系统、10 连戳/科乐美秘籍现实翻转、匿名发信箱、表情包扭蛋机、名字大乱斗 V4 & 欲望大奖赛 DGP，以及 `/admin` 实时 CMS 热更新）。

### 1.2 确立的最终方向
用户明确核心定位：**「未来感 + 偶像感」**，并保留 `Next_NewUli` 的「极度不 modern、反模板化」创意结构：
- 零圆角 SaaS 卡片，全站由贯穿式 4 列极细建筑网格线（`PartsLine`）与十字准星（`Cross`）构成骨架。
- 配色收敛为丝瓜Uli 原生基因：**黑曜石暗夜舞台 `#04060c` × 生物荧光青 `#2de2e6` × 闪蝶钴蓝 `#0c52ff` × 冷白反色块 `#e8f4fa` × 虹彩蝶翼微光**。
- 隐藏协议解锁（10 连戳 / `↑↑↓↓←→←→BA` / 点歌出金）触发整站 CSS 变量切换为 **幻彩紫青 `OVERDRIVE` 模式**（`data-overdrive="true"`），同步翻转立绘为 `Model2.webp`、解锁 `CLASSIFIED` 曲目和 `/video/2.mp4`。

---

## 2. 本轮开发时间线与变更记录

### 阶段 A：工作环境与容器化准备（LaCie 硬盘）
- 在 `/Volumes/LaCie/UliUli_Redesign/` 拉取 `Next_UliUli` 与 `Next_NewUli`。
- 检测到宿主机（Apple Silicon `arm64`, macOS 14.4.1）宿主机 Node 为 `v26.13.1`，而项目因原生依赖 `sqlite3` 要求 Node 20.x，因此完全采用项目自带的 `Dockerfile`（`node:20-bookworm-slim`）+ `docker-compose.yml` 进行隔离构建测试。
- 检测到 macOS 14 上 Homebrew 对 `go` / `lima` / `docker` 退回源码编译，改为直接安装官方预编译 ARM64 版 `colima v0.10.3`、`lima v2.3.0`、`docker v29.10.1`、`docker-compose v5.8.1`、`docker-buildx v0.39.1`，并以 `--vm-type vz --mount-type virtiofs` 挂载 `/Volumes/LaCie` 启动 Docker 运行时。
- 在容器内验证了 `npm run db:migrate`（全部 5 个 SQLite migration 均在挂载卷上正常通过），并在本地测试库（gitignored）写入 24 首示例曲目 + 3 首隐藏曲目用于交互验收。

### 阶段 B：全新前端架构实现（Commit `0b346c3`）
为了完全隔离样式并确保 `/app`、`/admin`、`/mail`、`/m/*`、`/concept` 零回归，未破坏既有 `Dashboard.tsx` / `SongSystem.tsx` / `UI.tsx` 导出接口，而是新建独立模块目录 `components/morpho/`（配合独立 CSS Module）：

| 文件 | 作用 |
| --- | --- |
| `components/morpho/morpho.module.css` | 全套设计 token、`OVERDRIVE` 配色覆写、4 列网格线、5 条百叶窗菜单、六幕板块与响应式断点 |
| `components/morpho/MorphoPrimitives.tsx` | 建筑网格 `PartsLine`、十字准星 `Cross`、频闪文字 `FlickerText`、定制蓝闪蝶 SVG 徽标 `MorphoEmblem`、轻量 2D 粒子背景 `MorphoAtmosphere`、顶部坐标灯塔 + 右上 `MENU` 5 条百叶窗幕布 + 右下 `SYS` 终端 `StageChrome` |
| `components/morpho/MorphoHero.tsx` | **ACT 01**：全屏视差 `/Background.webp` 主视觉、防遮挡脸部构图、定制徽标、频闪标题 + 书法副标、实时粉丝/直播状态遥测面板、左下贴边钴蓝跑马灯 |
| `components/morpho/MorphoSpecimen.tsx` | **ACT 02 (`PROJECT_DATA`)**：左列 3 组可放大查看的细节卡片（支持点击放大镜弹窗 + `ESC` 关闭）、居中身高标尺立绘舱 + 10 格协议进度条、右列高反差冷白反色制作人员档案 |
| `components/morpho/MorphoLiveDeck.tsx` | **ACT 03 (`LIVE_SIGNAL`)**：斜向错位阶梯排布（高电压直播发射台 + 音频频谱条 → 冷白反色直播时间表与点歌规则 → B 站三合集拉帘列表 → 小游戏 / 发信箱 / 扭蛋机互动入口） |
| `components/morpho/MorphoSongDeck.tsx` | **ACT 04 (`SONG_DATABASE`)**：左侧旋转幻彩光盘预览 + 点歌口令一键复制 + 服务端保底进度条（`/api/getCount` & `/api/increment`）+ `RANDOMIZE` 抽歌触发出金弹窗；右侧极速搜索、自动换行分类标签与编号曲目清单 |
| `components/morpho/MorphoArchive.tsx` | **ACT 05–06 (`VISUAL_ARCHIVE` + `SYSTEM_FEED`)**：前 5 条 B 站最新投稿采用 Framer Motion 滚动驱动 `clip-path` 层叠影院，下方全量 15 条投稿索引墙；衔接本地视频广播监视器（`/video/1.mp4` ↔ `/video/2.mp4` 56s 有声解锁）、20 格快门收尾画幅与页脚 |
| `components/HomeClient.tsx` | 接入上述 6 幕组件，完整保留 SSR 初始注水、15 秒 `/api/config` 热更新、`/api/bilibili` 拉取、10 连戳与科乐美秘籍、`GlobalMailBanner`、`MailSendModal`、`GachaSystem`、`GameModal`、`GoldenLuckModal`、`ToastContainer` |
| `app/layout.tsx` | 将首屏 preload 切换为 `/Background.webp`，并在异步 Google Fonts 中补充 `JetBrains Mono` 与 `Noto Sans SC` 500/900 字重 |
| `components/GameModal.tsx` | 为游戏大厅弹窗补充 `max-w-6xl` 居中约束、`Escape` 快捷键关闭及关闭按钮 `aria-label` |

### 阶段 C：三轮实景浏览器验收与迭代修复
每次改动均在 Docker 生产构建后，于桌面端（`1440×900`）与移动端（`390×844`）进行实景截屏与交互回归：

1. **第一轮实测发现并修复的问题**：
   - **修复 `useScroll` 挂载时序**：将 `MorphoVisualArchive` 中的 `CinemaShowcase` 拆为条件挂载子组件，避免 B 站视频未加载完成时 `useScroll({ target })` 绑定空 ref。
   - **修复左下角悬浮条遮挡**：原先宽条 `INTERACT // 03` 固定在左下角，滚动时会遮挡跑马灯、立绘细节、`RANDOMIZE` 按钮及页脚版权；重构为右下角 58×58px 紧凑方块 `SYS` 按钮（移动端 48×48px），消除所有左侧遮挡。
   - **修复首屏标题孤字与右侧竖排裁切**：收紧 `.heroHeadline` 阶梯字号并启用 `text-wrap: balance`，桌面端单行展示；右侧竖排标签改为锚定 `top: 132px` 避免底部溢出。
   - **修复 `GameModal` 右侧裁切**：将 `modal-container`、`MailSendModal`、`GachaSystem`、`ToastContainer` 移出 `.stage`（脱离 `isolation: isolate` / `overflow-x: clip` 容器）并增加 `max-w-6xl` 约束。
   - **修复移动端排版细节**：调整移动端首屏背景 `object-position: 28% 12%` 使人物面部居中；双 CTA 按钮防换行；细节图标签缩小避免裁切；歌单分类标签改为 `flex-wrap: wrap` 消除横向滚动条。
   - **修复 `MENU` 与蓝色直播块视觉融合**：为 `MENU` 方块增加高对比青色描边与暗色投影隔离。
2. **第二轮按用户反馈精确修正**：
   - **去重 `SYSTEM_VIDEO_FEED` 并移除 emoji**：标题区右侧改为互补通道信息（`CH-01 // STAGE LOOP` / `CH-99 // OVERDRIVE STREAM`），视频名称仅在监视器顶栏渲染一次；新增 `stripLeadingEmoji()` 自动剥离配置中的 `📺` / `🔓` 等 emoji，统一替换为 `lucide-react` 矢量 SVG（`MonitorPlay` / `LockOpen`）。
   - **隐藏全部后台/内部入口**：从百叶窗 `MENU` 底部与页脚彻底移除 `APP HUB`、`MAIL ADMIN`、`MAIL`、`ADMIN` 按钮链接，菜单底部改为公开的 `BILIBILI LIVE ↗` 与 `BILIBILI SPACE ↗`，页脚仅保留版权文案与科乐美秘籍提示。
   - **顺带微调移动端首屏主标题字号**：`clamp(22px, 6vw, 32px)`，修复 390px 宽度下末尾引号单独换行的问题。

---

## 3. 验证结果摘要

| 检查项 | 结果 | 说明 |
| --- | --- | --- |
| Docker 生产构建 (`npm run build -- --webpack`) | ✅ 通过 | 无 TypeScript / ESLint / CSS 报错 |
| 路由隔离检查 (`scripts/verify-build-routes.cjs`) | ✅ 通过 | 确认 `/` 保持 dynamic，且 `/` 与 `/app` 编译产物独立 |
| SQLite 迁移 (`npm run db:migrate`) | ✅ 通过 | 全部 5 份 migration 正常应用 |
| 桌面端（1440×900）全模块与交互 | ✅ 通过 | 0 console 错误；B 站粉丝与 15 条投稿、百叶窗导航、10 连戳 `OVERDRIVE`、点歌复制 & `RANDOMIZE` 保底自增、三大弹窗、`ESC` 关闭均正常 |
| 移动端（390×844）排版与溢出 | ✅ 通过 | 无横向滚动溢出，首屏面部居中且标题单行，细节图标签与多行分类标签均完整 |
| 前台后台入口清理 & Emoji 清理 | ✅ 通过 | 页面仅 1 处 `SYSTEM_VIDEO_FEED`（配 SVG），零 `📺`/`🔓` emoji，菜单与页脚零后台链接 |

---

## 4. 已知小瑕疵与后续可优化方向（待下一轮决定）

1. **直播区滚动时与右上 `MENU` 的空间关系**：当页面滚到 `#live-section` 顶部时，右上角固定 `MENU` 方块仍可能短暂覆盖蓝色直播卡片的右上角（目前已有高反差青边与暗影分隔，若希望完全错开，可考虑给 `.slabLive` 增加右侧留白或调整 `MENU` 尺寸/样式）。
2. **右下角 `SYS` 按钮在长列表上的轻微覆盖**：在 `#song-system` 桌面端滚到顶部时，右下 `SYS` 按钮会盖住第 10 行最右侧的 `COPY` 字样；在移动端 Hero 下沿，`SYS` 会轻触 `LIVE ROOM` 按钮右下角。后续可按需要微调 `SYS` 位置（例如滚过 Hero 后再淡入，或收进顶部状态条右侧）。
3. **弹窗视觉统一**：`MailSendModal`、`GachaSystem`、`GameModal` 目前保留了原有赛博暗黑圆角弹窗样式（稳定零改动），如果后续希望整站从主舞台到弹窗 100% 统一为直角「暗夜蓝闪蝶」语言，可以单独开一轮做弹窗换肤。
4. **本地音频/BGM 或入场 Loading**：目前为了 LCP 速度与清爽体验没有加阻塞式开屏动画；如果希望增强虚拟偶像演唱会仪式感，可考虑增加轻量非阻塞的入场频闪或细节交互音效。
