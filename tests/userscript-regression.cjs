const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

function loadPlaywright() {
  try {
    return require('playwright');
  } catch {
    const bundled = path.join(
      process.env.USERPROFILE || '',
      '.cache',
      'codex-runtimes',
      'codex-primary-runtime',
      'dependencies',
      'node',
      'node_modules',
      'playwright',
    );
    return require(bundled);
  }
}

function findChrome() {
  const candidates = [
    process.env.PYNSEQ_BROWSER_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    path.join(process.env.LOCALAPPDATA || '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ].filter(Boolean);
  const browserPath = candidates.find((candidate) => fs.existsSync(candidate));
  if (!browserPath) throw new Error('未找到可供回归测试使用的 Chromium 浏览器。');
  return browserPath;
}

const root = path.resolve(__dirname, '..');
const userscriptPath = path.join(root, 'pynseq-for-bilibili.user.js');
const source = fs.readFileSync(userscriptPath, 'utf8');
const publicCopy = [
  source,
  fs.readFileSync(path.join(root, 'README.md'), 'utf8'),
  fs.readFileSync(path.join(root, 'CHANGELOG.zh-CN.md'), 'utf8'),
].join('\n');

assert.match(source, /\/\/ @version\s+1\.0\.0/);
assert.doesNotMatch(source, /\/\/ @noframes\b/);
assert.match(source, /\/\/ @grant\s+GM_addValueChangeListener/);
assert.match(source, /\/\/ @icon\s+https:\/\/raw\.githubusercontent\.com\/DanielZenFlow\/Pynseq-Weibo\//);
assert.match(source, /\/\/ @icon64\s+https:\/\/raw\.githubusercontent\.com\/DanielZenFlow\/Pynseq-Weibo\//);
assert.match(source, /屏其不欲见者，复其应有之序。/);
assert.match(source, /@match\s+https:\/\/www\.bilibili\.com\/video\/\*/);
assert.match(source, /launcherIcon:\s*'sliders'/);
assert.match(source, /gear:/);
assert.doesNotMatch(publicCopy, /使用参考|参考插件|使用当前的|与 Pynseq for|used by Pynseq|复刻/);

const declaredFunctions = [...source.matchAll(/^  function ([A-Za-z0-9_$]+)\(/gm)].map((match) => match[1]);
const duplicateFunctions = [...new Set(declaredFunctions.filter((name, index) => declaredFunctions.indexOf(name) !== index))];
assert.deepEqual(duplicateFunctions, [], `不应存在同名函数声明：${duplicateFunctions.join(', ')}`);

assert.doesNotMatch(source, /hideDanmaku|隐藏画面弹幕|findNativeDanmakuToggle|readNativeDanmakuEnabled|syncNativeDanmakuSetting|requestNativeDanmakuSync/, '脚本不得保留任何画面弹幕设置或原生弹幕联动');
assert.doesNotMatch(source, /view:\s*window/, 'Tampermonkey 沙箱中的代理 window 不能传给 MouseEvent.view');
assert.match(source, /quality-wrap \.list-it/);
assert.match(source, /高帧率/);

const seed = {
  pynseq_bilibili_enabled_v1: false,
  pynseq_bilibili_settings_v1: {
    showSettingsButton: true,
    hideDanmaku: true,
    hideChat: true,
    hideGiftBar: true,
    hideGiftEffects: true,
    centerPlayer: true,
    autoHighestQuality: true,
    videoHideComments: true,
    videoHideDanmakuList: true,
    videoLockDanmakuOff: true,
    launcherIcon: 'sliders',
  },
  pynseq_bilibili_onboarding_done_v1: true,
  pynseq_bilibili_star_disabled_v1: true,
};

const bootstrap = `
(() => {
  const values = new Map(Object.entries(${JSON.stringify(seed)}));
  const listeners = new Map();
  Object.defineProperty(window, '__pynseqTestStore', { value: values });
  window.GM_getValue = (key, fallback) => values.has(key) ? values.get(key) : fallback;
  window.GM_setValue = (key, value) => {
    const previous = values.get(key);
    values.set(key, value);
    for (const callback of listeners.get(key) || []) callback(key, previous, value, false);
  };
  window.GM_addValueChangeListener = (key, callback) => {
    const callbacks = listeners.get(key) || [];
    callbacks.push(callback);
    listeners.set(key, callbacks);
    return callbacks.length;
  };
  window.GM_registerMenuCommand = () => 0;
  window.GM_openInTab = () => null;
  window.GM_addStyle = (css) => {
    const style = document.createElement('style');
    style.textContent = css;
    const mount = () => {
      const parent = document.head || document.documentElement;
      if (!parent) return false;
      parent.appendChild(style);
      return true;
    };
    if (!mount()) document.addEventListener('DOMContentLoaded', mount, { once: true });
    return style;
  };
})();
${source}
//# sourceURL=pynseq-for-bilibili.user.js
`;

const iframeDocument = String.raw`<!doctype html>
<html><head><style>
  * { box-sizing: border-box; }
  body { margin: 0; }
  .player-and-aside-area { position: relative; display: block; width: 1320px; height: 703px; }
  #player-ctnr { position: relative; display: block; width: 1008px; height: 703px; }
  #aside-area-vm { position: absolute; top: 0; right: 0; display: flex; width: 300px; height: 703px; }
  #head-info-vm { display: block; width: 1008px; height: 52px; }
  .fullscreen-container-paddingbox { position: relative; box-sizing: content-box; width: 1008px; height: 84px; padding-top: 567px; }
  #fullscreen-container { position: absolute; inset: 0; display: grid; width: 1008px; height: 100%; grid-template-areas: "player panel" "gift gift"; grid-template-columns: 1008px 0; grid-template-rows: 567px 84px; background: #000; }
  .container-tool-paddingbox { grid-area: panel; height: 567px; }
  .player-section { position: relative; grid-area: player; width: 1008px; height: 567px; }
  #live-player-ctnr, #live-player { position: relative; width: 100%; height: 100%; }
  .web-player-danmaku, .danmaku-item-container { display: block; width: 100%; height: 100%; }
  .bili-danmaku-x-dm-rotate { display: block; width: 200px; height: 30px; }
  #gift-control-vm { display: block; grid-area: gift; width: 1008px; height: 84px; }
  #gift-menu-vm { display: block; width: 100%; height: 100%; }
  #gift-screen-animation-vm, #chat-gift-bubble-vm, #penury-gift-msg { display: block; width: 30px; height: 30px; }
</style></head><body>
  <main class="live-room-app"><div class="app-content"><div class="app-body">
    <div class="player-and-aside-area">
      <section class="left-container" id="player-ctnr">
        <div id="head-info-vm"></div>
        <div class="fullscreen-container-paddingbox">
          <div id="fullscreen-container">
            <div class="container-tool-paddingbox"></div>
            <div class="player-section">
              <div id="live-player-ctnr"><div id="live-player">
                <div class="web-player-danmaku"><div class="danmaku-item-container"><div class="bili-danmaku-x-dm-rotate"></div></div></div>
                <div id="web-player-controller-wrap-el"></div>
                <div id="gift-menu-vm" class="gift-menu-root"></div>
                <div id="web-player__bottom-bar__container"></div>
                <div id="gift-screen-animation-vm"></div>
                <div id="chat-gift-bubble-vm"></div>
                <div id="penury-gift-msg"></div>
              </div></div>
            </div>
            <div id="gift-control-vm" class="gift-control-section gift-control-panel"></div>
          </div>
        </div>
      </section>
      <aside id="aside-area-vm"></aside>
    </div>
  </div></div></main>
  <script>
    (() => {
      const player = document.querySelector('#live-player');
      const controller = document.querySelector('#web-player-controller-wrap-el');
      const mountController = () => {
        if (controller.children.length) return;
        controller.innerHTML = '<div class="right-area"><div class="danmaku"></div><div id="native-danmaku-toggle" class="tip-wrap"><svg><path fill="#FF6699"></path></svg></div><div class="quality-wrap"><div class="selected-qn">自动</div><div class="panel" style="display:none"><div class="list-it">1080P 原画（高帧率）</div><div class="list-it">1080P 蓝光</div><div class="list-it">自动</div></div></div></div>';

        const toggle = controller.querySelector('#native-danmaku-toggle');
        let enabled = true;
        toggle.dataset.clicks = '0';
        const render = () => {
          toggle.dataset.nativeEnabled = String(enabled);
          toggle.innerHTML = enabled
            ? '<svg><path fill="#FF6699"></path></svg>'
            : '<svg><path fill="#FFFFFF"></path></svg>';
        };
        toggle.addEventListener('click', () => {
          enabled = !enabled;
          toggle.dataset.clicks = String(Number(toggle.dataset.clicks) + 1);
          render();
        });
        render();

        const quality = controller.querySelector('.quality-wrap');
        const qualityPanel = quality.querySelector('.panel');
        quality.dataset.selectedQuality = '自动';
        quality.addEventListener('mouseenter', () => { qualityPanel.style.display = 'block'; });
        for (const option of quality.querySelectorAll('.list-it')) {
          option.addEventListener('click', () => {
            const selected = option.textContent.trim();
            quality.dataset.selectedQuality = selected;
            quality.querySelector('.selected-qn').textContent = selected;
            qualityPanel.style.display = 'none';
          });
        }
      };
      player.addEventListener('mousemove', mountController);
    })();
  </script>
</body></html>`;

const videoDocument = String.raw`<!doctype html>
<html><head><style>
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 1200px; }
  #bilibili-player { width: 960px; height: 600px; background: #111; }
  .bpx-player-video-area, .bpx-player-row-dm-wrap { width: 960px; height: 540px; visibility: visible; opacity: 1; }
  .bpx-player-sending-area { display: block; width: 960px; height: 56px; }
  .bpx-player-dm-switch { display: flex; width: 24px; height: 24px; cursor: pointer; opacity: 1; }
  .danmaku-wrap { display: block; width: 410px; height: 320px; }
  #commentapp { display: block; width: 960px; height: 480px; }
</style></head><body>
  <div id="bilibili-player">
    <div class="bpx-player-video-area"><div class="bpx-player-row-dm-wrap"><span class="bili-danmaku-x-dm">弹幕内容</span></div></div>
    <div class="bpx-player-sending-area">
      <div class="bpx-player-dm-switch bui bui-danmaku-switch bui-danmaku-switch-state-1" aria-label="弹幕显示隐藏">
        <input class="bui-danmaku-switch-input" type="checkbox" checked>
      </div>
    </div>
  </div>
  <aside class="danmaku-wrap">弹幕列表</aside>
  <section id="commentapp">评论区</section>
  <script>
    (() => {
      const toggle = document.querySelector('.bpx-player-dm-switch');
      const input = toggle.querySelector('input');
      toggle.dataset.clicks = '0';
      toggle.addEventListener('click', () => {
        if (input.disabled) return;
        input.checked = !input.checked;
        toggle.dataset.clicks = String(Number(toggle.dataset.clicks) + 1);
        toggle.classList.toggle('bui-danmaku-switch-state-1', input.checked);
        toggle.classList.toggle('bui-danmaku-switch-state-3', !input.checked);
      });
    })();
  </script>
</body></html>`;

async function state(frame) {
  return frame.evaluate(() => {
    const pick = (selector) => {
      const element = document.querySelector(selector);
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return {
        display: style.display,
        visibility: style.visibility,
        opacity: style.opacity,
        width: rect.width,
        height: rect.height,
        left: rect.left,
      };
    };
    return {
      danmakuRoot: pick('.web-player-danmaku'),
      danmaku: pick('.danmaku-item-container'),
      aside: pick('#aside-area-vm'),
      gift: pick('#gift-control-vm'),
      giftEffect: pick('#gift-screen-animation-vm'),
      player: pick('#player-ctnr'),
      paddingBox: pick('.fullscreen-container-paddingbox'),
      fullscreenContainer: pick('#fullscreen-container'),
      playerSection: pick('.player-section'),
      area: pick('.player-and-aside-area'),
      featureCss: document.querySelector('#pynseq-bilibili-feature-style')?.textContent || '',
      resizeCount: window.__pynseqResizeCount || 0,
      nativeDanmakuEnabled: document.querySelector('#native-danmaku-toggle')?.dataset.nativeEnabled === 'true',
      nativeDanmakuClicks: Number(document.querySelector('#native-danmaku-toggle')?.dataset.clicks || 0),
      selectedQuality: document.querySelector('.quality-wrap')?.dataset.selectedQuality || '',
    };
  });
}

async function videoState(page) {
  return page.evaluate(() => {
    const comment = document.querySelector('#commentapp');
    const list = document.querySelector('.danmaku-wrap');
    const toggle = document.querySelector('.bpx-player-dm-switch');
    const input = toggle.querySelector('input');
    const layer = document.querySelector('.bpx-player-row-dm-wrap');
    const toggleStyle = getComputedStyle(toggle);
    return {
      commentDisplay: getComputedStyle(comment).display,
      commentHeight: comment.getBoundingClientRect().height,
      listDisplay: getComputedStyle(list).display,
      listHeight: list.getBoundingClientRect().height,
      checked: input.checked,
      disabled: input.disabled,
      locked: toggle.dataset.pynseqVideoDanmakuLocked === '1',
      clicks: Number(toggle.dataset.clicks || 0),
      opacity: toggleStyle.opacity,
      filter: toggleStyle.filter,
      pointerEvents: toggleStyle.pointerEvents,
      layerVisibility: getComputedStyle(layer).visibility,
      layerOpacity: getComputedStyle(layer).opacity,
    };
  });
}

function assertNativeLayout(result) {
  assert.equal(result.danmakuRoot.display, 'block');
  assert.equal(result.danmakuRoot.visibility, 'visible');
  assert.equal(result.danmakuRoot.opacity, '1');
  assert.equal(result.danmaku.display, 'block');
  assert.equal(result.danmaku.visibility, 'visible');
  assert.equal(result.danmaku.opacity, '1');
  assert.equal(result.nativeDanmakuEnabled, true, '插件不得改变播放器原生弹幕状态');
  assert.equal(result.nativeDanmakuClicks, 0, '插件不得点击播放器原生弹幕开关');
  assert.equal(result.aside.display, 'flex');
  assert.equal(result.aside.width, 300);
  assert.equal(result.aside.left, 1020);
  assert.equal(result.gift.display, 'block');
  assert.equal(result.gift.height, 84);
  assert.equal(result.paddingBox.height, 651);
  assert.equal(result.fullscreenContainer.height, 651);
  assert.equal(result.playerSection.height, 567);
  assert.equal(result.giftEffect.display, 'block');
  assert.equal(result.player.width, 1008);
  assert.equal(result.player.left, 0);
  assert.equal(result.area.width, 1320);
}

async function openSettings(page) {
  await page.locator('.wbset-btn').click();
  await page.locator('.wbset-panel').waitFor({ state: 'visible' });
}

(async () => {
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch({ headless: true, executablePath: findChrome() });
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.addInitScript({ content: bootstrap });
    const topDocument = `<iframe id="live-frame" style="width:1400px;height:760px;border:0" srcdoc="${iframeDocument.replaceAll('&', '&amp;').replaceAll('"', '&quot;')}"></iframe>`;
    await page.goto(`data:text/html;charset=utf-8,${encodeURIComponent(topDocument)}`);

    const frame = page.frames().find((candidate) => candidate !== page.mainFrame());
    assert.ok(frame, '直播内嵌页应存在');
    await frame.waitForSelector('#aside-area-vm', { state: 'attached' });
    await frame.waitForFunction(() => document.querySelector('.quality-wrap')?.dataset.selectedQuality === '1080P 原画（高帧率）');
    await page.locator('.wbset-btn').waitFor({ state: 'visible' });

    const initial = await state(frame);
    assert.equal(initial.danmakuRoot.display, 'block', '插件不得隐藏原生弹幕根层');
    assert.equal(initial.danmakuRoot.visibility, 'visible', '插件不得改变原生弹幕可见性');
    assert.equal(initial.danmakuRoot.opacity, '1');
    assert.equal(initial.danmakuRoot.width, 1008);
    assert.equal(initial.danmakuRoot.height, 567);
    assert.equal(initial.danmaku.display, 'block', '插件不得隐藏弹幕项目容器');
    assert.equal(initial.danmaku.visibility, 'visible');
    assert.equal(initial.danmaku.opacity, '1');
    assert.equal(initial.nativeDanmakuEnabled, true, '旧 hideDanmaku 配置也不得改变原生弹幕');
    assert.equal(initial.nativeDanmakuClicks, 0, '插件不得点击播放器原生弹幕开关');
    assert.equal(initial.selectedQuality, '1080P 原画（高帧率）', '自动画质必须选择菜单最高档的高帧率原画');
    assert.equal(initial.aside.display, 'none');
    assert.equal(initial.gift.display, 'none');
    assert.equal(initial.giftEffect.display, 'none');
    assert.equal(initial.paddingBox.height, 567, '隐藏礼物栏后承载礼物行的 84px 内容高度应归零');
    assert.equal(initial.fullscreenContainer.height, 567, '黑色播放器容器不应保留礼物栏高度');
    assert.equal(initial.playerSection.height, 567, '消除黑色占位时不应改变视频高度');
    assert.equal(initial.player.left, 156, '隐藏右侧栏目时播放器应居中');
    assert.match(initial.featureCss, /#aside-area-vm/);
    assert.equal(await page.evaluate(() => window.__pynseqTestStore.get('pynseq_bilibili_enabled_v1')), true, '旧版总开关状态应迁移为启用且不再阻止单项设置');
    assert.equal(await frame.locator('.wbset-btn').count(), 0, '设置入口只应存在于顶层页面');
    assert.equal(await page.locator('.wbset-sliders-icon').count(), 1);

    await openSettings(page);
    assert.equal(await page.locator('#wbset-enabled').count(), 0, '设置中不应保留与单项功能重叠的总开关');
    assert.equal(await page.locator('#wbset-hide-danmaku').count(), 0, '设置中不应出现画面弹幕功能');
    const ui = await page.locator('.wbset-card').evaluate((card) => {
      const rect = card.getBoundingClientRect();
      const header = card.querySelector('.wbset-hdr').getBoundingClientRect();
      const footer = card.querySelector('.wbset-ftr').getBoundingClientRect();
      const nav = card.querySelector('.wbset-nav').getBoundingClientRect();
      const contentStyle = getComputedStyle(card.querySelector('.wbset-content'));
      const titleStyle = getComputedStyle(card.querySelector('.wbset-page-head h3'));
      return {
        width: rect.width,
        height: rect.height,
        headerHeight: header.height,
        footerHeight: footer.height,
        navWidth: nav.width,
        cardRadius: getComputedStyle(card).borderRadius,
        cardBackground: getComputedStyle(card).backgroundColor,
        navBackground: getComputedStyle(card.querySelector('.wbset-nav')).backgroundColor,
        contentPadding: [contentStyle.paddingTop, contentStyle.paddingRight, contentStyle.paddingBottom, contentStyle.paddingLeft],
        titleSize: titleStyle.fontSize,
      };
    });
    assert.deepEqual(ui, {
      width: 942,
      height: 692,
      headerHeight: 56,
      footerHeight: 56,
      navWidth: 178,
      cardRadius: '0px',
      cardBackground: 'rgb(246, 241, 235)',
      navBackground: 'rgb(235, 228, 220)',
      contentPadding: ['24px', '28px', '30px', '28px'],
      titleSize: '22px',
    });

    await page.locator('[data-wbset-page="live"]').click();
    for (const selector of ['#wbset-hide-chat', '#wbset-hide-gift-bar', '#wbset-hide-gift-effects']) {
      await page.locator(selector).uncheck();
    }
    await frame.evaluate(() => {
      window.__pynseqResizeCount = 0;
      window.addEventListener('resize', () => { window.__pynseqResizeCount += 1; });
    });
    await page.locator('#wbset-save').click();
    await frame.waitForFunction(() => getComputedStyle(document.querySelector('#aside-area-vm')).display === 'flex');
    await page.waitForTimeout(1000);
    const restored = await state(frame);
    assertNativeLayout(restored);
    assert.ok(restored.resizeCount >= 4, `恢复期间应触发原生布局重算，实际 ${restored.resizeCount} 次`);
    assert.equal(restored.featureCss.includes('#aside-area-vm'), false);
    assert.equal(restored.featureCss.includes('justify-content: center'), false, '恢复右侧栏目时必须同步撤销播放器居中覆盖');

    await openSettings(page);
    await page.locator('[data-wbset-page="live"]').click();
    for (const selector of ['#wbset-hide-chat', '#wbset-hide-gift-bar', '#wbset-hide-gift-effects']) {
      await page.locator(selector).check();
    }
    await page.locator('#wbset-save').click();
    await frame.waitForFunction(() => getComputedStyle(document.querySelector('#aside-area-vm')).display === 'none');
    const hiddenAgain = await state(frame);
    assert.equal(hiddenAgain.danmaku.display, 'block');
    assert.equal(hiddenAgain.danmaku.opacity, '1');
    assert.equal(hiddenAgain.danmakuRoot.display, 'block');
    assert.equal(hiddenAgain.danmakuRoot.visibility, 'visible');
    assert.equal(hiddenAgain.danmakuRoot.opacity, '1');
    assert.equal(hiddenAgain.nativeDanmakuEnabled, true);
    assert.equal(hiddenAgain.nativeDanmakuClicks, 0);
    assert.equal(hiddenAgain.aside.display, 'none');
    assert.equal(hiddenAgain.gift.display, 'none');
    assert.equal(hiddenAgain.giftEffect.display, 'none');
    assert.equal(hiddenAgain.paddingBox.height, 567, '再次隐藏礼物栏后不应留下 84px 占位');
    assert.equal(hiddenAgain.fullscreenContainer.height, 567, '再次隐藏礼物栏后不应留下黑色播放器区域');
    assert.equal(hiddenAgain.playerSection.height, 567, '再次隐藏礼物栏后视频高度仍应保持不变');
    assert.equal(hiddenAgain.player.left, 156, '再次隐藏右侧栏目后应恢复播放器居中');

    await openSettings(page);
    await page.locator('#wbset-restore-all').click();
    await page.locator('#wbset-save').click();
    await frame.waitForFunction(() => getComputedStyle(document.querySelector('#aside-area-vm')).display === 'flex');
    assertNativeLayout(await state(frame));
    const savedAfterRestore = await page.evaluate(() => ({
      enabled: window.__pynseqTestStore.get('pynseq_bilibili_enabled_v1'),
      settings: window.__pynseqTestStore.get('pynseq_bilibili_settings_v1'),
    }));
    assert.equal(savedAfterRestore.enabled, true);
    assert.equal(Object.hasOwn(savedAfterRestore.settings, 'hideDanmaku'), false, '保存后应清除旧版 hideDanmaku 配置');
    assert.equal(savedAfterRestore.settings.hideChat, false);
    assert.equal(savedAfterRestore.settings.hideGiftBar, false);
    assert.equal(savedAfterRestore.settings.hideGiftEffects, false);
    assert.equal(savedAfterRestore.settings.videoHideComments, false);
    assert.equal(savedAfterRestore.settings.videoHideDanmakuList, false);
    assert.equal(savedAfterRestore.settings.videoLockDanmakuOff, false);

    await openSettings(page);
    await page.locator('input[name="wbset-launcher-icon"][value="gear"]').check();
    await page.locator('#wbset-save').click();
    assert.equal(await page.locator('.wbset-btn .wbset-sliders-icon').count(), 0);
    assert.equal(await page.locator('.wbset-btn svg').count(), 1);
    assert.equal(await page.evaluate(() => window.__pynseqTestStore.get('pynseq_bilibili_settings_v1').launcherIcon), 'gear');

    await openSettings(page);
    assert.equal(await page.locator('input[name="wbset-launcher-icon"][value="gear"]').isChecked(), true);
    await page.locator('#wbset-open-onboarding').click();
    await page.locator('#wbset-onboarding-overlay').waitFor({ state: 'visible' });
    assert.equal(await page.locator('#wbset-onboard-title').textContent(), '屏其不欲见者，复其应有之序。');
    const onboardingSize = await page.locator('.wbset-onboard-card').evaluate((element) => {
      const rect = element.getBoundingClientRect();
      return { width: rect.width, height: rect.height, radius: getComputedStyle(element).borderRadius };
    });
    assert.deepEqual(onboardingSize, { width: 702, height: 522, radius: '0px' });
    await page.locator('.wbset-onboard-next').click();
    assert.equal(await page.locator('[data-wbset-setting="enabled"]').count(), 0, '首次向导不应重新引入总开关');
    assert.equal(await page.locator('[data-wbset-setting="showSettingsButton"]').count(), 1, '向导快捷入口步骤只控制设置按钮');
    await page.locator('.wbset-onboard-next').click();
    assert.equal(await page.locator('[data-wbset-setting="hideDanmaku"]').count(), 0, '首次向导不应出现画面弹幕功能');

    const videoPage = await context.newPage();
    await videoPage.addInitScript({ content: bootstrap });
    await videoPage.route('https://www.bilibili.com/video/BV1PYNSEQTEST/', (route) => route.fulfill({
      status: 200,
      contentType: 'text/html; charset=utf-8',
      body: videoDocument,
    }));
    await videoPage.goto('https://www.bilibili.com/video/BV1PYNSEQTEST/');
    await videoPage.waitForFunction(() => {
      const toggle = document.querySelector('.bpx-player-dm-switch');
      const input = toggle?.querySelector('input');
      return getComputedStyle(document.querySelector('#commentapp')).display === 'none'
        && getComputedStyle(document.querySelector('.danmaku-wrap')).display === 'none'
        && input?.checked === false
        && input.disabled
        && toggle.dataset.pynseqVideoDanmakuLocked === '1';
    });

    const videoInitial = await videoState(videoPage);
    assert.equal(videoInitial.commentDisplay, 'none', '普通视频评论区应默认完全隐藏');
    assert.equal(videoInitial.commentHeight, 0);
    assert.equal(videoInitial.listDisplay, 'none', '普通视频右侧弹幕列表应默认完全隐藏');
    assert.equal(videoInitial.listHeight, 0);
    assert.equal(videoInitial.checked, false, '普通视频弹幕应默认关闭');
    assert.equal(videoInitial.disabled, true, '普通视频弹幕开关应锁定');
    assert.equal(videoInitial.locked, true);
    assert.equal(videoInitial.clicks, 0, '关闭弹幕不得依赖播放器忽略的脚本点击');
    assert.equal(videoInitial.opacity, '0.42', '锁定后的弹幕开关应置灰');
    assert.match(videoInitial.filter, /grayscale\(1\)/);
    assert.equal(videoInitial.pointerEvents, 'none');
    assert.equal(videoInitial.layerVisibility, 'hidden', '锁定期间应强制隐藏正在显示的弹幕渲染层');
    assert.equal(videoInitial.layerOpacity, '0');

    await openSettings(videoPage);
    assert.deepEqual(await videoPage.locator('[data-wbset-page]').allTextContents(), ['常规', '直播', '视频', '关于']);
    await videoPage.locator('[data-wbset-page="video"]').click();
    for (const selector of ['#wbset-video-hide-comments', '#wbset-video-hide-danmaku-list', '#wbset-video-lock-danmaku-off']) {
      assert.equal(await videoPage.locator(selector).isChecked(), true);
      await videoPage.locator(selector).uncheck();
    }
    await videoPage.locator('#wbset-save').click();
    await videoPage.waitForFunction(() => {
      const toggle = document.querySelector('.bpx-player-dm-switch');
      const input = toggle?.querySelector('input');
      return getComputedStyle(document.querySelector('#commentapp')).display === 'block'
        && getComputedStyle(document.querySelector('.danmaku-wrap')).display === 'block'
        && input?.checked
        && !input.disabled
        && !toggle.dataset.pynseqVideoDanmakuLocked;
    });
    const videoRestored = await videoState(videoPage);
    assert.equal(videoRestored.commentHeight, 480, '取消选项后应恢复评论区原始高度');
    assert.equal(videoRestored.listHeight, 320, '取消选项后应恢复弹幕列表原始高度');
    assert.equal(videoRestored.checked, true, '取消锁定后应恢复进入页面前的弹幕开启状态');
    assert.equal(videoRestored.disabled, false, '取消锁定后原生弹幕开关应可操作');
    assert.equal(videoRestored.pointerEvents, 'auto');
    assert.equal(videoRestored.layerVisibility, 'visible', '取消锁定后应恢复弹幕渲染层');
    assert.equal(videoRestored.layerOpacity, '1');

    await openSettings(videoPage);
    await videoPage.locator('[data-wbset-page="video"]').click();
    for (const selector of ['#wbset-video-hide-comments', '#wbset-video-hide-danmaku-list', '#wbset-video-lock-danmaku-off']) {
      await videoPage.locator(selector).check();
    }
    await videoPage.locator('#wbset-save').click();
    await videoPage.waitForFunction(() => document.querySelector('.bpx-player-dm-switch input')?.disabled);
    const videoHiddenAgain = await videoState(videoPage);
    assert.equal(videoHiddenAgain.commentDisplay, 'none');
    assert.equal(videoHiddenAgain.listDisplay, 'none');
    assert.equal(videoHiddenAgain.checked, false);
    assert.equal(videoHiddenAgain.disabled, true);
    assert.equal(videoHiddenAgain.layerVisibility, 'hidden');
    assert.equal(videoHiddenAgain.layerOpacity, '0');

    await videoPage.evaluate(() => {
      document.querySelector('.bpx-player-dm-switch input').checked = true;
    });
    await videoPage.waitForFunction(() => {
      const input = document.querySelector('.bpx-player-dm-switch input');
      return input?.checked === false && input.disabled;
    });

    await openSettings(videoPage);
    await videoPage.locator('#wbset-restore-all').click();
    await videoPage.locator('#wbset-save').click();
    await videoPage.waitForFunction(() => {
      const input = document.querySelector('.bpx-player-dm-switch input');
      return getComputedStyle(document.querySelector('#commentapp')).display === 'block'
        && getComputedStyle(document.querySelector('.danmaku-wrap')).display === 'block'
        && input?.checked
        && !input.disabled;
    });

    console.log('PASS: live/video settings split, hidden video comments and danmaku list, re-locking and heartbeat enforcement for the gray video danmaku-off switch, full video restoration, untouched live danmaku, highest high-frame quality selection, gift-row reclamation, cross-frame settings, non-overlapping restoration, pixel UI, and icon metadata');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error.stack || error);
  process.exitCode = 1;
});
