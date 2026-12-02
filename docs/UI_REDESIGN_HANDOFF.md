# PROJECT BLUE MORPHO · 新版首页 UI 交接手册

> 更新时间：2026-12-02
>
> 适用仓库：`Morphling0717/Next_UliUli`
>
> 工作分支：`feat/cyber-idol-ui-redesign`（**禁止在未经确认前直接合并进 `main` 或部署到线上**）
>
> 本文不包含任何密码、私钥或生产环境敏感配置。

---

## 0. 换机接手第一步

在另一台电脑拉取本分支并确认现场：

```bash
git fetch origin
git checkout feat/cyber-idol-ui-redesign
git pull origin feat/cyber-idol-ui-redesign
git status --short --branch
git log -5 --oneline --decorate
```

接手前先确认几条红线：
1. **不要动 `main` 分支，也不要直接部署生产**：本分支目前是纯前端重构与验证分支，所有迭代先在 `feat/cyber-idol-ui-redesign` 上完成。
2. **不要破坏共享旧组件导出**：`/app` 路由（`components/app-feature-hub.tsx`）依然引用 `components/SongSystem.tsx`、`components/UI.tsx`（`GoldenLuckModal`、`ToastContainer`）、`components/mail/MailSendModal.tsx`、`components/Gacha.tsx`。修改首页时请只改 `components/morpho/*` 和 `components/HomeClient.tsx`，避免影响 `/app`、`/admin`、`/mail`。
3. **禁止在前台界面暴露管理入口**：不要在导航菜单或页脚添加 `/admin`、`/mail`、`/app` 等内部后台按钮或链接。
4. **禁止在首页 UI 引入 emoji 图标**：所有图标统一使用 `lucide-react` 或手写 SVG；来自数据库的历史配置文本若带 emoji，由展示层剥离后再搭配 SVG 渲染（参考 `MorphoArchive.tsx` 中的 `stripLeadingEmoji`）。
5. **保持与 `/admin` 后台和 SSR SEO 的 100% 兼容**：不要把可编辑文案写死覆盖掉 `siteConfig`；确保 `app/page.tsx` 保持 `dynamic = 'force-dynamic'` 并通过 `scripts/verify-build-routes.cjs`。

---

## 1. 本地启动与测试指南（两种方式）

### 方式一：Docker Compose（推荐，和生产环境完全一致）

项目因原生依赖 `sqlite3` 锁定 **Node 20.x**，若宿主机 Node 版本不是 20（如 Node 22/26），优先直接用 Docker：

```bash
cp .env.example .env
# 编辑 .env，至少填写本地测试用的 ADMIN_PASSWORD、DEV_UNLOCK_PASSWORD、WINDCHIME_HASH_SALT
mkdir -p data

docker compose up -d --build
docker compose exec website npm run db:migrate
```

- 启动后访问：http://localhost:3000
- 健康检查：http://localhost:3000/api/health
- 查看日志：`docker compose logs -f website`
- 停止并清理容器：`docker compose down`

> **提示（macOS + Colima 用户）**：如果使用 Colima 且项目在外置硬盘上，启动 Colima 时需显式挂载该路径，例如：
> `colima start --vm-type vz --mount-type virtiofs --cpu 4 --memory 4 --disk 30 --mount /Volumes/LaCie:w --mount "$HOME:w"`

### 方式二：宿主机 Node 20 直接热更新开发（调 CSS 最快）

如果家里电脑装有 Node 20（例如 `nvm use 20`），直接本地开发可以秒级 HMR：

```bash
nvm use 20
npm ci
cp .env.example .env.local
# 编辑 .env.local 填入本地测试变量
npm run db:migrate
npm run dev
```

### 可选：向空测试库填充几首歌以测试点歌机

全新 SQLite 数据库的 `songs` / `hidden_songs` 表默认为空（会显示 `/// DATA NOT FOUND ///` 且禁用 `RANDOMIZE`）。测试点歌机时可通过以下任一方式造数：
- 登录本地 `/admin` 后台手动添加几首歌曲（使用本地 `.env` 里设置的 `ADMIN_PASSWORD`）；
- 或直接用 `sqlite3` 向 `data/codes.db` 的 `songs(category, name, artist)` 与 `hidden_songs(name)` 插入几条测试记录（注意：`data/` 已在 `.gitignore` 中，不要提交测试库）。

---

## 2. 新 UI 架构速查地图

所有新首页视觉代码均集中在 `components/morpho/`，使用独立 CSS Module（`morpho.module.css`），与 Tailwind v4 及其他页面零冲突：

```text
app/
├── page.tsx                         # Server Component：从 SQLite 读 SSR 初始数据 + MusicPlaylist JSON-LD
└── layout.tsx                       # 全局元数据、preload(/Background.webp)、异步字体（Orbitron / Syncopate / JetBrains Mono / Noto Sans SC / Ma Shan Zheng）

components/
├── HomeClient.tsx                   # 首页状态中枢（SSR 初始值 + 15s /api/config 轮询 + /api/bilibili + 10连戳/科乐美解锁 + 弹窗挂载）
├── GameModal.tsx                    # 游戏大厅弹窗（已补 max-w-6xl 居中、ESC 关闭、无障碍标签）
└── morpho/
    ├── morpho.module.css            # 全部视觉 Token、OVERDRIVE 主题覆写、网格线、动效与响应式断点
    ├── MorphoPrimitives.tsx         # PartsLine / Cross / FlickerText / FlickerReveal / MorphoEmblem / MorphoAtmosphere / StageChrome(顶部灯塔 + MENU百叶窗 + 右下SYS终端)
    ├── MorphoHero.tsx               # ACT 01：全屏主视觉舞台 + 遥测卡 + 左下跑马灯
    ├── MorphoSpecimen.tsx           # ACT 02：PROJECT_DATA（细节放大镜 + 立绘标尺舱 + 10格进度条 + 冷白制作人员档案）
    ├── MorphoLiveDeck.tsx           # ACT 03：LIVE_SIGNAL（错位阶梯直播台 + 冷白排班表 + B站三合集 + 站内系统入口）
    ├── MorphoSongDeck.tsx           # ACT 04：SONG_DATABASE（旋转光盘预览 + 保底进度条 + 随机抽歌 + 曲目清单）
    └── MorphoArchive.tsx            # ACT 05-06：VISUAL_ARCHIVE（滚动层叠影院 + 15条投稿墙）+ SYSTEM_FEED（本地视频监视器 + 20格快门收尾 + 页脚）
```

### 核心视觉 Token（定义在 `components/morpho/morpho.module.css` 的 `.stage`）

| CSS 变量 | 常态值（Blue Morpho） | OVERDRIVE 解锁态（`data-overdrive="true"`） | 用途 |
| --- | --- | --- | --- |
| `--void` | `#04060c` | `#04060c` | 主暗夜舞台背景 |
| `--void-2` / `--void-3` | `#080d1a` / `#0e1629` | 同左 | 次级板块与深蓝底舱 |
| `--signal` | `#2de2e6` | `#e879f9` | 主视觉荧光青 / 解锁后幻彩品红 |
| `--cobalt` | `#0c52ff` | `#6d28d9` | 强冲击色块（MENU、跑马灯、直播发射台） |
| `--ice` | `#e8f4fa` | `#e8f4fa` | 高反差冷白反色块（制作人员档案、直播排班表） |
| `--prism` | 青→钴蓝→紫渐变 | 粉紫→青→深紫渐变 | 虹彩蝶翼顶边条与保底能量条 |

---

## 3. 后台 CMS 配置映射表（确保修改不丢配置）

首页全部模块仍读取 `siteConfig`（来自 SSR + 每 15 秒 `/api/config` 轮询），对应关系如下：

- **Hero (`siteConfig.hero`)**：`code`、`title`、`subtitle`、`projectName`、`statusText`、`followersText`、`startBtn`、`scrollText`、`statsLoadingText` / `statsErrorText` / `statsOfflineText`。
- **Model (`siteConfig.model`)**：`titlePrefix`、`titleSuffix`、`syncRate`、`details[]`（`id`, `img`）、`credits[]`（`label`, `val[]`）。
- **Live (`siteConfig.live`)**：`title`、`roomId`、`roomPrefix`、`liveNowText`、`offlineText`、`scheduleTitle`、`schedule.{morning,evening,off}`、`rulesTitle`、`rules[]`、`links[]`、`gamePortalText`。
- **Song (`siteConfig.song_ui` + `siteConfig.gacha`)**：`titlePrefix`、`titleSuffix`、`serverText`、`serverOnline`、`serverOffline`、`pityText`、`searchPlaceholder`、`randomizeBtn`、`syncingBtn`、`copiedPrefix`、`copyCommandPrefix`、`emptyText`、`secretTag`、`copiedTag`、`categories[]`、`gacha.pityThreshold`。
- **Gallery (`siteConfig.gallery`)**：`titlePrefix`、`titleSuffix`、`scrollText`、`datePrefix`。
- **Local Video (`siteConfig.videos`)**：`unlockedTitle`、`hiddenTitle`（渲染前经 `stripLeadingEmoji` 去 emoji 后配 SVG 显示）。
- **Mail & Banner (`siteConfig.mail` / `siteConfig.mailEnabled` / `siteConfig.activeTopics`)**：透传给 `GlobalMailBanner`、`StageChrome`、`MorphoLiveDeck`、`MailSendModal`。
- **Notifications & Footer**：`siteConfig.notifications.*`（点击立绘提示、出金弹窗）、`siteConfig.footer.text`。

---

## 4. 关键交互与彩蛋验证清单

每次大改 UI 后，建议至少验证以下 8 项：

1. **构建与路由检查**：
   ```bash
   npm run lint
   npx tsc --noEmit
   npm run build -- --webpack
   node scripts/verify-build-routes.cjs
   ```
2. **首屏构图（桌面 1440px + 手机 390px）**：标题单行不产生孤字或孤引号，人物脸部不被遮挡，无横向滚动条。
3. **百叶窗 `MENU`**：点击右上 `MENU` 展开 5 条双层幕布，确认底部只有 `BILIBILI LIVE` / `BILIBILI SPACE`，无任何后台链接；点击锚点能平滑滚动并自动收起。
4. **细节放大镜**：点击 `MIC_DETAIL` / `THIGH_DETAIL` / `CHEST_DETAIL` 可打开高清预览并按 `ESC` 关闭。
5. **10 连戳 & 科乐美秘籍 (`↑↑↓↓←→←→BA`)**：触发后立绘切换为 `Model2.webp`，`data-overdrive="true"` 生效，`SONG_DATABASE` 出现 `CLASSIFIED` 分类，`#video-feed` 切换至 `/video/2.mp4`（56s 有声播放）。
6. **点歌台**：切换分类、搜索过滤、点击单曲弹出 `COPIED` 提示、点击 `RANDOMIZE` 后 `PITY` 实时 +1。
7. **B 站投稿影院**：`/api/bilibili` 返回后，前 5 条随滚动层叠切换，下方完整展示最多 15 条投稿。
8. **三大弹窗**：小游戏大厅（`ESC` 可关）、匿名发信箱（`ESC` 可关）、表情包扭蛋机均可正常打开关闭且控制台 0 报错。

---

## 5. 建议的下一阶段继续工作项

1. **微调固定角标交互**：评估右下 `SYS` 按钮与右上 `MENU` 在特定板块（如 `#live-section`、`#song-system`、移动端 Hero）的避让策略，进一步消除任何悬浮重叠。
2. **弹窗与二级视觉统一**（可选）：把 `GameModal`、`MailSendModal`、`GachaSystem` 的外框样式也升级为与 `morpho.module.css` 一致的直角高对比未来舞台风格。
3. **真实线上数据联调**：用真实歌单（上百首曲目）和真实直播开播状态（`is_live: true`）检查长列表性能与开播态频谱动效。
4. **最终合入前准备**：全部视觉拍板后，在分支跑完 `npm run lint` + `npx tsc --noEmit` + `npm run build` + `verify-build-routes.cjs`，再通过 PR 合并至 `main` 并按 `README.md` 流程先备份线上 `codes.db` 再部署。
