/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const root = path.resolve(__dirname, '..');

function loadTsModule(relPath) {
  const fullPath = path.join(root, relPath);
  const source = fs.readFileSync(fullPath, 'utf8');
  const transpiled = ts.transpileModule(source, {
    fileName: relPath,
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
    },
    reportDiagnostics: true,
  });
  const errors = (transpiled.diagnostics || []).filter(
    (d) => d.category === ts.DiagnosticCategory.Error,
  );
  assert.equal(errors.length, 0, `${relPath} transpilation failed`);

  const mod = { exports: {} };
  const fn = new vm.Script(
    `(function(exports, require, module) {\n${transpiled.outputText}\n})`,
    { filename: relPath },
  );
  fn.runInThisContext()(mod.exports, require, mod);
  return mod.exports;
}

const {
  DEFAULT_SITE_CONFIG,
  sanitizeEditableSiteConfig,
  withRuntimeSiteConfig,
} = loadTsModule('lib/site-config.ts');

// 1. Live production-like sparse config with accidental empty strings & runtime fields
const sparseProductionConfig = {
  hero: {
    code: 'PROJECT CODE: SIGUAULI',
    title: '“大家好。初次入梦，幸会”',
    followersText: '',
  },
  api: { bilibili: 'https://legacy.example/api' },
  model: {
    credits: [
      {
        label: 'OWNER',
        val: [{ name: '丝瓜ULI', link: '' }],
      },
    ],
  },
  live: {
    title: '直播状态',
    rules: ['优先点歌单内的歌曲', '  ', '舰长 无限点歌'],
    links: [
      {
        title: '丝瓜歌锅里',
        url: 'https://space.bilibili.com/3546779356235807/lists/5897743?type=season',
        icon: 'Music',
        color: 'pink',
      },
      {
        title: '自定义合集',
        url: 'https://example.com/custom',
        icon: 'Video',
        color: 'cyan',
        subtitleTag: '',
        subtitleCn: '',
      },
    ],
  },
  games: {
    migratingTitle: 'DEAD FIELD',
    migratingDesc: 'DEAD FIELD',
  },
  notifications: {
    modelClicked: '',
    alreadyUnlocked: '',
    clickWarning: '',
    systemInitializing: 'DEAD FIELD',
  },
  activeTopics: [{ slug: 'x', title: 'X', description: null, startsAt: null, endsAt: null }],
  mailEnabled: false,
};

const sanitized = sanitizeEditableSiteConfig(sparseProductionConfig);

assert.equal(sanitized.hero.code, 'PROJECT CODE: SIGUAULI');
assert.equal(sanitized.hero.followersText, DEFAULT_SITE_CONFIG.hero.followersText);
assert.equal(sanitized.hero.statusText, DEFAULT_SITE_CONFIG.hero.statusText);
assert.equal(sanitized.hero.statsLoadingText, DEFAULT_SITE_CONFIG.hero.statsLoadingText);
assert.equal(sanitized.live.roomId, DEFAULT_SITE_CONFIG.live.roomId);
assert.equal(sanitized.live.gamePortalText, DEFAULT_SITE_CONFIG.live.gamePortalText);
assert.deepEqual(sanitized.live.rules, ['优先点歌单内的歌曲', '舰长 无限点歌']);
assert.equal(sanitized.model.credits[0].val[0].link, '', 'optional credit link may stay empty');
assert.equal(sanitized.notifications.modelClicked, DEFAULT_SITE_CONFIG.notifications.modelClicked);
assert.equal(sanitized.notifications.clickWarning, DEFAULT_SITE_CONFIG.notifications.clickWarning);
assert.equal(sanitized.song_ui.copyCommandPrefix, '点歌');
assert.equal(sanitized.mail.senderTitle, 'MAIL_BOX');
assert.equal(sanitized.seo.title, DEFAULT_SITE_CONFIG.seo.title);
assert.equal(sanitized.pwa.installTitle, DEFAULT_SITE_CONFIG.pwa.installTitle);
assert.equal(sanitized.offline.retryButton, DEFAULT_SITE_CONFIG.offline.retryButton);
assert.equal(sanitized.errors.retryText, DEFAULT_SITE_CONFIG.errors.retryText);

// New Morpho CMS sections & backward compatibility for legacy DB links
assert.equal(sanitized.entrance.mainWord, DEFAULT_SITE_CONFIG.entrance.mainWord);
assert.deepEqual(sanitized.entrance.statusSteps, DEFAULT_SITE_CONFIG.entrance.statusSteps);
assert.equal(sanitized.navigation.brandTitle, DEFAULT_SITE_CONFIG.navigation.brandTitle);
assert.equal(sanitized.navigation.menuLinks.length, DEFAULT_SITE_CONFIG.navigation.menuLinks.length);
assert.equal(sanitized.hero.ghostWord, DEFAULT_SITE_CONFIG.hero.ghostWord);
assert.equal(sanitized.hero.liveRoomBtnText, DEFAULT_SITE_CONFIG.hero.liveRoomBtnText);
assert.equal(sanitized.model.sectionMeta, DEFAULT_SITE_CONFIG.model.sectionMeta);
assert.deepEqual(sanitized.model.rulerMarks, DEFAULT_SITE_CONFIG.model.rulerMarks);
assert.equal(sanitized.live.titlePrefix, DEFAULT_SITE_CONFIG.live.titlePrefix);
assert.equal(sanitized.live.links[0].subtitleTag, 'VOCAL ARCHIVE');
assert.equal(sanitized.live.links[0].subtitleCn, '直播歌切与翻唱合集');
assert.equal(sanitized.live.links[1].subtitleTag, '');
assert.equal(sanitized.live.links[1].subtitleCn, '');
assert.equal(sanitized.gallery.watchBtnLabel, DEFAULT_SITE_CONFIG.gallery.watchBtnLabel);
assert.equal(sanitized.song_ui.copyTag, DEFAULT_SITE_CONFIG.song_ui.copyTag);
assert.equal(sanitized.videos.channelNormal, DEFAULT_SITE_CONFIG.videos.channelNormal);
assert.equal(sanitized.footer.finaleTitle, DEFAULT_SITE_CONFIG.footer.finaleTitle);
assert.equal(sanitized.footer.finaleSubtitle, '');
assert.equal(sanitized.pet.enabled, true);
assert.equal(sanitized.pet.name, DEFAULT_SITE_CONFIG.pet.name);
assert.equal(sanitized.pet.expressionNames.key5, '麦克风');
assert.equal(sanitized.pet.greetings.length > 0, true);

// Runtime derived & dead fields must be stripped from editable config
assert.equal('activeTopics' in sanitized, false);
assert.equal('mailEnabled' in sanitized, false);
assert.equal('api' in sanitized, false);
assert.equal('migratingTitle' in sanitized.games, false);
assert.equal('migratingDesc' in sanitized.games, false);
assert.equal('systemInitializing' in sanitized.notifications, false);

// 2. Runtime wrapper re-attaches /api/bilibili and live mail state without mutating editable
const runtime = withRuntimeSiteConfig(sanitized, {
  activeTopics: [{ slug: 't1', title: 'T1', description: null, startsAt: null, endsAt: null }],
  mailEnabled: false,
});
assert.equal(runtime.api.bilibili, '/api/bilibili');
assert.equal(runtime.mailEnabled, false);
assert.equal(runtime.activeTopics.length, 1);
assert.equal('activeTopics' in sanitized, false);

// 3. Explicit empty arrays on editable lists are preserved (delete-all works)
const clearedLists = sanitizeEditableSiteConfig({
  model: { details: [], credits: [], rulerMarks: [] },
  live: { rules: [], links: [] },
  seo: { keywords: ['  丝瓜 ', '丝瓜', '', 'UliUli'] },
  entrance: { statusSteps: [] },
  navigation: { menuLinks: [] },
  footer: { finaleSubtitle: '自定义终幕副标题' },
  pet: { enabled: false, idleLines: [], greetings: [] },
});
assert.deepEqual(clearedLists.model.details, []);
assert.deepEqual(clearedLists.model.credits, []);
assert.deepEqual(clearedLists.model.rulerMarks, []);
assert.deepEqual(clearedLists.live.rules, []);
assert.deepEqual(clearedLists.live.links, []);
assert.deepEqual(clearedLists.seo.keywords, ['丝瓜', 'UliUli']);
assert.deepEqual(clearedLists.entrance.statusSteps, DEFAULT_SITE_CONFIG.entrance.statusSteps);
assert.deepEqual(clearedLists.navigation.menuLinks, DEFAULT_SITE_CONFIG.navigation.menuLinks);
assert.equal(clearedLists.footer.finaleSubtitle, '自定义终幕副标题');
assert.equal(clearedLists.pet.enabled, false);
assert.deepEqual(clearedLists.pet.idleLines, []);
assert.deepEqual(clearedLists.pet.greetings, DEFAULT_SITE_CONFIG.pet.greetings);

// 4. Static audit on AdminTabContent.tsx to prevent regressions and ensure full CMS coverage
const adminTabSource = fs.readFileSync(
  path.join(root, 'app/admin/components/AdminTabContent.tsx'),
  'utf8',
);
assert.equal(
  /updateNested\("song_ui",\s*"[^"]+",\s*""/.test(adminTabSource),
  false,
  'song_ui inputs must use updateConfig instead of broken updateNested(..., "")',
);
assert.equal(
  /value=\{config\.[^}]+\|\|\s*"[^"]+"/.test(adminTabSource),
  false,
  'AdminTabContent must not hardcode non-empty fallback strings inside controlled value={... || "..."}',
);

// Verify every leaf key in DEFAULT_SITE_CONFIG is referenced in AdminTabContent.tsx
for (const [section, sectionVal] of Object.entries(DEFAULT_SITE_CONFIG)) {
  if (!sectionVal || typeof sectionVal !== 'object') continue;
  for (const [key, val] of Object.entries(sectionVal)) {
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      for (const subKey of Object.keys(val)) {
        const needle = `config.${section}.${key}.${subKey}`;
        assert.equal(
          adminTabSource.includes(needle),
          true,
          `Missing admin editor binding for ${needle}`,
        );
      }
    } else if (section === 'gacha') {
      assert.equal(
        adminTabSource.includes(`gachaConfig.${key}`),
        true,
        `Missing admin editor binding for gacha.${key}`,
      );
    } else {
      const needle = `config.${section}.${key}`;
      assert.equal(
        adminTabSource.includes(needle),
        true,
        `Missing admin editor binding for ${needle}`,
      );
    }
  }
}

console.log('PASS site-config schema, sanitization, runtime fields, and AdminTabContent guards.');
