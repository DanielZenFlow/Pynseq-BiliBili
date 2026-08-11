// ==UserScript==
// @name         Pynseq for BiliBili｜屏序·哔哩哔哩
// @name:zh-CN   Pynseq for BiliBili｜屏序·哔哩哔哩
// @name:en      Pynseq for BiliBili｜屏序·哔哩哔哩
// @namespace    https://github.com/DanielZenFlow
// @version      1.0.0
// @description  分别净化哔哩哔哩直播与普通视频页面：隐藏直播聊天和礼物区域，隐藏视频评论与弹幕列表，并可锁定视频弹幕为关闭；所有功能均可在设置中恢复。
// @description:zh-CN  分别净化哔哩哔哩直播与普通视频页面：隐藏直播聊天和礼物区域，隐藏视频评论与弹幕列表，并可锁定视频弹幕为关闭；所有功能均可在设置中恢复。
// @description:en  Clean up BiliBili live rooms and standard video pages with reversible live UI controls, hidden video comments and danmaku lists, and a lockable off-state video danmaku switch.
// @author       DanielZenFlow
// @homepage     https://github.com/DanielZenFlow/Pynseq-BiliBili
// @supportURL   https://github.com/DanielZenFlow/Pynseq-BiliBili/issues
// @license      MIT
// @icon         https://raw.githubusercontent.com/DanielZenFlow/Pynseq-Weibo/c5e75843ef29f16fdbd1a1a22f11dc9206be184f/pynseq-for-weibo-icon.png
// @icon64       https://raw.githubusercontent.com/DanielZenFlow/Pynseq-Weibo/c5e75843ef29f16fdbd1a1a22f11dc9206be184f/pynseq-for-weibo-icon.png
// @match        https://live.bilibili.com/*
// @match        https://www.bilibili.com/video/*
// @run-at       document-start
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addValueChangeListener
// @grant        GM_registerMenuCommand
// @grant        GM_addStyle
// @grant        GM_openInTab
// ==/UserScript==

(() => {
  'use strict';

  const SCRIPT_NAME = 'Pynseq for BiliBili｜屏序·哔哩哔哩';
  const SCRIPT_VERSION = '1.0.0';
  const GITHUB_URL = 'https://github.com/DanielZenFlow/Pynseq-BiliBili';
  const BUY_ME_A_COFFEE_URL = 'https://buymeacoffee.com/danielzenflow';

  const ENABLED_KEY = 'pynseq_bilibili_enabled_v1';
  const SETTINGS_KEY = 'pynseq_bilibili_settings_v1';
  const ONBOARDING_DONE_KEY = 'pynseq_bilibili_onboarding_done_v1';
  const STAR_REMINDER_DISABLED_KEY = 'pynseq_bilibili_star_disabled_v1';
  const STAR_REMINDER_LAST_KEY = 'pynseq_bilibili_star_last_v1';
  const STAR_REMINDER_STAGE_KEY = 'pynseq_bilibili_star_stage_v1';
  const SETTINGS_BUTTON_ID = 'dy-local-blocker-settings-button';
  const FEATURE_STYLE_ID = 'pynseq-bilibili-feature-style';
  const RUNTIME_MESSAGE_TYPE = 'pynseq-bilibili:runtime-config-v1';
  const IS_TOP_FRAME = window.top === window.self;
  const IS_VIDEO_PAGE = location.hostname === 'www.bilibili.com' && location.pathname.startsWith('/video/');
  const IS_LIVE_PAGE = !IS_VIDEO_PAGE;

  const DEFAULT_SETTINGS = Object.freeze({
    showSettingsButton: true,
    hideChat: true,
    hideGiftBar: true,
    hideGiftEffects: true,
    centerPlayer: true,
    autoHighestQuality: true,
    videoHideComments: true,
    videoHideDanmakuList: true,
    videoLockDanmakuOff: true,
    launcherIcon: 'sliders',
  });

  const SETTINGS_ICON_URL = `data:image/svg+xml,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
      <g fill="none" stroke="#6b5d52" stroke-width="3.2" stroke-linecap="round">
        <path d="M8 14h32M8 24h32M8 34h32"/>
        <circle cx="17" cy="14" r="4.5" fill="#f7f3ee"/>
        <circle cx="31" cy="24" r="4.5" fill="#f7f3ee"/>
        <circle cx="20" cy="34" r="4.5" fill="#f7f3ee"/>
      </g>
    </svg>
  `)}`;

  const LAUNCHER_ICONS = Object.freeze({
    sliders: `
      <svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round">
        <path d="M8 14h32M8 24h32M8 34h32"/>
        <circle cx="17" cy="14" r="4.5" fill="#fff"/>
        <circle cx="31" cy="24" r="4.5" fill="#fff"/>
        <circle cx="20" cy="34" r="4.5" fill="#fff"/>
      </svg>
    `,
    gear: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.09a2 2 0 0 1 1 1.74v.5a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2Z"/>
        <circle cx="12" cy="12" r="3"/>
      </svg>
    `,
  });

  const QUALITY_RULES = Object.freeze([
    { regex: /(?:8K|4320).*(?:高帧率|高帧|120帧|60帧)|(?:高帧率|高帧|120帧|60帧).*(?:8K|4320)/i, score: 180 },
    { regex: /(?:4K|2160).*(?:高帧率|高帧|120帧|60帧)|(?:高帧率|高帧|120帧|60帧).*(?:4K|2160)/i, score: 170 },
    { regex: /原画.*(?:高帧率|高帧|120帧|60帧)|(?:高帧率|高帧|120帧|60帧).*原画/i, score: 160 },
    { regex: /8K|4320/i, score: 150 },
    { regex: /4K|2160/i, score: 140 },
    { regex: /原画/i, score: 130 },
    { regex: /2K|1440/i, score: 120 },
    { regex: /高帧率|高帧|1080.*60|120帧|60帧/i, score: 110 },
    { regex: /蓝光/i, score: 85 },
    { regex: /1080/i, score: 80 },
    { regex: /超清/i, score: 70 },
    { regex: /720/i, score: 60 },
    { regex: /高清/i, score: 50 },
    { regex: /480/i, score: 40 },
    { regex: /流畅/i, score: 20 },
    { regex: /360/i, score: 10 },
  ]);

  const FIBONACCI_STAR_DAYS = Object.freeze([1, 2, 3, 5, 8, 13, 21]);

  // Keep the former master-switch key only for one-way data migration.
  // Individual options are the sole source of runtime behavior.
  if (IS_TOP_FRAME && GM_getValue(ENABLED_KEY, true) !== true) GM_setValue(ENABLED_KEY, true);
  let settings = loadSettings();
  let panel = null;
  let featureStyle = null;
  let starReminderScheduled = false;
  let currentRoom = location.pathname;
  let qualitySelected = false;
  let qualityAttempts = 0;
  let qualityRunToken = 0;
  let playerSeen = false;
  let runtimeSyncTimer = 0;
  let videoDanmakuObserver = null;
  let videoDanmakuSyncTimer = 0;
  let videoDanmakuHeartbeat = 0;
  const layoutRefreshTimers = new Set();

  if (IS_TOP_FRAME) GM_addStyle(String.raw`
    #${SETTINGS_BUTTON_ID} {
      appearance: none !important;
      position: fixed !important;
      z-index: 2147483644 !important;
      right: 24px !important;
      bottom: 24px !important;
      width: 46px !important;
      height: 46px !important;
      display: grid !important;
      place-items: center !important;
      padding: 0 !important;
      border: 1px solid rgba(0,0,0,.1) !important;
      border-radius: 50% !important;
      background: rgba(255,255,255,.94) !important;
      box-shadow: 0 8px 26px rgba(0,0,0,.18) !important;
      backdrop-filter: blur(10px) !important;
      cursor: pointer !important;
      transition: transform .18s ease, box-shadow .18s ease, background .18s ease !important;
    }
    #${SETTINGS_BUTTON_ID}:hover {
      background: #fff !important;
      transform: translateY(-2px) !important;
      box-shadow: 0 12px 32px rgba(0,0,0,.22) !important;
    }
    #${SETTINGS_BUTTON_ID}:active { transform: translateY(0) scale(.96) !important; }
    html:has(#dy-onboarding-overlay) #${SETTINGS_BUTTON_ID},
    html:has(#dy-local-blocker-overlay) #${SETTINGS_BUTTON_ID} { display: none !important; }
    #${SETTINGS_BUTTON_ID} img {
      width: 22px !important;
      height: 22px !important;
      display: block !important;
      transition: transform .22s ease !important;
    }
    #${SETTINGS_BUTTON_ID}:hover img { transform: rotate(24deg) !important; }
    #dy-local-blocker-toast {
      position: fixed !important;
      z-index: 2147483647 !important;
      left: 50% !important;
      top: 50% !important;
      transform: translate(-50%, -50%) !important;
      box-sizing: border-box !important;
      width: min(240px, calc(100vw - 32px)) !important;
      padding: 12px 14px !important;
      border: 1px solid #cfc5bb !important;
      border-radius: 0 !important;
      background: #f7f3ee !important;
      box-shadow: 0 10px 34px rgba(45,35,28,.24) !important;
      color: #27231f !important;
      font: 14px/1.45 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
      text-align: center !important;
      pointer-events: none !important;
      opacity: 0 !important;
      transition: opacity .16s ease !important;
    }
    #dy-local-blocker-toast.dy-show { opacity: 1 !important; }
    #dy-local-blocker-overlay {
      position: fixed !important;
      z-index: 2147483646 !important;
      inset: 0 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      padding: 24px !important;
      background: rgba(27,23,20,.52) !important;
      backdrop-filter: blur(4px) !important;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
      color: #27231f !important;
    }
    #dy-local-blocker-panel {
      width: min(940px, 95vw) !important;
      height: min(690px, 88vh) !important;
      display: grid !important;
      grid-template-rows: 56px minmax(0, 1fr) 56px !important;
      overflow: hidden !important;
      border: 1px solid #c9beb2 !important;
      border-radius: 0 !important;
      outline: 1px solid rgba(255,255,255,.32) !important;
      outline-offset: -2px !important;
      background: #f6f1eb !important;
      box-shadow: 0 30px 90px rgba(35,28,23,.38) !important;
      color: #27231f !important;
    }
    #dy-local-blocker-panel * { box-sizing: border-box !important; }
    .dy-lb-header {
      display: flex !important;
      align-items: center !important;
      padding: 0 24px !important;
      border-bottom: 1px solid #d5cbc1 !important;
      background: #faf6f1 !important;
    }
    .dy-lb-title { font-size: 15px !important; font-weight: 720 !important; letter-spacing: -.01em !important; }
    .dy-lb-subtitle {
      margin-top: 1px !important;
      color: #8b8178 !important;
      font-size: 9px !important;
      line-height: 1.15 !important;
      letter-spacing: .04em !important;
    }
    .dy-set-shell {
      min-height: 0 !important;
      display: grid !important;
      grid-template-columns: 178px minmax(0, 1fr) !important;
    }
    .dy-set-nav {
      padding: 18px 10px !important;
      overflow: auto !important;
      border-right: 1px solid #d5cbc1 !important;
      background: #ebe4dc !important;
      display: flex !important;
      flex-direction: column !important;
    }
    .dy-set-nav-pages { flex: 0 0 auto !important; }
    .dy-set-nav button {
      width: 100% !important;
      min-height: 34px !important;
      margin: 1px 0 !important;
      padding: 8px 11px !important;
      border: 1px solid transparent !important;
      border-radius: 0 !important;
      background: transparent !important;
      color: #6d655e !important;
      cursor: pointer !important;
      font-family: inherit !important;
      font-size: 11.5px !important;
      font-weight: 700 !important;
      line-height: 1.3 !important;
      text-align: left !important;
    }
    .dy-set-nav button:hover { background: rgba(217,119,87,.075) !important; color: #27231f !important; }
    .dy-set-nav button.is-active {
      border-color: #d7cabd !important;
      background: #fbf8f4 !important;
      box-shadow: inset 3px 0 #c96849 !important;
      color: #27231f !important;
    }
    .dy-set-author {
      min-height: 36px !important;
      margin: 0 !important;
      padding: 8px 0 !important;
      display: flex !important;
      align-items: center !important;
      gap: 8px !important;
      color: #655d56 !important;
      font-size: 12px !important;
      font-weight: 650 !important;
      text-decoration: none !important;
    }
    .dy-set-author:hover { color: #a84e34 !important; }
    .dy-set-author svg {
      flex: 0 0 auto !important;
      width: 17px !important;
      height: 17px !important;
      fill: currentColor !important;
    }
    .dy-set-content {
      min-width: 0 !important;
      overflow: auto !important;
      padding: 24px 28px 30px !important;
      background: #f6f1eb !important;
      scrollbar-color: #c8b9aa transparent !important;
    }
    .dy-set-page { display: none !important; }
    .dy-set-page.is-active { display: block !important; }
    .dy-set-page-head { margin-bottom: 18px !important; }
    .dy-set-page-head h2,
    .dy-about-hero h3 {
      font: 600 22px/1.22 Georgia, "Songti SC", "STSong", serif !important;
      letter-spacing: -.015em !important;
    }
    .dy-set-page-head h2 { margin: 0 0 5px !important; }
    .dy-set-page-head p { margin: 0 !important; color: #7c7269 !important; font-size: 12px !important; }
    .dy-set-section {
      margin-bottom: 14px !important;
      overflow: hidden !important;
      border: 1px solid #ddd3c9 !important;
      border-radius: 0 !important;
      background: #fffaf5 !important;
      box-shadow: 0 1px 0 rgba(64,49,38,.025) !important;
    }
    .dy-set-section-title {
      padding: 10px 14px 9px !important;
      border-bottom: 1px solid #e2d9d0 !important;
      background: #f8f2eb !important;
      color: #4a423b !important;
      font-size: 12px !important;
      font-weight: 700 !important;
      letter-spacing: .01em !important;
    }
    .dy-set-setting {
      position: relative !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 20px !important;
      padding: 12px 14px !important;
      border-bottom: 1px solid #e8dfd6 !important;
      cursor: pointer !important;
    }
    .dy-set-setting:last-child { border-bottom: 0 !important; }
    .dy-set-setting:hover { background: rgba(217,119,87,.055) !important; }
    .dy-set-setting-copy { min-width: 0 !important; display: grid !important; gap: 3px !important; }
    .dy-set-setting-copy strong { font-size: 12.5px !important; font-weight: 660 !important; }
    .dy-set-setting-copy span { color: #7c7269 !important; font-size: 11.5px !important; line-height: 1.45 !important; }
    .dy-set-action-row {
      min-height: 56px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 20px !important;
      padding: 10px 14px !important;
    }
    .dy-set-action-row + .dy-set-action-row { border-top: 1px solid #e8dfd6 !important; }
    .dy-set-action-row span { color: #7c7269 !important; font-size: 11.5px !important; line-height: 1.5 !important; }
    .dy-set-setting input[type="checkbox"], .dy-onboard-option input[type="checkbox"] {
      flex: 0 0 auto !important;
      width: 17px !important;
      height: 17px !important;
      margin: 0 !important;
      border-radius: 0 !important;
      accent-color: #c96849 !important;
      cursor: pointer !important;
    }
    .dy-lb-btn {
      border: 1px solid #cfc5bb !important;
      border-radius: 0 !important;
      background: #eee7df !important;
      color: #2d2824 !important;
      cursor: pointer !important;
      padding: 8px 12px !important;
      font-size: 13px !important;
    }
    .dy-lb-btn:hover { background: #e4dad0 !important; }
    .dy-lb-btn.dy-primary { border-color: #b85f43 !important; background: #c96849 !important; color: #fff !important; }
    .dy-lb-btn.dy-danger { border-color: #c89483 !important; color: #a43f2e !important; }
    .dy-lb-btn:disabled { opacity: .5 !important; cursor: default !important; }
    #dy-local-blocker-panel .dy-lb-btn {
      min-height: 30px !important;
      padding: 6px 10px !important;
      font-size: 12px !important;
      line-height: 1.25 !important;
    }
    #dy-local-blocker-panel button:focus-visible,
    #dy-local-blocker-panel input:focus-visible,
    #dy-local-blocker-panel a:focus-visible {
      outline: 2px solid rgba(184,95,67,.72) !important;
      outline-offset: 2px !important;
    }
    .dy-set-footer {
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 9px !important;
      padding: 0 24px !important;
      border-top: 1px solid #d5cbc1 !important;
      background: #faf6f1 !important;
    }
    .dy-set-footer-actions { display: flex !important; align-items: center !important; gap: 9px !important; }
    .dy-about-hero {
      margin-bottom: 16px !important;
      padding: 22px 24px !important;
      border: 1px solid #d8d0c7 !important;
      background: #fbf8f4 !important;
    }
    .dy-about-eyebrow {
      color: #b75f43 !important;
      font-size: 10px !important;
      font-weight: 750 !important;
      letter-spacing: .12em !important;
    }
    .dy-about-hero h3 { margin: 7px 0 8px !important; }
    .dy-about-title-link {
      display: inline-flex !important;
      align-items: center !important;
      color: inherit !important;
      font-family: "Songti SC", "STSong", "SimSun", serif !important;
      text-decoration: none !important;
    }
    .dy-about-title-link:hover { color: #a84e34 !important; }
    .dy-about-title-link:focus-visible { outline: 2px solid #b85f43 !important; outline-offset: 3px !important; }
    .dy-about-hero p {
      max-width: 620px !important;
      margin: 0 !important;
      color: #786f67 !important;
      font-size: 13px !important;
      line-height: 1.65 !important;
    }
    .dy-about-version {
      display: inline-block !important;
      margin-top: 14px !important;
      padding: 3px 7px !important;
      border: 1px solid #d8d0c7 !important;
      color: #655d56 !important;
      font: 10px/1.2 ui-monospace, SFMono-Regular, Consolas, monospace !important;
    }
    .dy-about-grid {
      display: grid !important;
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 12px !important;
      margin-bottom: 12px !important;
    }
    .dy-about-card {
      min-width: 0 !important;
      min-height: 190px !important;
      display: flex !important;
      flex-direction: column !important;
      padding: 18px !important;
      border: 1px solid #d8d0c7 !important;
      background: #fbf8f4 !important;
    }
    .dy-about-card h3 { margin: 0 0 7px !important; font-size: 14px !important; }
    .dy-about-card p { margin: 0 !important; color: #786f67 !important; font-size: 12px !important; line-height: 1.6 !important; }
    .dy-about-card-actions {
      min-height: 36px !important;
      display: flex !important;
      flex-wrap: wrap !important;
      align-items: flex-end !important;
      gap: 8px !important;
      margin-top: auto !important;
      padding-top: 18px !important;
    }
    .dy-about-card-actions.dy-support-actions {
      display: grid !important;
      grid-template-columns: minmax(0, 1fr) !important;
      align-items: stretch !important;
    }
    .dy-support-link {
      width: 100% !important;
      display: grid !important;
      grid-template-columns: 28px minmax(0, 1fr) auto !important;
      align-items: center !important;
      gap: 11px !important;
      padding: 10px 11px !important;
      border: 1px solid #d8d0c7 !important;
      background: #fffaf5 !important;
      color: #443d37 !important;
      cursor: pointer !important;
      text-align: left !important;
      text-decoration: none !important;
    }
    .dy-support-link:hover { border-color: #bd8b75 !important; background: #fffdf8 !important; }
    .dy-support-icon {
      width: 24px !important;
      height: 24px !important;
      display: grid !important;
      place-items: center !important;
      overflow: hidden !important;
    }
    .dy-support-icon svg { width: 100% !important; height: 100% !important; display: block !important; fill: currentColor !important; }
    .dy-support-link-copy { display: grid !important; gap: 2px !important; min-width: 0 !important; }
    .dy-support-link-copy strong { font-size: 12.5px !important; }
    .dy-support-link-copy span { color: #786f67 !important; font-size: 10.5px !important; line-height: 1.4 !important; }
    .dy-support-link-action { color: #9e4d36 !important; font-size: 10.5px !important; font-weight: 700 !important; white-space: nowrap !important; }
    .dy-star-status { margin-top: 12px !important; color: #8f442f !important; font-size: 12px !important; font-weight: 650 !important; }
    .dy-star-overlay {
      position: fixed !important;
      z-index: 2147483647 !important;
      inset: 0 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      padding: 20px !important;
      background: rgba(30,25,21,.46) !important;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
    }
    .dy-star-card {
      width: min(430px, calc(100vw - 32px)) !important;
      padding: 24px !important;
      border: 1px solid #cfc5bb !important;
      border-radius: 0 !important;
      background: #f7f3ee !important;
      box-shadow: 0 18px 60px rgba(45,35,28,.3) !important;
      color: #655d56 !important;
    }
    .dy-star-card h2 { margin: 0 0 10px !important; color: #655d56 !important; font-size: 19px !important; }
    .dy-star-card p { margin: 0 !important; color: #655d56 !important; font-size: 13px !important; line-height: 1.65 !important; }
    .dy-star-actions { display: flex !important; flex-wrap: wrap !important; justify-content: flex-end !important; gap: 9px !important; margin-top: 22px !important; }
    #dy-onboarding-overlay {
      position: fixed !important;
      z-index: 2147483646 !important;
      inset: 0 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      padding: 24px !important;
      background: rgba(31,25,21,.46) !important;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
    }
    .dy-onboard-card {
      width: min(700px, 94vw) !important;
      height: min(520px, 86vh) !important;
      display: grid !important;
      grid-template-rows: auto minmax(0, 1fr) auto !important;
      overflow: hidden !important;
      border: 1px solid #d8cfc2 !important;
      border-radius: 0 !important;
      background: #f5efe5 !important;
      box-shadow: 0 20px 64px rgba(45,35,28,.24) !important;
      color: #2d2926 !important;
    }
    .dy-onboard-top { display: flex !important; align-items: flex-start !important; justify-content: space-between !important; gap: 18px !important; padding: 16px 18px 0 !important; }
    .dy-onboard-progress { width: 156px !important; display: grid !important; grid-template-columns: repeat(5, 1fr) !important; gap: 6px !important; padding-top: 7px !important; }
    .dy-onboard-progress span { height: 3px !important; background: #d9cec1 !important; }
    .dy-onboard-progress span.is-active { background: #d97757 !important; }
    .dy-onboard-skip {
      border: 1px solid #d8cfc2 !important;
      border-radius: 0 !important;
      background: #fbf8f2 !important;
      color: #514942 !important;
      cursor: pointer !important;
      padding: 4px 7px !important;
      font: 600 10px/1.2 inherit !important;
    }
    .dy-onboard-body { min-height: 0 !important; display: flex !important; align-items: center !important; padding: 24px 40px 20px !important; overflow: auto !important; }
    .dy-onboard-step { width: min(570px, 100%) !important; }
    .dy-onboard-kicker { margin-bottom: 8px !important; color: #b75f43 !important; font-size: 10px !important; font-weight: 750 !important; letter-spacing: .12em !important; text-transform: uppercase !important; }
    .dy-onboard-step h1 { margin: 0 0 12px !important; font-family: Georgia, "Songti SC", "STSong", serif !important; font-size: clamp(22px, 2.8vw, 27px) !important; font-weight: 600 !important; line-height: 1.3 !important; letter-spacing: -.008em !important; }
    .dy-onboard-step > p { max-width: 540px !important; margin: 0 !important; color: #665d55 !important; font-size: 13.5px !important; line-height: 1.68 !important; }
    .dy-onboard-options { display: grid !important; gap: 8px !important; margin-top: 18px !important; }
    .dy-onboard-options.is-grid { grid-template-columns: repeat(2, 1fr) !important; }
    .dy-onboard-option {
      display: flex !important;
      align-items: flex-start !important;
      justify-content: space-between !important;
      gap: 18px !important;
      padding: 11px 13px !important;
      border: 1px solid #ddd4c8 !important;
      border-radius: 0 !important;
      background: #fbf8f2 !important;
      cursor: pointer !important;
    }
    .dy-onboard-option:hover { background: #fffdf8 !important; }
    .dy-onboard-option-copy { display: grid !important; gap: 3px !important; }
    .dy-onboard-option-copy strong { font-size: 12.5px !important; }
    .dy-onboard-option-copy span { color: #756b62 !important; font-size: 11px !important; line-height: 1.45 !important; }
    .dy-onboard-summary { display: grid !important; grid-template-columns: repeat(2, 1fr) !important; gap: 9px !important; margin-top: 18px !important; }
    .dy-onboard-summary div { padding: 10px 0 !important; border-top: 1px solid #d9cec1 !important; }
    .dy-onboard-summary span { display: block !important; color: #75685e !important; font-size: 11px !important; }
    .dy-onboard-summary strong { display: block !important; margin-top: 5px !important; font-size: 14px !important; }
    .dy-onboard-supports { display: grid !important; gap: 9px !important; margin-top: 18px !important; }
    .dy-onboard-github {
      width: 100% !important;
      margin: 0 !important;
      display: grid !important;
      grid-template-columns: auto minmax(0, 1fr) auto !important;
      align-items: center !important;
      gap: 13px !important;
      padding: 15px 16px !important;
      border: 1px solid #d3c8bc !important;
      border-radius: 0 !important;
      background: #fbf8f2 !important;
      color: #443a32 !important;
      cursor: pointer !important;
      text-align: left !important;
    }
    .dy-onboard-github:hover { background: #fffdf8 !important; border-color: #bd8b75 !important; }
    .dy-onboard-github:focus-visible { outline: 2px solid #b85f43 !important; outline-offset: 3px !important; }
    .dy-onboard-github svg { width: 24px !important; height: 24px !important; fill: currentColor !important; }
    .dy-onboard-github .dy-support-icon { width: 24px !important; height: 24px !important; }
    .dy-onboard-github-copy { min-width: 0 !important; display: grid !important; gap: 3px !important; }
    .dy-onboard-github-copy strong { font-size: 14px !important; }
    .dy-onboard-github-copy span { color: #756b62 !important; font-size: 11px !important; line-height: 1.45 !important; }
    .dy-onboard-github-action { color: #9e4d36 !important; font-size: 12px !important; font-weight: 700 !important; white-space: nowrap !important; }
    .dy-onboard-footer { display: flex !important; align-items: center !important; justify-content: space-between !important; gap: 12px !important; padding: 0 18px 22px 40px !important; }
    .dy-onboard-step-label { color: #756b62 !important; font-size: 11px !important; }
    .dy-onboard-actions { display: flex !important; gap: 9px !important; margin-left: auto !important; }
    .dy-onboard-button {
      border: 1px solid rgba(75,58,47,.3) !important;
      border-radius: 0 !important;
      background: rgba(255,252,246,.62) !important;
      color: #443a32 !important;
      cursor: pointer !important;
      padding: 8px 15px !important;
      font: 650 12px/1.2 inherit !important;
    }
    .dy-onboard-button.primary { border-color: #bf6448 !important; background: #d97757 !important; color: #fffaf4 !important; }
    @media (max-width: 720px) {
      #dy-local-blocker-overlay, #dy-onboarding-overlay { padding: 10px !important; }
      #dy-local-blocker-panel { width: 100% !important; height: 94vh !important; }
      .dy-set-shell { grid-template-columns: 1fr !important; grid-template-rows: auto minmax(0, 1fr) !important; }
      .dy-set-nav { display: block !important; padding: 8px !important; overflow-x: auto !important; border-right: 0 !important; border-bottom: 1px solid #d8d0c7 !important; }
      .dy-set-nav-pages { width: max-content !important; display: flex !important; gap: 4px !important; }
      .dy-set-nav button { width: auto !important; white-space: nowrap !important; }
      .dy-set-nav button.is-active { box-shadow: inset 0 -2px #c96849 !important; }
      .dy-set-content { padding: 22px 16px 28px !important; }
      .dy-onboard-card { width: 100% !important; height: min(560px, 92vh) !important; }
      .dy-onboard-body { align-items: flex-start !important; padding: 28px 20px 20px !important; }
      .dy-onboard-card[data-step="0"] .dy-onboard-body { align-items: center !important; }
      .dy-onboard-footer { padding: 0 18px 18px 20px !important; }
      .dy-onboard-options.is-grid, .dy-onboard-summary, .dy-about-grid { grid-template-columns: 1fr !important; }
    }
  `);

  registerRuntimeSync();
  if (IS_TOP_FRAME) registerMenus();
  startWhenReady();

  function registerMenus() {
    GM_registerMenuCommand('设置', () => openSettings());
    GM_registerMenuCommand('关于', () => openSettings('about'));
  }

  function normalizeSettings(rawValue) {
    let value = rawValue;
    if (typeof value === 'string') {
      try { value = JSON.parse(value); } catch { value = {}; }
    }
    value = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    return {
      showSettingsButton: value.showSettingsButton !== false,
      hideChat: value.hideChat !== false,
      hideGiftBar: value.hideGiftBar !== false,
      hideGiftEffects: value.hideGiftEffects !== false,
      centerPlayer: value.centerPlayer !== false,
      autoHighestQuality: value.autoHighestQuality !== false,
      videoHideComments: value.videoHideComments !== false,
      videoHideDanmakuList: value.videoHideDanmakuList !== false,
      videoLockDanmakuOff: value.videoLockDanmakuOff !== false,
      launcherIcon: value.launcherIcon === 'gear' ? 'gear' : 'sliders',
    };
  }

  function loadSettings() {
    return normalizeSettings(GM_getValue(SETTINGS_KEY, {}));
  }

  function applyRuntimeSettings(nextSettings, options = {}) {
    const previousAutoQuality = settings.autoHighestQuality;
    settings = normalizeSettings(nextSettings);

    if (options.persist) {
      GM_setValue(ENABLED_KEY, true);
      GM_setValue(SETTINGS_KEY, settings);
    }

    applyFeatureSettings({ refreshLayout: options.refreshLayout !== false });
    scheduleVideoDanmakuSync();
    if (IS_TOP_FRAME) syncSettingsButton();

    const autoQualityNow = settings.autoHighestQuality;
    if (IS_LIVE_PAGE && autoQualityNow && (!previousAutoQuality || !qualitySelected)) {
      resetQualitySelection();
      scheduleQualityAttempts();
    } else {
      if (!autoQualityNow) {
        qualityRunToken += 1;
        qualitySelected = false;
        qualityAttempts = 0;
      }
    }

    if (options.broadcast && IS_TOP_FRAME) broadcastRuntimeConfig();
  }

  function saveSettings(nextSettings) {
    applyRuntimeSettings(nextSettings, { persist: true, broadcast: true });
  }

  function buildFeatureCss() {
    const rules = [];

    if (IS_LIVE_PAGE && settings.hideChat) {
      rules.push(`
        #aside-area-vm,
        #aside-area,
        .player-and-aside-area > .aside-area,
        .aside-area-ctnr {
          display: none !important;
        }
      `);
    }

    if (IS_LIVE_PAGE && settings.hideGiftBar) {
      rules.push(`
        #gift-control-vm,
        .gift-control-section,
        .gift-control-panel,
        .gift-menu-root,
        #web-player__bottom-bar__container {
          display: none !important;
          height: 0 !important;
          min-height: 0 !important;
          max-height: 0 !important;
          margin: 0 !important;
          padding: 0 !important;
          border: 0 !important;
          overflow: hidden !important;
          pointer-events: none !important;
        }
        #fullscreen-container {
          grid-template-areas: "player panel" !important;
          grid-template-rows: minmax(0, 1fr) !important;
        }
        #player-ctnr > .fullscreen-container-paddingbox {
          height: 0 !important;
        }
      `);
    }

    if (IS_LIVE_PAGE && settings.hideGiftEffects) {
      rules.push(`
        #gift-screen-animation-vm,
        #chat-gift-bubble-vm,
        #penury-gift-msg,
        .gift-wish-card-root,
        .bilibili-live-player-video-gift,
        .bilibili-live-player-danmaku-gift,
        #web-player-controller-wrap-el .web-live-player-gift-icon-wrap {
          display: none !important;
          visibility: hidden !important;
          pointer-events: none !important;
        }
      `);
    }

    // BiliBili positions the 300px aside absolutely. Centering the 1008px player
    // while that aside is visible moves the player beneath it by 144px.
    if (IS_LIVE_PAGE && settings.centerPlayer && settings.hideChat) {
      rules.push(`
        .live-room-app .app-content .app-body .player-and-aside-area {
          display: flex !important;
          justify-content: center !important;
          align-items: flex-start !important;
        }
        .live-room-app .app-content .app-body .player-and-aside-area .left-container {
          margin-left: auto !important;
          margin-right: auto !important;
          float: none !important;
        }
      `);
    }

    if (IS_VIDEO_PAGE && settings.videoHideComments) {
      rules.push(`
        #commentapp,
        #comment,
        .video-page-container .comment-container,
        .video-page-container .reply-wrap,
        bili-comments {
          display: none !important;
          visibility: hidden !important;
          height: 0 !important;
          min-height: 0 !important;
          max-height: 0 !important;
          margin: 0 !important;
          padding: 0 !important;
          overflow: hidden !important;
          pointer-events: none !important;
        }
      `);
    }

    if (IS_VIDEO_PAGE && settings.videoHideDanmakuList) {
      rules.push(`
        .danmaku-wrap,
        .video-page-container .danmaku-wrap,
        .right-container .danmaku-wrap {
          display: none !important;
          visibility: hidden !important;
          height: 0 !important;
          min-height: 0 !important;
          max-height: 0 !important;
          margin: 0 !important;
          padding: 0 !important;
          overflow: hidden !important;
          pointer-events: none !important;
        }
      `);
    }

    if (IS_VIDEO_PAGE && settings.videoLockDanmakuOff) {
      rules.push(`
        .bpx-player-dm-switch {
          filter: grayscale(1) !important;
          opacity: .42 !important;
          cursor: not-allowed !important;
          pointer-events: none !important;
        }
        .bpx-player-render-dm-wrap,
        .bpx-player-row-dm-wrap,
        .bpx-player-adv-dm-wrap,
        .bpx-player-bas-dm-wrap,
        .bpx-player-cmd-dm-wrap,
        .bpx-player-video-area .bili-danmaku-x-dm,
        .bpx-player-video-area .bas-danmaku {
          visibility: hidden !important;
          opacity: 0 !important;
          pointer-events: none !important;
        }
      `);
    }

    return rules.join('\n');
  }

  function nudgeNativeLayout() {
    if (!document.documentElement) return;
    const roots = new Set();
    for (const selector of [
      '.player-and-aside-area',
      '.left-container',
      '#player-ctnr',
      '#fullscreen-container',
      '#live-player-ctnr',
      '#live-player',
      '#aside-area-vm',
      '#gift-control-vm',
      '#web-player__bottom-bar__container',
      '#commentapp',
      '.danmaku-wrap',
    ]) {
      document.querySelectorAll(selector).forEach((element) => roots.add(element));
    }

    roots.forEach((root) => {
      if (!root.isConnected) return;
      const marker = document.createComment('pynseq-bilibili-relayout');
      root.appendChild(marker);
      marker.remove();
      void root.getBoundingClientRect().width;
    });
    void document.documentElement.getBoundingClientRect().width;
    window.dispatchEvent(new Event('resize'));
  }

  function requestNativeLayoutRefresh() {
    for (const timer of layoutRefreshTimers) clearTimeout(timer);
    layoutRefreshTimers.clear();
    for (const delay of [0, 80, 260, 900]) {
      const timer = setTimeout(() => {
        layoutRefreshTimers.delete(timer);
        requestAnimationFrame(nudgeNativeLayout);
      }, delay);
      layoutRefreshTimers.add(timer);
    }
  }

  function applyFeatureSettings({ refreshLayout = true } = {}) {
    if (!document.documentElement) return;
    if (!featureStyle || !featureStyle.isConnected) {
      featureStyle = document.createElement('style');
      featureStyle.id = FEATURE_STYLE_ID;
      document.documentElement.appendChild(featureStyle);
    }
    featureStyle.textContent = buildFeatureCss();
    if (refreshLayout) {
      nudgeNativeLayout();
      requestNativeLayoutRefresh();
    }
  }

  function broadcastRuntimeConfig() {
    const payload = {
      type: RUNTIME_MESSAGE_TYPE,
      settings,
    };
    document.querySelectorAll('iframe').forEach((frame) => {
      try { frame.contentWindow?.postMessage(payload, '*'); } catch { /* frame unavailable */ }
    });
  }

  function reloadRuntimeConfig() {
    applyRuntimeSettings(GM_getValue(SETTINGS_KEY, {}), { refreshLayout: true });
  }

  function scheduleRuntimeConfigReload() {
    clearTimeout(runtimeSyncTimer);
    runtimeSyncTimer = setTimeout(reloadRuntimeConfig, 0);
  }

  function registerRuntimeSync() {
    if (typeof GM_addValueChangeListener === 'function') {
      GM_addValueChangeListener(SETTINGS_KEY, scheduleRuntimeConfigReload);
    }
    window.addEventListener('message', (event) => {
      if (IS_TOP_FRAME || event.source !== window.parent) return;
      const data = event.data;
      if (!data || data.type !== RUNTIME_MESSAGE_TYPE) return;
      applyRuntimeSettings(data.settings, { refreshLayout: true });
    });
  }

  function startWhenReady() {
    if (document.documentElement) {
      initializeDomLayer();
      return;
    }
    const rootObserver = new MutationObserver(() => {
      if (!document.documentElement) return;
      rootObserver.disconnect();
      initializeDomLayer();
    });
    rootObserver.observe(document, { childList: true });
    document.addEventListener('DOMContentLoaded', initializeDomLayer, { once: true });
  }

  function initializeDomLayer() {
    if (document.documentElement.dataset.pynseqBilibiliInitialized === '1') return;
    document.documentElement.dataset.pynseqBilibiliInitialized = '1';
    applyFeatureSettings({ refreshLayout: false });

    if (IS_TOP_FRAME) {
      ensurePixelPerfectStyles();
      syncSettingsButton();
      if (!Boolean(GM_getValue(ONBOARDING_DONE_KEY, false))) {
        requestAnimationFrame(() => openOnboarding());
      } else {
        checkStarReminder();
      }
    }

    if (IS_LIVE_PAGE) {
      scheduleQualityAttempts();
      watchPlayerAndRoomChanges();
      requestNativeLayoutRefresh();
    } else {
      watchVideoDanmakuSwitch();
    }
  }

  function legacySyncSettingsButton() {
    const existing = document.getElementById(SETTINGS_BUTTON_ID);
    if (!settings.showSettingsButton) {
      existing?.remove();
      return;
    }
    if (existing || !document.documentElement) return;

    const button = document.createElement('button');
    button.id = SETTINGS_BUTTON_ID;
    button.type = 'button';
    button.title = '打开哔哩哔哩页面净化设置';
    button.setAttribute('aria-label', '打开哔哩哔哩页面净化设置');

    const icon = document.createElement('img');
    icon.src = SETTINGS_ICON_URL;
    icon.alt = '';
    icon.setAttribute('aria-hidden', 'true');

    button.appendChild(icon);
    button.addEventListener('click', (event) => {
      if (!event.isTrusted) return;
      openSettings();
    });
    document.documentElement.appendChild(button);
  }

  function normalizeText(text) {
    return String(text || '').replace(/\s+/g, '').trim();
  }

  function getQualityScore(text) {
    const value = normalizeText(text);
    for (const rule of QUALITY_RULES) {
      if (rule.regex.test(value)) return rule.score;
    }
    return -1;
  }

  function isVisible(element) {
    if (!element) return false;
    const style = getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return false;
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function isDisabled(element) {
    if (!element || element.disabled || element.getAttribute?.('aria-disabled') === 'true') return true;
    let current = element;
    for (let index = 0; index < 4 && current; index += 1) {
      const className = typeof current.className === 'string' ? current.className : '';
      if (/disabled|locked|unavailable/i.test(className)) return true;
      current = current.parentElement;
    }
    return false;
  }

  function sleep(milliseconds) {
    return new Promise((resolve) => setTimeout(resolve, milliseconds));
  }

  function getPlayer() {
    return document.querySelector('#live-player') || document.querySelector('.live-player');
  }

  function getClickable(element) {
    let current = element;
    for (let index = 0; index < 6 && current; index += 1) {
      const tag = current.tagName;
      const role = current.getAttribute?.('role');
      const cursor = getComputedStyle(current).cursor;
      if (tag === 'BUTTON' || tag === 'LI' || role === 'button' || role === 'menuitem' || cursor === 'pointer') {
        return current;
      }
      current = current.parentElement;
    }
    return element;
  }

  function hover(element) {
    if (!element) return;
    for (const type of ['pointerover', 'pointerenter', 'mouseover', 'mouseenter', 'mousemove']) {
      element.dispatchEvent(new MouseEvent(type, {
        bubbles: true,
        cancelable: true,
      }));
    }
  }

  function wakeNativePlayerControls() {
    const player = getPlayer();
    if (!player) return;
    hover(player);
    const rect = player.getBoundingClientRect();
    player.dispatchEvent(new MouseEvent('mousemove', {
      bubbles: true,
      cancelable: true,
      clientX: rect.left + rect.width / 2,
      clientY: Math.max(rect.top, rect.bottom - 20),
    }));
  }

  function getVideoDanmakuSwitch() {
    if (!IS_VIDEO_PAGE) return null;
    return document.querySelector('.bpx-player-dm-switch');
  }

  function setVideoDanmakuControlState(toggle, input, enabled) {
    if (!toggle || !input) return;
    const changed = Boolean(input.checked) !== enabled;
    if (input.disabled) input.disabled = false;
    input.checked = enabled;
    toggle.classList.toggle('bui-danmaku-switch-state-1', enabled);
    toggle.classList.remove('bui-danmaku-switch-state-2');
    toggle.classList.toggle('bui-danmaku-switch-state-3', !enabled);
    if (!changed) return;
    try {
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    } catch { /* native player unavailable */ }
  }

  function releaseVideoDanmakuLock(toggle) {
    if (!toggle) return;
    const input = toggle.querySelector('.bui-danmaku-switch-input, input[type="checkbox"]');
    const wasEnabled = toggle.dataset.pynseqVideoDanmakuWasEnabled === 'true';
    if (input?.disabled) input.disabled = false;
    toggle.removeAttribute('aria-disabled');
    delete toggle.dataset.pynseqVideoDanmakuLocked;

    if (wasEnabled && input && !input.checked) setVideoDanmakuControlState(toggle, input, true);
    delete toggle.dataset.pynseqVideoDanmakuWasEnabled;
  }

  function applyVideoDanmakuSetting() {
    if (!IS_VIDEO_PAGE) return;
    const toggle = getVideoDanmakuSwitch();
    if (!toggle) return;
    const input = toggle.querySelector('.bui-danmaku-switch-input, input[type="checkbox"]');
    if (!input) return;

    if (!settings.videoLockDanmakuOff) {
      releaseVideoDanmakuLock(toggle);
      return;
    }

    if (!Object.hasOwn(toggle.dataset, 'pynseqVideoDanmakuWasEnabled')) {
      toggle.dataset.pynseqVideoDanmakuWasEnabled = String(Boolean(input.checked));
    }

    setVideoDanmakuControlState(toggle, input, false);
    toggle.dataset.pynseqVideoDanmakuLocked = '1';
    toggle.setAttribute('aria-disabled', 'true');
    if (!input.disabled) input.disabled = true;
  }

  function scheduleVideoDanmakuSync() {
    if (!IS_VIDEO_PAGE) return;
    clearTimeout(videoDanmakuSyncTimer);
    videoDanmakuSyncTimer = setTimeout(applyVideoDanmakuSetting, 0);
  }

  function watchVideoDanmakuSwitch() {
    if (!IS_VIDEO_PAGE || videoDanmakuObserver || !document.documentElement) return;
    videoDanmakuObserver = new MutationObserver(scheduleVideoDanmakuSync);
    videoDanmakuObserver.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'checked', 'disabled'],
    });
    videoDanmakuHeartbeat = setInterval(applyVideoDanmakuSetting, 750);
    scheduleVideoDanmakuSync();
  }

  function findQualityNodes() {
    const scope = getPlayer() || document;
    const collect = (elements, structured = false) => {
      const result = [];
      for (const element of elements) {
        if (!isVisible(element)) continue;
        const text = normalizeText(element.textContent);
        if (!text || text.length > 24) continue;
        const score = getQualityScore(text);
        if (score < 0) continue;

        let duplicatedByChild = false;
        for (const child of element.children) {
          const childText = normalizeText(child.textContent);
          if (childText === text && getQualityScore(childText) >= 0) {
            duplicatedByChild = true;
            break;
          }
        }
        if (!duplicatedByChild) result.push({ element, text, score, structured });
      }
      return result;
    };

    const structured = collect(scope.querySelectorAll('#web-player-controller-wrap-el .quality-wrap .list-it'), true);
    if (structured.length) return structured;
    return collect(scope.querySelectorAll('button, li, span, div'));
  }

  async function selectHighestQuality(token) {
    if (!settings.autoHighestQuality || token !== qualityRunToken) return false;
    const player = getPlayer();
    if (!player) return false;
    wakeNativePlayerControls();
    await sleep(120);
    if (token !== qualityRunToken) return false;

    const explicitQualityControl = player.querySelector('#web-player-controller-wrap-el .quality-wrap');
    const playerCandidates = explicitQualityControl && isVisible(explicitQualityControl)
      ? [explicitQualityControl]
      : [...player.querySelectorAll('button, li, span, div')]
        .filter((element) => {
          if (!isVisible(element)) return false;
          const text = normalizeText(element.textContent);
          return text.length <= 24 && getQualityScore(text) >= 0;
        })
        .sort((left, right) => {
          const a = left.getBoundingClientRect();
          const b = right.getBoundingClientRect();
          return a.width * a.height - b.width * b.height;
        });

    if (!playerCandidates.length) return false;
    const qualityControl = getClickable(playerCandidates[0]);
    hover(qualityControl);
    await sleep(350);
    if (token !== qualityRunToken) return false;

    let options = findQualityNodes();
    if (options.length <= 1) {
      try { qualityControl.click(); } catch { return false; }
      await sleep(350);
      if (token !== qualityRunToken) return false;
      options = findQualityNodes();
    }

    options = options.filter((item) => !isDisabled(getClickable(item.element)));
    if (options.length <= 1) return false;

    const unique = new Map();
    for (const option of options) {
      if (!unique.has(option.text)) unique.set(option.text, option);
    }
    const available = [...unique.values()];
    const best = available.find((option) => option.structured)
      || available.sort((a, b) => b.score - a.score)[0];
    if (!best) return false;

    try {
      getClickable(best.element).click();
      console.info(`[${SCRIPT_NAME}] 已自动选择最高可用画质：${best.text}`);
      return true;
    } catch (error) {
      console.debug(`[${SCRIPT_NAME}] 画质选择失败`, error);
      return false;
    }
  }

  async function tryQuality(token = qualityRunToken) {
    if (!settings.autoHighestQuality || qualitySelected || qualityAttempts >= 10 || token !== qualityRunToken) return;
    qualityAttempts += 1;
    try {
      if (await selectHighestQuality(token)) qualitySelected = true;
    } catch (error) {
      console.debug(`[${SCRIPT_NAME}]`, error);
    }
  }

  function resetQualitySelection() {
    qualityRunToken += 1;
    qualitySelected = false;
    qualityAttempts = 0;
    playerSeen = Boolean(getPlayer());
  }

  function scheduleQualityAttempts() {
    if (!settings.autoHighestQuality) return;
    const token = qualityRunToken;
    for (const delay of [1500, 3000, 5000, 8000, 12000]) {
      setTimeout(() => tryQuality(token), delay);
    }
  }

  function watchPlayerAndRoomChanges() {
    setInterval(() => {
      if (location.pathname === currentRoom) return;
      currentRoom = location.pathname;
      resetQualitySelection();
      scheduleQualityAttempts();
    }, 1000);

    const observer = new MutationObserver(() => {
      const player = getPlayer();
      if (!settings.autoHighestQuality || playerSeen || !player) return;
      playerSeen = true;
      const token = qualityRunToken;
      setTimeout(() => tryQuality(token), 800);
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  function openGitHub() {
    openExternalTab(GITHUB_URL);
  }

  function openBuyMeACoffee() {
    openExternalTab(BUY_ME_A_COFFEE_URL);
  }

  function openExternalTab(url) {
    if (!url) return;
    let safeUrl = '';
    try {
      const parsed = new URL(url, location.href);
      if (!['https:', 'http:'].includes(parsed.protocol)) return;
      safeUrl = parsed.href;
    } catch {
      return;
    }
    if (typeof GM_openInTab === 'function') {
      GM_openInTab(safeUrl, { active: true, insert: true, setParent: true });
      return;
    }
    window.open(safeUrl, '_blank', 'noopener');
  }

  function checkStarReminder() {
    if (starReminderScheduled || Boolean(GM_getValue(STAR_REMINDER_DISABLED_KEY, false))) return;
    const now = Date.now();
    const last = Number(GM_getValue(STAR_REMINDER_LAST_KEY, 0)) || 0;
    if (!last) {
      GM_setValue(STAR_REMINDER_LAST_KEY, now);
      GM_setValue(STAR_REMINDER_STAGE_KEY, 0);
      return;
    }
    const stage = Math.max(0, Number(GM_getValue(STAR_REMINDER_STAGE_KEY, 0)) || 0);
    const days = FIBONACCI_STAR_DAYS[Math.min(stage, FIBONACCI_STAR_DAYS.length - 1)];
    if (now - last < days * 24 * 60 * 60 * 1000) return;

    starReminderScheduled = true;
    setTimeout(() => {
      starReminderScheduled = false;
      if (Boolean(GM_getValue(STAR_REMINDER_DISABLED_KEY, false))) return;
      if (
        document.getElementById('dy-onboarding-overlay') ||
        document.getElementById('dy-local-blocker-overlay') ||
        document.getElementById('wbset-onboarding-overlay') ||
        document.querySelector('.wbset-panel[style*="display: flex"]') ||
        document.querySelector('.wbset-star-overlay') ||
        document.querySelector('.dy-star-overlay')
      ) {
        setTimeout(checkStarReminder, 60 * 1000);
        return;
      }
      showStarReminder(stage);
    }, 4000);
  }

  function advanceStarReminder(stage) {
    GM_setValue(STAR_REMINDER_LAST_KEY, Date.now());
    GM_setValue(STAR_REMINDER_STAGE_KEY, Math.max(0, Number(stage) || 0) + 1);
  }

  function legacyShowStarReminder(stage) {
    if (!document.body || document.querySelector('.dy-star-overlay')) return;
    const overlay = document.createElement('div');
    overlay.className = 'dy-star-overlay';
    overlay.innerHTML = `
      <section class="dy-star-card" role="dialog" aria-modal="true" aria-labelledby="dy-star-title">
        <h2 id="dy-star-title">给 Pynseq 一颗 Star</h2>
        <p>GitHub Star 提醒按 1、2、3、5、8、13、21 天递增，之后每 21 天显示一次，可永久关闭。</p>
        <div class="dy-star-actions">
          <button class="dy-lb-btn" type="button" data-star-action="later">稍后提醒</button>
          <button class="dy-lb-btn" type="button" data-star-action="never">不再提醒</button>
          <button class="dy-lb-btn dy-primary" type="button" data-star-action="open">打开 GitHub</button>
        </div>
      </section>
    `;
    overlay.addEventListener('click', (event) => {
      if (!event.isTrusted) return;
      const action = event.target.closest('[data-star-action]')?.getAttribute('data-star-action');
      if (!action) return;
      if (action === 'never') {
        GM_setValue(STAR_REMINDER_DISABLED_KEY, true);
        toast('已关闭 GitHub Star 提醒');
      } else {
        advanceStarReminder(stage);
        if (action === 'open') openGitHub();
      }
      overlay.remove();
    });
    document.body.appendChild(overlay);
  }

  function toggleStarReminder() {
    const wasDisabled = Boolean(GM_getValue(STAR_REMINDER_DISABLED_KEY, false));
    GM_setValue(STAR_REMINDER_DISABLED_KEY, !wasDisabled);
    if (wasDisabled) {
      GM_setValue(STAR_REMINDER_LAST_KEY, Date.now());
      GM_setValue(STAR_REMINDER_STAGE_KEY, 0);
      toast('已开启 GitHub Star 提醒');
    } else {
      toast('已关闭 GitHub Star 提醒');
    }
    renderStarReminderStatus();
  }

  function legacyRenderStarReminderStatus() {
    if (!panel) return;
    const disabled = Boolean(GM_getValue(STAR_REMINDER_DISABLED_KEY, false));
    const status = panel.querySelector('.dy-star-status');
    const button = panel.querySelector('.dy-star-toggle');
    if (status) status.textContent = disabled ? '当前状态：已关闭' : '当前状态：已开启';
    if (button) button.textContent = disabled ? '重新开启提醒' : '关闭提醒';
  }

  function githubIconMarkup() {
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .7a11.5 11.5 0 0 0-3.64 22.41c.58.11.79-.25.79-.56v-2.23c-3.22.7-3.9-1.37-3.9-1.37-.52-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.17.08 1.78 1.2 1.78 1.2 1.04 1.78 2.72 1.27 3.38.97.1-.75.41-1.27.74-1.56-2.57-.29-5.27-1.29-5.27-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.47.11-3.05 0 0 .97-.31 3.16 1.18a10.9 10.9 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.4-2.71 5.38-5.29 5.67.42.36.79 1.06.79 2.14v3.17c0 .31.21.68.8.56A11.5 11.5 0 0 0 12 .7Z"/></svg>`;
  }

  function coffeeIconMarkup() {
    return `
      <span class="dy-support-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M5 4h12v3h1.5a3.5 3.5 0 0 1 0 7H17v1a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5V4Zm12 5v3h1.5a1.5 1.5 0 0 0 0-3H17ZM7 6v9a3 3 0 0 0 3 3h2a3 3 0 0 0 3-3V6H7Z"/></svg>
      </span>
    `;
  }

  function legacyOpenOnboarding({ force = false } = {}) {
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', () => openOnboarding({ force }), { once: true });
      return;
    }
    if (!force && Boolean(GM_getValue(ONBOARDING_DONE_KEY, false))) return;
    document.getElementById('dy-onboarding-overlay')?.remove();

    const draft = { ...settings };
    let stepIndex = 0;
    const overlay = document.createElement('div');
    overlay.id = 'dy-onboarding-overlay';
    overlay.innerHTML = `
      <section class="dy-onboard-card" role="dialog" aria-modal="true" aria-labelledby="dy-onboard-title">
        <div class="dy-onboard-top">
          <div class="dy-onboard-progress" aria-label="首次设置进度">
            <span></span><span></span><span></span><span></span><span></span>
          </div>
          <button class="dy-onboard-skip" type="button">使用默认设置</button>
        </div>
        <div class="dy-onboard-body"></div>
        <footer class="dy-onboard-footer">
          <span class="dy-onboard-step-label"></span>
          <div class="dy-onboard-actions">
            <button class="dy-onboard-button dy-onboard-back" type="button">上一步</button>
            <button class="dy-onboard-button primary dy-onboard-next" type="button">继续</button>
          </div>
        </footer>
      </section>
    `;

    const body = overlay.querySelector('.dy-onboard-body');
    const backButton = overlay.querySelector('.dy-onboard-back');
    const nextButton = overlay.querySelector('.dy-onboard-next');
    const stepLabel = overlay.querySelector('.dy-onboard-step-label');
    overlay.addEventListener('click', guardTrustedUiEvent, true);

    const finish = (nextDraft = draft) => {
      saveSettings(nextDraft);
      GM_setValue(ONBOARDING_DONE_KEY, true);
      overlay.remove();
      toast('设置已保存');
      checkStarReminder();
    };

    const bindDraftInputs = () => {
      for (const input of body.querySelectorAll('[data-setting]')) {
        const key = input.getAttribute('data-setting');
        input.checked = Boolean(draft[key]);
        input.addEventListener('change', () => {
          draft[key] = input.checked;
        });
      }
    };

    const render = () => {
      overlay.querySelector('.dy-onboard-card').setAttribute('data-step', String(stepIndex));
      for (const [index, progress] of [...overlay.querySelectorAll('.dy-onboard-progress span')].entries()) {
        progress.classList.toggle('is-active', index <= stepIndex);
      }
      stepLabel.textContent = `${stepIndex + 1} / 5`;
      backButton.hidden = stepIndex === 0;
      nextButton.textContent = stepIndex === 4 ? '开始使用' : '继续';

      if (stepIndex === 0) {
        body.innerHTML = `
          <div class="dy-onboard-step">
            <div class="dy-onboard-kicker">设置向导</div>
            <h1 id="dy-onboard-title">屏其不欲见者，复其应有之序。</h1>
            <p>分别净化直播与普通视频页面；直播控制聊天、礼物、布局和画质，视频控制评论区、弹幕列表及弹幕开关。</p>
          </div>
        `;
      }
      if (stepIndex === 1) {
        body.innerHTML = `
          <div class="dy-onboard-step">
            <div class="dy-onboard-kicker">快捷入口</div>
            <h1 id="dy-onboard-title">选择设置入口</h1>
            <p>各项功能均由自己的开关独立控制；右下角按钮仅负责打开设置。</p>
            <div class="dy-onboard-options">
              <label class="dy-onboard-option">
                <span class="dy-onboard-option-copy"><strong>显示快捷设置按钮</strong><span>在页面右下角保留一个随时可打开设置的入口。</span></span>
                <input type="checkbox" data-setting="showSettingsButton">
              </label>
            </div>
          </div>
        `;
        bindDraftInputs();
      }
      if (stepIndex === 2) {
        body.innerHTML = `
          <div class="dy-onboard-step">
            <div class="dy-onboard-kicker">净化范围</div>
            <h1 id="dy-onboard-title">选择需要精简的功能</h1>
            <p>每个选项都可在设置中单独关闭；关闭即恢复对应的哔哩哔哩原有功能。</p>
            <div class="dy-onboard-options is-grid">
              <label class="dy-onboard-option">
                <span class="dy-onboard-option-copy"><strong>右侧聊天区</strong><span>隐藏直播评论与聊天侧栏。</span></span>
                <input type="checkbox" data-setting="hideChat">
              </label>
              <label class="dy-onboard-option">
                <span class="dy-onboard-option-copy"><strong>礼物栏</strong><span>隐藏播放器下方礼物操作区。</span></span>
                <input type="checkbox" data-setting="hideGiftBar">
              </label>
              <label class="dy-onboard-option">
                <span class="dy-onboard-option-copy"><strong>礼物特效</strong><span>隐藏礼物动画、气泡和心愿入口。</span></span>
                <input type="checkbox" data-setting="hideGiftEffects">
              </label>
              <label class="dy-onboard-option">
                <span class="dy-onboard-option-copy"><strong>播放器居中</strong><span>聊天区隐藏时水平居中；聊天区显示时保留原生排列。</span></span>
                <input type="checkbox" data-setting="centerPlayer">
              </label>
              <label class="dy-onboard-option">
                <span class="dy-onboard-option-copy"><strong>自动最高画质</strong><span>选择画质菜单最高档，优先原画高帧率。</span></span>
                <input type="checkbox" data-setting="autoHighestQuality">
              </label>
              <label class="dy-onboard-option">
                <span class="dy-onboard-option-copy"><strong>视频评论区</strong><span>隐藏普通视频下方的完整评论区。</span></span>
                <input type="checkbox" data-setting="videoHideComments">
              </label>
              <label class="dy-onboard-option">
                <span class="dy-onboard-option-copy"><strong>视频弹幕列表</strong><span>隐藏普通视频右侧的弹幕列表。</span></span>
                <input type="checkbox" data-setting="videoHideDanmakuList">
              </label>
              <label class="dy-onboard-option">
                <span class="dy-onboard-option-copy"><strong>关闭视频弹幕</strong><span>保持播放器弹幕关闭并将开关置灰。</span></span>
                <input type="checkbox" data-setting="videoLockDanmakuOff">
              </label>
            </div>
          </div>
        `;
        bindDraftInputs();
      }
      if (stepIndex === 3) {
        const liveCount = [draft.hideChat, draft.hideGiftBar, draft.hideGiftEffects, draft.centerPlayer, draft.autoHighestQuality].filter(Boolean).length;
        const videoCount = [draft.videoHideComments, draft.videoHideDanmakuList, draft.videoLockDanmakuOff].filter(Boolean).length;
        body.innerHTML = `
          <div class="dy-onboard-step">
            <div class="dy-onboard-kicker">确认设置</div>
            <h1 id="dy-onboard-title">检查当前选项</h1>
            <p>完成后立即应用，下列选项之后仍可在脚本设置中修改。</p>
            <div class="dy-onboard-summary">
              <div><span>快捷设置按钮</span><strong>${draft.showSettingsButton ? '显示' : '隐藏'}</strong></div>
              <div><span>直播</span><strong>${liveCount} / 5 开启</strong></div>
              <div><span>视频</span><strong>${videoCount} / 3 开启</strong></div>
            </div>
          </div>
        `;
      }
      if (stepIndex === 4) {
        body.innerHTML = `
          <div class="dy-onboard-step">
            <div class="dy-onboard-kicker">支持项目</div>
            <h1 id="dy-onboard-title">让屏序继续生长</h1>
            <p>欢迎为项目点亮一颗 Star，或通过 Buy Me a Coffee 支持后续维护。</p>
            <div class="dy-onboard-supports">
              <button class="dy-onboard-github" type="button">
                ${githubIconMarkup()}
                <span class="dy-onboard-github-copy">
                  <strong>DanielZenFlow</strong>
                  <span>打开 Pynseq for BiliBili 的 GitHub 项目页</span>
                </span>
                <span class="dy-onboard-github-action">打开 GitHub</span>
              </button>
              <button class="dy-onboard-github dy-onboard-bmc" type="button">
                ${coffeeIconMarkup()}
                <span class="dy-onboard-github-copy">
                  <strong>Buy me a coffee</strong>
                  <span>打开 DanielZenFlow 的 Buy Me a Coffee 页面</span>
                </span>
                <span class="dy-onboard-github-action">打开链接</span>
              </button>
            </div>
          </div>
        `;
        body.querySelector('.dy-onboard-github:not(.dy-onboard-bmc)')?.addEventListener('click', openGitHub);
        body.querySelector('.dy-onboard-bmc')?.addEventListener('click', openBuyMeACoffee);
      }
    };

    overlay.querySelector('.dy-onboard-skip').addEventListener('click', () => finish({ ...DEFAULT_SETTINGS }));
    backButton.addEventListener('click', () => {
      if (stepIndex > 0) stepIndex -= 1;
      render();
    });
    nextButton.addEventListener('click', () => {
      if (stepIndex < 4) {
        stepIndex += 1;
        render();
      } else {
        finish(draft);
      }
    });
    document.body.appendChild(overlay);
    render();
  }

  function settingRow(id, title, description) {
    return `
      <label class="dy-set-setting">
        <span class="dy-set-setting-copy"><strong>${title}</strong><span>${description}</span></span>
        <input type="checkbox" id="${id}">
      </label>
    `;
  }

  function legacyOpenSettings(initialPage = 'general') {
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', () => openSettings(initialPage), { once: true });
      return;
    }
    if (panel) {
      panel.dispatchEvent(new CustomEvent('dy-settings:page', { detail: initialPage }));
      return;
    }

    const overlay = document.createElement('div');
    overlay.id = 'dy-local-blocker-overlay';
    overlay.innerHTML = `
      <section id="dy-local-blocker-panel" role="dialog" aria-modal="true" aria-labelledby="dy-settings-title">
        <header class="dy-lb-header">
          <div>
            <div class="dy-lb-title" id="dy-settings-title">${SCRIPT_NAME}</div>
            <div class="dy-lb-subtitle">v${SCRIPT_VERSION}</div>
          </div>
        </header>
        <div class="dy-set-shell">
          <nav class="dy-set-nav" role="tablist" aria-label="设置分类">
            <div class="dy-set-nav-pages">
              <button type="button" role="tab" data-page="general">常规</button>
              <button type="button" role="tab" data-page="live">直播</button>
              <button type="button" role="tab" data-page="video">视频</button>
              <button type="button" role="tab" data-page="about">关于</button>
            </div>
          </nav>
          <main class="dy-set-content">
            <section class="dy-set-page" data-section="general">
              <div class="dy-set-page-head">
                <h2>常规</h2>
                <p>控制设置入口、设置向导和全部恢复。</p>
              </div>
              <div class="dy-set-section">
                <div class="dy-set-section-title">快捷入口</div>
                ${settingRow('dy-set-show-settings-button', '显示右下角设置按钮', '关闭后仍可从 Tampermonkey 菜单中的「设置」进入。')}
              </div>
              <div class="dy-set-section">
                <div class="dy-set-section-title">设置操作</div>
                <div class="dy-set-action-row">
                  <span>分别配置直播页面与普通视频页面。</span>
                  <button class="dy-lb-btn dy-replay-onboarding" type="button">打开向导</button>
                </div>
                <div class="dy-set-action-row">
                  <span>取消全部直播与视频处理，恢复哔哩哔哩原有功能。</span>
                  <button class="dy-lb-btn dy-danger dy-restore-all" type="button">恢复全部</button>
                </div>
              </div>
            </section>
            <section class="dy-set-page" data-section="live">
              <div class="dy-set-page-head">
                <h2>直播</h2>
                <p>控制直播间侧栏、礼物功能、播放器布局与自动画质。</p>
              </div>
              <div class="dy-set-section">
                <div class="dy-set-section-title">直播间侧栏</div>
                ${settingRow('dy-set-hide-chat', '隐藏右侧聊天区', '隐藏直播评论、聊天消息及其侧栏容器。')}
              </div>
              <div class="dy-set-section">
                <div class="dy-set-section-title">礼物功能</div>
                ${settingRow('dy-set-hide-gift-bar', '隐藏礼物栏', '隐藏礼物操作区及播放器下方礼物栏。')}
                ${settingRow('dy-set-hide-gift-effects', '隐藏礼物特效与入口', '隐藏礼物动画、礼物气泡、心愿卡和播放器礼物按钮。')}
              </div>
              <div class="dy-set-section">
                <div class="dy-set-section-title">播放器布局</div>
                ${settingRow('dy-set-center-player', '播放器水平居中', '聊天区隐藏时水平居中；聊天区显示时保留原生排列。')}
              </div>
              <div class="dy-set-section">
                <div class="dy-set-section-title">画质</div>
                ${settingRow('dy-set-auto-quality', '自动选择最高可用画质', '进入或切换直播间后，选择画质菜单最高档，优先原画高帧率。')}
              </div>
            </section>
            <section class="dy-set-page" data-section="video">
              <div class="dy-set-page-head">
                <h2>视频</h2>
                <p>控制普通视频页的评论、右侧弹幕列表和播放器弹幕开关。</p>
              </div>
              <div class="dy-set-section">
                <div class="dy-set-section-title">页面内容</div>
                ${settingRow('dy-set-video-hide-comments', '隐藏评论区', '完全隐藏普通视频下方的评论区。')}
                ${settingRow('dy-set-video-hide-danmaku-list', '隐藏右侧弹幕列表', '隐藏播放器右侧的弹幕列表容器。')}
              </div>
              <div class="dy-set-section">
                <div class="dy-set-section-title">播放器弹幕</div>
                ${settingRow('dy-set-video-lock-danmaku-off', '默认永久关闭弹幕', '保持播放器弹幕关闭并将开关置灰；取消后恢复原生开关。')}
              </div>
            </section>
            <section class="dy-set-page" data-section="about">
              <section class="dy-about-hero">
                <div class="dy-about-eyebrow">PYNSEQ FOR BILIBILI</div>
                <h3>
                  <a class="dy-about-title-link" href="${GITHUB_URL}" target="_blank" rel="noopener">
                    <span>${SCRIPT_NAME}</span>
                  </a>
                </h3>
                <p>分别净化哔哩哔哩直播与普通视频页面，同时保留每一项功能的恢复能力。</p>
                <span class="dy-about-version">v${SCRIPT_VERSION}</span>
                <span class="dy-about-version">MIT License</span>
              </section>
              <div class="dy-about-grid">
                <section class="dy-about-card">
                  <h3>Star 提醒</h3>
                  <p>采用 1、2、3、5、8、13、21 天的斐波那契节奏，之后每 21 天提醒一次。</p>
                  <div class="dy-star-status"></div>
                  <div class="dy-about-card-actions">
                    <button class="dy-lb-btn dy-star-toggle" type="button"></button>
                  </div>
                </section>
                <section class="dy-about-card">
                  <h3>支持项目</h3>
                  <p>在 GitHub 为项目点亮 Star，或通过 Buy Me a Coffee 支持后续维护。</p>
                  <div class="dy-about-card-actions dy-support-actions">
                    <a class="dy-support-link dy-support-github" href="${GITHUB_URL}" target="_blank" rel="noopener">
                      <span class="dy-support-icon" aria-hidden="true">${githubIconMarkup()}</span>
                      <span class="dy-support-link-copy">
                        <strong>DanielZenFlow</strong>
                        <span>为 Pynseq for BiliBili 点亮一颗 Star</span>
                      </span>
                      <span class="dy-support-link-action">打开 GitHub</span>
                    </a>
                    <a class="dy-support-link dy-support-bmc" href="${BUY_ME_A_COFFEE_URL}" target="_blank" rel="noopener">
                      ${coffeeIconMarkup()}
                      <span class="dy-support-link-copy">
                        <strong>Buy me a coffee</strong>
                        <span>DanielZenFlow</span>
                      </span>
                      <span class="dy-support-link-action">打开链接</span>
                    </a>
                  </div>
                </section>
              </div>
            </section>
          </main>
        </div>
        <footer class="dy-set-footer">
          <a class="dy-set-author" href="${GITHUB_URL}" target="_blank" rel="noopener" aria-label="DanielZenFlow 的 GitHub 项目">
            ${githubIconMarkup()}
            <span>DanielZenFlow</span>
          </a>
          <div class="dy-set-footer-actions">
            <button class="dy-lb-btn dy-cancel" type="button">取消</button>
            <button class="dy-lb-btn dy-primary dy-save" type="button">保存设置</button>
          </div>
        </footer>
      </section>
    `;

    panel = overlay;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', guardTrustedUiEvent, true);
    let escHandler = null;
    const close = () => {
      if (escHandler) document.removeEventListener('keydown', escHandler, true);
      overlay.remove();
      panel = null;
    };
    const switchPage = (pageName) => {
      const requestedPage = pageName === 'cleanup' || pageName === 'playback' ? 'live' : pageName;
      const validPage = ['general', 'live', 'video', 'about'].includes(requestedPage) ? requestedPage : 'general';
      for (const button of overlay.querySelectorAll('.dy-set-nav [data-page]')) {
        const active = button.getAttribute('data-page') === validPage;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-selected', String(active));
      }
      for (const section of overlay.querySelectorAll('.dy-set-page')) {
        section.classList.toggle('is-active', section.getAttribute('data-section') === validPage);
      }
      if (validPage === 'about') renderStarReminderStatus();
    };

      const fields = {
        showSettingsButton: overlay.querySelector('#dy-set-show-settings-button'),
        hideChat: overlay.querySelector('#dy-set-hide-chat'),
        hideGiftBar: overlay.querySelector('#dy-set-hide-gift-bar'),
        hideGiftEffects: overlay.querySelector('#dy-set-hide-gift-effects'),
        centerPlayer: overlay.querySelector('#dy-set-center-player'),
        autoHighestQuality: overlay.querySelector('#dy-set-auto-quality'),
        videoHideComments: overlay.querySelector('#dy-set-video-hide-comments'),
        videoHideDanmakuList: overlay.querySelector('#dy-set-video-hide-danmaku-list'),
        videoLockDanmakuOff: overlay.querySelector('#dy-set-video-lock-danmaku-off'),
      };
    for (const key of Object.keys(fields)) fields[key].checked = Boolean(settings[key]);

    overlay.addEventListener('click', (event) => { if (event.target === overlay) close(); });
    overlay.querySelector('.dy-cancel').addEventListener('click', close);
    for (const button of overlay.querySelectorAll('.dy-set-nav [data-page]')) {
      button.addEventListener('click', () => switchPage(button.getAttribute('data-page')));
    }
    overlay.querySelector('.dy-replay-onboarding').addEventListener('click', () => {
      close();
      openOnboarding({ force: true });
    });
    overlay.querySelector('.dy-restore-all').addEventListener('click', () => {
      for (const key of ['hideChat', 'hideGiftBar', 'hideGiftEffects', 'centerPlayer', 'autoHighestQuality', 'videoHideComments', 'videoHideDanmakuList', 'videoLockDanmakuOff']) {
        fields[key].checked = false;
      }
      toast('已选择恢复全部；保存设置后生效');
    });
    overlay.querySelector('.dy-save').addEventListener('click', () => {
      saveSettings({
        showSettingsButton: fields.showSettingsButton.checked,
        hideChat: fields.hideChat.checked,
        hideGiftBar: fields.hideGiftBar.checked,
        hideGiftEffects: fields.hideGiftEffects.checked,
        centerPlayer: fields.centerPlayer.checked,
        autoHighestQuality: fields.autoHighestQuality.checked,
        videoHideComments: fields.videoHideComments.checked,
        videoHideDanmakuList: fields.videoHideDanmakuList.checked,
        videoLockDanmakuOff: fields.videoLockDanmakuOff.checked,
      });
      close();
      toast('设置已保存并即时应用');
    });
    overlay.querySelector('.dy-set-author').addEventListener('click', (event) => {
      event.preventDefault();
      openGitHub();
    });
    overlay.querySelector('.dy-about-title-link').addEventListener('click', (event) => {
      event.preventDefault();
      openGitHub();
    });
    overlay.querySelector('.dy-support-github').addEventListener('click', (event) => {
      event.preventDefault();
      openGitHub();
    });
    overlay.querySelector('.dy-support-bmc').addEventListener('click', (event) => {
      event.preventDefault();
      openBuyMeACoffee();
    });
    overlay.querySelector('.dy-star-toggle').addEventListener('click', toggleStarReminder);
    escHandler = (event) => {
      if (event.key === 'Escape' && panel === overlay) close();
    };
    document.addEventListener('keydown', escHandler, true);
    overlay.addEventListener('dy-settings:page', (event) => switchPage(event.detail));
    switchPage(initialPage);
  }

  function guardTrustedUiEvent(event) {
    if (event.isTrusted) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  function legacyToast(message) {
    if (!document.body) return;
    let element = document.getElementById('dy-local-blocker-toast');
    if (!element) {
      element = document.createElement('div');
      element.id = 'dy-local-blocker-toast';
      document.body.appendChild(element);
    }
    element.textContent = String(message);
    element.classList.add('dy-show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => element?.classList.remove('dy-show'), 2400);
  }

  function launcherIconMarkup(iconName = settings.launcherIcon) {
    const normalized = iconName === 'gear' ? 'gear' : 'sliders';
    return normalized === 'sliders'
      ? LAUNCHER_ICONS.sliders.replace('<svg ', '<svg class="wbset-sliders-icon" ')
      : LAUNCHER_ICONS.gear;
  }

  function buyMeACoffeeIconMarkup() {
    return `<span class="wbset-support-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path fill="currentColor" d="M5 3h12a1 1 0 0 1 1 1v2h1a4 4 0 0 1 0 8h-1.35A7 7 0 0 1 11 19H9a7 7 0 0 1-7-7V6h14V5H5V3Zm13 5v4h1a2 2 0 0 0 0-4h-1ZM4 8v4a5 5 0 0 0 5 5h2a5 5 0 0 0 5-5V8H4Zm2.8 2.1c.7-.65 1.75-.5 2.2.2.45-.7 1.5-.85 2.2-.2.8.75.55 2-.2 2.7L9 14.5l-2-1.7c-.75-.7-1-1.95-.2-2.7ZM3 21h16v2H3v-2Z"/></svg></span>`;
  }

  function showStarReminder(stage) {
    if (!IS_TOP_FRAME || !document.body || document.querySelector('.wbset-star-overlay')) return;
    ensurePixelPerfectStyles();
    document.querySelector('.dy-star-overlay')?.remove();
    const overlay = document.createElement('div');
    overlay.className = 'wbset-star-overlay';
    overlay.innerHTML = `
      <section class="wbset-star-card" role="dialog" aria-modal="true" aria-labelledby="wbset-star-dialog-title">
        <div class="wbset-about-eyebrow">支持项目</div>
        <h2 id="wbset-star-dialog-title">给 Pynseq 一颗 Star</h2>
        <p>GitHub Star 提醒按 1、2、3、5、8、13、21 天递增，之后每 21 天显示一次，也可永久关闭。</p>
        <div class="wbset-star-actions">
          <button class="wbset-btn2 ghost" type="button" data-star-action="later">稍后提醒</button>
          <button class="wbset-btn2 ghost" type="button" data-star-action="never">不再提醒</button>
          <button class="wbset-btn2 primary" type="button" data-star-action="open">打开 GitHub</button>
        </div>
      </section>`;
    overlay.addEventListener('click', (event) => {
      if (!event.isTrusted) return;
      const action = event.target.closest('[data-star-action]')?.getAttribute('data-star-action');
      if (!action) return;
      if (action === 'never') {
        GM_setValue(STAR_REMINDER_DISABLED_KEY, true);
        toast('已关闭 GitHub Star 提醒');
      } else {
        advanceStarReminder(stage);
        if (action === 'open') openGitHub();
      }
      overlay.remove();
    });
    document.body.appendChild(overlay);
  }

  function syncSettingsButton() {
    if (!IS_TOP_FRAME || !document.documentElement) return;
    document.getElementById(SETTINGS_BUTTON_ID)?.remove();
    const existing = document.querySelector('.wbset-btn');
    if (!settings.showSettingsButton) {
      existing?.remove();
      return;
    }

    const button = existing || document.createElement('button');
    button.className = 'wbset-btn';
    button.type = 'button';
    button.innerHTML = launcherIconMarkup();
    button.title = `${SCRIPT_NAME} 设置`;
    button.setAttribute('aria-label', `打开 ${SCRIPT_NAME} 设置`);
    if (!existing) {
      button.addEventListener('click', (event) => {
        if (!event.isTrusted) return;
        openSettings('general');
      });
      document.documentElement.appendChild(button);
    }
  }

  function renderStarReminderStatus() {
    if (!panel) return;
    const disabled = Boolean(GM_getValue(STAR_REMINDER_DISABLED_KEY, false));
    const status = panel.querySelector('#wbset-star-status');
    const button = panel.querySelector('#wbset-star-toggle');
    if (status) status.textContent = disabled ? 'Star 提醒已关闭' : 'Star 提醒已开启';
    if (button) button.textContent = disabled ? '重新开启提醒' : '关闭提醒';
  }

  function openOnboarding({ force = false } = {}) {
    if (!IS_TOP_FRAME) return;
    ensurePixelPerfectStyles();
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', () => openOnboarding({ force }), { once: true });
      return;
    }
    if (!force && Boolean(GM_getValue(ONBOARDING_DONE_KEY, false))) return;
    if (document.querySelector('#wbset-onboarding-overlay')) return;

    const draft = { ...settings };
    let stepIndex = 0;
    const overlay = document.createElement('div');
    overlay.id = 'wbset-onboarding-overlay';
    overlay.innerHTML = `
      <section class="wbset-onboard-card" role="dialog" aria-modal="true" aria-labelledby="wbset-onboard-title">
        <header class="wbset-onboard-top">
          <div class="wbset-onboard-progress" aria-label="向导进度"><span></span><span></span><span></span><span></span><span></span></div>
          <button class="wbset-onboard-skip" type="button">使用默认设置</button>
        </header>
        <div class="wbset-onboard-body"></div>
        <footer class="wbset-onboard-footer">
          <span class="wbset-onboard-step-label"></span>
          <div class="wbset-onboard-actions">
            <button class="wbset-onboard-button wbset-onboard-back" type="button">上一步</button>
            <button class="wbset-onboard-button primary wbset-onboard-next" type="button">继续</button>
          </div>
        </footer>
      </section>
    `;

    const body = overlay.querySelector('.wbset-onboard-body');
    const backButton = overlay.querySelector('.wbset-onboard-back');
    const nextButton = overlay.querySelector('.wbset-onboard-next');
    const stepLabel = overlay.querySelector('.wbset-onboard-step-label');

    const finish = (nextSettings) => {
      applyRuntimeSettings(nextSettings, { persist: true, broadcast: true });
      GM_setValue(ONBOARDING_DONE_KEY, true);
      overlay.remove();
      toast('设置已保存并即时生效');
      checkStarReminder();
    };

    const bindDraftInputs = () => {
      body.querySelectorAll('[data-wbset-setting]').forEach((input) => {
        const key = input.getAttribute('data-wbset-setting');
        input.checked = Boolean(draft[key]);
        input.addEventListener('change', (event) => {
          if (!event.isTrusted) return;
          draft[key] = input.checked;
        });
      });
    };

    const render = () => {
      overlay.querySelector('.wbset-onboard-card').setAttribute('data-step', String(stepIndex));
      overlay.querySelectorAll('.wbset-onboard-progress span').forEach((item, index) => {
        item.classList.toggle('is-active', index <= stepIndex);
      });
      stepLabel.textContent = `${stepIndex + 1} / 5`;
      backButton.hidden = stepIndex === 0;
      nextButton.textContent = stepIndex === 4 ? '开始使用' : '继续';

      if (stepIndex === 0) {
        body.innerHTML = `
          <div class="wbset-onboard-step">
            <div class="wbset-onboard-kicker">设置向导</div>
            <h1 id="wbset-onboard-title">屏其不欲见者，复其应有之序。</h1>
            <p>分别净化直播与普通视频页面；直播控制聊天、礼物、布局和画质，视频控制评论区、弹幕列表及弹幕开关。</p>
          </div>`;
      } else if (stepIndex === 1) {
        body.innerHTML = `
          <div class="wbset-onboard-step">
            <div class="wbset-onboard-kicker">快捷入口</div>
            <h1 id="wbset-onboard-title">选择设置入口</h1>
            <p>各项功能均由自己的开关独立控制；右下角按钮仅负责打开设置。</p>
            <div class="wbset-onboard-options">
              <label class="wbset-onboard-option"><span class="wbset-onboard-option-copy"><strong>显示右下角设置按钮</strong><span>在页面右下角保留随时打开设置的入口。</span></span><input type="checkbox" data-wbset-setting="showSettingsButton"></label>
            </div>
          </div>`;
        bindDraftInputs();
      } else if (stepIndex === 2) {
        body.innerHTML = `
          <div class="wbset-onboard-step">
            <div class="wbset-onboard-kicker">净化范围</div>
            <h1 id="wbset-onboard-title">选择需要精简的功能</h1>
            <p>每种内容都可独立开启或关闭；取消勾选后，对应内容会在当前页面无刷新恢复。</p>
            <div class="wbset-onboard-options is-grid">
              <label class="wbset-onboard-option"><span class="wbset-onboard-option-copy"><strong>右侧聊天区</strong><span>直播评论与聊天侧栏。</span></span><input type="checkbox" data-wbset-setting="hideChat"></label>
              <label class="wbset-onboard-option"><span class="wbset-onboard-option-copy"><strong>礼物栏</strong><span>播放器下方礼物操作区。</span></span><input type="checkbox" data-wbset-setting="hideGiftBar"></label>
              <label class="wbset-onboard-option"><span class="wbset-onboard-option-copy"><strong>礼物特效</strong><span>礼物动画、气泡和心愿入口。</span></span><input type="checkbox" data-wbset-setting="hideGiftEffects"></label>
              <label class="wbset-onboard-option"><span class="wbset-onboard-option-copy"><strong>播放器居中</strong><span>聊天区隐藏时水平居中；聊天区显示时保留原生排列。</span></span><input type="checkbox" data-wbset-setting="centerPlayer"></label>
              <label class="wbset-onboard-option"><span class="wbset-onboard-option-copy"><strong>自动最高画质</strong><span>选择画质菜单最高档，优先原画高帧率。</span></span><input type="checkbox" data-wbset-setting="autoHighestQuality"></label>
              <label class="wbset-onboard-option"><span class="wbset-onboard-option-copy"><strong>视频评论区</strong><span>隐藏普通视频下方的完整评论区。</span></span><input type="checkbox" data-wbset-setting="videoHideComments"></label>
              <label class="wbset-onboard-option"><span class="wbset-onboard-option-copy"><strong>视频弹幕列表</strong><span>隐藏普通视频右侧的弹幕列表。</span></span><input type="checkbox" data-wbset-setting="videoHideDanmakuList"></label>
              <label class="wbset-onboard-option"><span class="wbset-onboard-option-copy"><strong>关闭视频弹幕</strong><span>保持播放器弹幕关闭并将开关置灰。</span></span><input type="checkbox" data-wbset-setting="videoLockDanmakuOff"></label>
            </div>
          </div>`;
        bindDraftInputs();
      } else if (stepIndex === 3) {
        const liveCount = [draft.hideChat, draft.hideGiftBar, draft.hideGiftEffects, draft.centerPlayer, draft.autoHighestQuality].filter(Boolean).length;
        const videoCount = [draft.videoHideComments, draft.videoHideDanmakuList, draft.videoLockDanmakuOff].filter(Boolean).length;
        body.innerHTML = `
          <div class="wbset-onboard-step">
            <div class="wbset-onboard-kicker">确认设置</div>
            <h1 id="wbset-onboard-title">检查当前选项</h1>
            <p>完成后立即应用；所有选项之后仍可在脚本设置中修改。</p>
            <div class="wbset-onboard-summary">
              <div><span>快捷设置按钮</span><strong>${draft.showSettingsButton ? '显示' : '隐藏'}</strong></div>
              <div><span>直播</span><strong>${liveCount} / 5 开启</strong></div>
              <div><span>视频</span><strong>${videoCount} / 3 开启</strong></div>
            </div>
          </div>`;
      } else {
        body.innerHTML = `
          <div class="wbset-onboard-step">
            <div class="wbset-onboard-kicker">支持项目</div>
            <h1 id="wbset-onboard-title">让屏序继续生长</h1>
            <p>欢迎为项目点亮一颗 Star，或通过 Buy Me a Coffee 支持后续维护。</p>
            <div class="wbset-onboard-supports">
              <button class="wbset-onboard-link wbset-onboard-github" type="button">${githubIconMarkup()}<span class="wbset-onboard-link-copy"><strong>DanielZenFlow</strong><span>打开 Pynseq for BiliBili 的 GitHub 项目页</span></span><span class="wbset-onboard-link-action">打开 GitHub</span></button>
              <button class="wbset-onboard-link wbset-onboard-bmc" type="button">${buyMeACoffeeIconMarkup()}<span class="wbset-onboard-link-copy"><strong>Buy me a coffee</strong><span>打开 DanielZenFlow 的 Buy Me a Coffee 页面</span></span><span class="wbset-onboard-link-action">打开链接</span></button>
            </div>
          </div>`;
        body.querySelector('.wbset-onboard-github')?.addEventListener('click', (event) => { if (event.isTrusted) openGitHub(); });
        body.querySelector('.wbset-onboard-bmc')?.addEventListener('click', (event) => { if (event.isTrusted) openBuyMeACoffee(); });
      }
    };

    overlay.querySelector('.wbset-onboard-skip').addEventListener('click', (event) => {
      if (!event.isTrusted) return;
      finish({ ...DEFAULT_SETTINGS });
    });
    backButton.addEventListener('click', (event) => {
      if (!event.isTrusted) return;
      if (stepIndex > 0) stepIndex -= 1;
      render();
    });
    nextButton.addEventListener('click', (event) => {
      if (!event.isTrusted) return;
      if (stepIndex < 4) {
        stepIndex += 1;
        render();
      } else {
        finish(draft);
      }
    });
    document.body.appendChild(overlay);
    render();
  }

  function wbSettingRow(id, title, description) {
    return `<label class="wbset-setting"><span class="wbset-setting-copy"><strong>${title}</strong><span>${description}</span></span><input type="checkbox" id="${id}"></label>`;
  }

  function wbIconChoice(value, title, description) {
    return `
      <label class="wbset-setting">
        <span class="wbset-icon-copy">
          <span class="wbset-icon-preview" aria-hidden="true">${launcherIconMarkup(value)}</span>
          <span class="wbset-setting-copy"><strong>${title}</strong><span>${description}</span></span>
        </span>
        <input type="radio" name="wbset-launcher-icon" value="${value}">
      </label>`;
  }

  function openSettings(initialPage = 'general') {
    if (!IS_TOP_FRAME) return;
    ensurePixelPerfectStyles();
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', () => openSettings(initialPage), { once: true });
      return;
    }

    let settingsPanel = document.querySelector('.wbset-panel');
    if (!settingsPanel) {
      settingsPanel = document.createElement('div');
      settingsPanel.className = 'wbset-panel';
      settingsPanel.innerHTML = `
        <div class="wbset-card" role="dialog" aria-modal="true" aria-labelledby="wbset-dialog-title">
          <div class="wbset-hdr"><div class="wbset-title"><strong id="wbset-dialog-title">${SCRIPT_NAME}</strong><span class="wbset-version">v${SCRIPT_VERSION}</span></div></div>
          <div class="wbset-shell">
            <nav class="wbset-nav" role="tablist" aria-label="设置分类">
              <div class="wbset-nav-pages">
                <button type="button" role="tab" data-wbset-page="general">常规</button>
                <button type="button" role="tab" data-wbset-page="live">直播</button>
                <button type="button" role="tab" data-wbset-page="video">视频</button>
                <button type="button" role="tab" data-wbset-page="about">关于</button>
              </div>
            </nav>
            <div class="wbset-content">
              <section class="wbset-page" role="tabpanel" data-wbset-section="general">
                <div class="wbset-page-head"><h3>常规</h3><p>控制设置入口、按钮外观和全部恢复。</p></div>
                <div class="wbset-sec">
                  <div class="wbset-sec-title">设置向导</div>
                  <div class="wbset-action-row"><span>分别配置直播页面与普通视频页面。</span><button class="wbset-btn2" id="wbset-open-onboarding" type="button">打开</button></div>
                </div>
                <div class="wbset-sec"><div class="wbset-sec-title">快捷入口</div>${wbSettingRow('wbset-show-settings-button', '显示右下角设置按钮', '关闭后仍可从 Tampermonkey 菜单中的「设置」进入。')}</div>
                <div class="wbset-sec">
                  <div class="wbset-sec-title">设置按钮图标</div>
                  ${wbIconChoice('sliders', '滑杆图标', '三行滑杆形设置图标。')}
                  ${wbIconChoice('gear', '齿轮图标', '圆形齿轮设置图标。')}
                </div>
                <div class="wbset-sec">
                  <div class="wbset-sec-title">恢复</div>
                  <div class="wbset-action-row"><span>取消全部直播与视频处理；保存后立即恢复原始页面。</span><button class="wbset-btn2 danger" id="wbset-restore-all" type="button">恢复全部</button></div>
                </div>
              </section>
              <section class="wbset-page" role="tabpanel" data-wbset-section="live">
                <div class="wbset-page-head"><h3>直播</h3><p>控制直播间侧栏、礼物功能、播放器布局与自动画质。</p></div>
                <div class="wbset-sec"><div class="wbset-sec-title">直播间侧栏</div>${wbSettingRow('wbset-hide-chat', '隐藏右侧聊天区', '隐藏直播评论、聊天消息及其侧栏容器。')}</div>
                <div class="wbset-sec"><div class="wbset-sec-title">礼物功能</div>${wbSettingRow('wbset-hide-gift-bar', '隐藏礼物栏', '隐藏礼物操作区及播放器下方礼物栏。')}${wbSettingRow('wbset-hide-gift-effects', '隐藏礼物特效与入口', '隐藏礼物动画、气泡、心愿卡和播放器礼物按钮。')}</div>
                <div class="wbset-sec"><div class="wbset-sec-title">播放器布局</div>${wbSettingRow('wbset-center-player', '播放器水平居中', '聊天区隐藏时水平居中；聊天区显示时保留原生排列。')}</div>
                <div class="wbset-sec"><div class="wbset-sec-title">画质</div>${wbSettingRow('wbset-auto-quality', '自动选择最高可用画质', '进入或切换直播间后，选择画质菜单最高档，优先原画高帧率。')}</div>
              </section>
              <section class="wbset-page" role="tabpanel" data-wbset-section="video">
                <div class="wbset-page-head"><h3>视频</h3><p>控制普通视频页的评论、右侧弹幕列表和播放器弹幕开关。</p></div>
                <div class="wbset-sec"><div class="wbset-sec-title">页面内容</div>${wbSettingRow('wbset-video-hide-comments', '隐藏评论区', '完全隐藏普通视频下方的评论区。')}${wbSettingRow('wbset-video-hide-danmaku-list', '隐藏右侧弹幕列表', '隐藏播放器右侧的弹幕列表容器。')}</div>
                <div class="wbset-sec"><div class="wbset-sec-title">播放器弹幕</div>${wbSettingRow('wbset-video-lock-danmaku-off', '默认永久关闭弹幕', '保持播放器弹幕关闭并将开关置灰；取消后恢复原生开关。')}</div>
              </section>
              <section class="wbset-page" role="tabpanel" data-wbset-section="about">
                <section class="wbset-about-hero">
                  <div class="wbset-about-eyebrow">PYNSEQ FOR BILIBILI</div>
                  <h3><a class="wbset-about-title-link" href="${GITHUB_URL}" target="_blank" rel="noopener">${SCRIPT_NAME}</a></h3>
                  <p>分别净化哔哩哔哩直播与普通视频页面，同时保留每一项功能的恢复能力。</p>
                  <span class="wbset-about-version">v${SCRIPT_VERSION}</span><span class="wbset-about-version">MIT License</span>
                </section>
                <div class="wbset-about-grid">
                  <section class="wbset-about-card"><h3>Star 提醒</h3><p>采用 1、2、3、5、8、13、21 天的斐波那契节奏，之后每 21 天提醒一次。</p><div class="wbset-star-status" id="wbset-star-status"></div><div class="wbset-about-card-actions"><button class="wbset-btn2" id="wbset-star-toggle" type="button"></button></div></section>
                  <section class="wbset-about-card"><h3>支持项目</h3><p>在 GitHub 为项目点亮 Star，或通过 Buy Me a Coffee 支持后续维护。</p><div class="wbset-about-card-actions wbset-support-actions">
                    <a class="wbset-support-link wbset-support-github" href="${GITHUB_URL}" target="_blank" rel="noopener"><span class="wbset-support-icon" aria-hidden="true">${githubIconMarkup()}</span><span class="wbset-support-link-copy"><strong>DanielZenFlow</strong><span>为 Pynseq for BiliBili 点亮一颗 Star</span></span><span class="wbset-support-link-action">打开 GitHub</span></a>
                    <a class="wbset-support-link wbset-support-bmc" href="${BUY_ME_A_COFFEE_URL}" target="_blank" rel="noopener">${buyMeACoffeeIconMarkup()}<span class="wbset-support-link-copy"><strong>Buy me a coffee</strong><span>DanielZenFlow</span></span><span class="wbset-support-link-action">打开链接</span></a>
                  </div></section>
                </div>
              </section>
            </div>
          </div>
          <div class="wbset-ftr">
            <a class="wbset-author" href="${GITHUB_URL}" target="_blank" rel="noopener">${githubIconMarkup()}<span>DanielZenFlow</span></a>
            <div class="wbset-footer-actions"><button class="wbset-btn2 ghost" id="wbset-cancel" type="button">取消</button><button class="wbset-btn2 primary" id="wbset-save" type="button">保存设置</button></div>
          </div>
        </div>`;
      document.body.appendChild(settingsPanel);

      const closePanel = () => { settingsPanel.style.display = 'none'; };
      const fields = {
        showSettingsButton: settingsPanel.querySelector('#wbset-show-settings-button'),
        hideChat: settingsPanel.querySelector('#wbset-hide-chat'),
        hideGiftBar: settingsPanel.querySelector('#wbset-hide-gift-bar'),
        hideGiftEffects: settingsPanel.querySelector('#wbset-hide-gift-effects'),
        centerPlayer: settingsPanel.querySelector('#wbset-center-player'),
        autoHighestQuality: settingsPanel.querySelector('#wbset-auto-quality'),
        videoHideComments: settingsPanel.querySelector('#wbset-video-hide-comments'),
        videoHideDanmakuList: settingsPanel.querySelector('#wbset-video-hide-danmaku-list'),
        videoLockDanmakuOff: settingsPanel.querySelector('#wbset-video-lock-danmaku-off'),
      };
      const refreshUI = () => {
        Object.keys(fields).forEach((key) => { fields[key].checked = Boolean(settings[key]); });
        const iconRadio = settingsPanel.querySelector(`input[name="wbset-launcher-icon"][value="${settings.launcherIcon}"]`);
        if (iconRadio) iconRadio.checked = true;
      };
      const setActivePage = (pageName) => {
        const requestedPage = pageName === 'cleanup' || pageName === 'playback' ? 'live' : pageName;
        const validPage = ['general', 'live', 'video', 'about'].includes(requestedPage) ? requestedPage : 'general';
        settingsPanel.querySelectorAll('[data-wbset-page]').forEach((button) => {
          const active = button.getAttribute('data-wbset-page') === validPage;
          button.classList.toggle('is-active', active);
          button.setAttribute('aria-selected', String(active));
        });
        settingsPanel.querySelectorAll('[data-wbset-section]').forEach((section) => {
          section.classList.toggle('is-active', section.getAttribute('data-wbset-section') === validPage);
        });
        if (validPage === 'about') renderStarReminderStatus();
      };

      const nav = settingsPanel.querySelector('.wbset-nav');
      nav.addEventListener('click', (event) => {
        const button = event.target.closest('[data-wbset-page]');
        if (button) setActivePage(button.getAttribute('data-wbset-page'));
      });
      nav.addEventListener('keydown', (event) => {
        if (!['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(event.key)) return;
        const buttons = [...nav.querySelectorAll('[data-wbset-page]')];
        const currentIndex = buttons.indexOf(document.activeElement);
        if (currentIndex < 0) return;
        event.preventDefault();
        const direction = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1;
        buttons[(currentIndex + direction + buttons.length) % buttons.length].focus();
      });
      settingsPanel.querySelector('#wbset-open-onboarding').addEventListener('click', (event) => {
        if (!event.isTrusted) return;
        closePanel();
        openOnboarding({ force: true });
      });
      settingsPanel.querySelector('#wbset-restore-all').addEventListener('click', (event) => {
        if (!event.isTrusted) return;
        for (const key of ['hideChat', 'hideGiftBar', 'hideGiftEffects', 'centerPlayer', 'autoHighestQuality', 'videoHideComments', 'videoHideDanmakuList', 'videoLockDanmakuOff']) fields[key].checked = false;
        toast('已选择恢复全部；保存设置后立即生效');
      });
      settingsPanel.querySelector('#wbset-save').addEventListener('click', (event) => {
        if (!event.isTrusted) return;
        const selectedIcon = settingsPanel.querySelector('input[name="wbset-launcher-icon"]:checked')?.value || 'sliders';
        applyRuntimeSettings({
          showSettingsButton: fields.showSettingsButton.checked,
          hideChat: fields.hideChat.checked,
          hideGiftBar: fields.hideGiftBar.checked,
          hideGiftEffects: fields.hideGiftEffects.checked,
          centerPlayer: fields.centerPlayer.checked,
          autoHighestQuality: fields.autoHighestQuality.checked,
          videoHideComments: fields.videoHideComments.checked,
          videoHideDanmakuList: fields.videoHideDanmakuList.checked,
          videoLockDanmakuOff: fields.videoLockDanmakuOff.checked,
          launcherIcon: selectedIcon,
        }, { persist: true, broadcast: true });
        closePanel();
        toast('设置已保存并即时生效');
      });
      settingsPanel.querySelector('#wbset-cancel').addEventListener('click', closePanel);
      settingsPanel.querySelector('#wbset-star-toggle').addEventListener('click', (event) => { if (event.isTrusted) toggleStarReminder(); });
      settingsPanel.addEventListener('click', (event) => { if (event.target === settingsPanel) closePanel(); });
      settingsPanel.addEventListener('keydown', (event) => { if (event.key === 'Escape') closePanel(); });
      for (const [selector, handler] of [['.wbset-author', openGitHub], ['.wbset-about-title-link', openGitHub], ['.wbset-support-github', openGitHub], ['.wbset-support-bmc', openBuyMeACoffee]]) {
        settingsPanel.querySelector(selector)?.addEventListener('click', (event) => {
          if (!event.isTrusted) return;
          event.preventDefault();
          handler();
        });
      }
      settingsPanel.addEventListener('wbset:open', (event) => {
        refreshUI();
        setActivePage(event.detail || 'general');
      });
    }

    panel = settingsPanel;
    settingsPanel.style.display = 'flex';
    settingsPanel.dispatchEvent(new CustomEvent('wbset:open', { detail: initialPage }));
  }

  function toast(message, options = {}) {
    if (!IS_TOP_FRAME || !document.documentElement) return;
    ensurePixelPerfectStyles();
    let element = document.getElementById('wb-retro-toast');
    if (!element) {
      element = document.createElement('div');
      element.id = 'wb-retro-toast';
      (document.body || document.documentElement).appendChild(element);
    }
    element.textContent = String(message || '');
    element.setAttribute('role', options.type === 'error' ? 'alert' : 'status');
    element.classList.add('is-visible');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => element?.classList.remove('is-visible'), Math.max(1500, Number(options.duration) || 2400));
  }

  function ensurePixelPerfectStyles() {
    if (document.getElementById('wbset-style')) return;
    const style = document.createElement('style');
    style.id = 'wbset-style';
    style.textContent = `
      .wbset-btn{position:fixed;right:24px;bottom:24px;z-index:999999;width:46px;height:46px;display:grid;place-items:center;padding:0;border:1px solid rgba(0,0,0,.1);border-radius:50%;background:rgba(255,255,255,.94);color:#252525;cursor:pointer;box-shadow:0 8px 26px rgba(0,0,0,.18);backdrop-filter:blur(10px);transition:transform .18s ease,box-shadow .18s ease,background .18s ease}
      .wbset-btn svg{width:21px;height:21px;display:block;transition:transform .22s ease}.wbset-btn .wbset-sliders-icon{width:22px;height:22px}
      .wbset-btn:hover{background:#fff;transform:translateY(-2px);box-shadow:0 12px 32px rgba(0,0,0,.22)}.wbset-btn:hover svg{transform:rotate(24deg)}.wbset-btn:active{transform:translateY(0) scale(.96)}
      html:has(.wbset-panel[style*="display: flex"]) .wbset-btn,html:has(#wbset-onboarding-overlay) .wbset-btn{display:none!important}
      .wbset-panel{position:fixed!important;inset:0!important;z-index:2147483646!important;display:none;align-items:center!important;justify-content:center!important;padding:24px!important;background:rgba(27,23,20,.52)!important;backdrop-filter:blur(4px)!important;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif!important;color:#27231f!important}
      .wbset-star-overlay{position:fixed!important;inset:0!important;z-index:2147483647!important;display:flex!important;align-items:center!important;justify-content:center!important;padding:24px!important;background:rgba(31,25,21,.46)!important;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif!important}.wbset-star-card{box-sizing:border-box!important;width:min(460px,94vw)!important;padding:28px!important;border:1px solid #d8cfc2!important;border-radius:0!important;background:#f5efe5!important;box-shadow:0 20px 64px rgba(45,35,28,.24)!important;color:#2d2926!important}.wbset-star-card h2{margin:7px 0 10px!important;font:600 22px/1.22 Georgia,"Songti SC","STSong",serif!important}.wbset-star-card p{margin:0!important;color:#665d55!important;font-size:12.5px!important;line-height:1.65!important}.wbset-star-actions{display:flex!important;justify-content:flex-end!important;gap:9px!important;margin-top:24px!important}
      .wbset-card{width:min(940px,95vw)!important;height:min(690px,88vh)!important;display:grid!important;grid-template-rows:56px minmax(0,1fr) 56px!important;overflow:hidden!important;border:1px solid #c9beb2!important;border-radius:0!important;outline:1px solid rgba(255,255,255,.32)!important;outline-offset:-2px!important;background:#f6f1eb!important;box-shadow:0 30px 90px rgba(35,28,23,.38)!important;color:#27231f!important}
      .wbset-card *{box-sizing:border-box!important}.wbset-hdr{min-height:56px!important;padding:0 24px!important;border-bottom:1px solid #d5cbc1!important;background:#faf6f1!important;display:flex!important;align-items:center!important;justify-content:space-between!important}
      .wbset-title{display:grid!important;gap:1px!important}.wbset-title strong{font-size:15px!important;font-weight:720!important;letter-spacing:-.01em!important}.wbset-version{color:#8b8178!important;font-size:9px!important;line-height:1.15!important;letter-spacing:.04em!important}
      .wbset-shell{display:grid!important;grid-template-columns:178px minmax(0,1fr)!important;min-height:0!important}.wbset-nav{padding:18px 10px!important;overflow:auto!important;border-right:1px solid #d5cbc1!important;background:#ebe4dc!important;display:flex!important;flex-direction:column!important}.wbset-nav-pages{flex:0 0 auto!important}
      .wbset-nav button{width:100%!important;min-height:34px!important;margin:1px 0!important;padding:8px 11px!important;border:1px solid transparent!important;border-radius:0!important;background:transparent!important;color:#6d655e!important;cursor:pointer!important;font-family:inherit!important;font-size:11.5px!important;font-weight:800!important;line-height:1.3!important;text-align:left!important}.wbset-nav button:hover{background:rgba(217,119,87,.075)!important;color:#27231f!important}.wbset-nav button.is-active{border-color:#d7cabd!important;background:#fbf8f4!important;box-shadow:inset 3px 0 #c96849!important;color:#27231f!important}
      .wbset-content{min-width:0!important;overflow:auto!important;padding:24px 28px 30px!important;background:#f6f1eb!important;scrollbar-color:#c8b9aa transparent!important}.wbset-page{display:none!important}.wbset-page.is-active{display:block!important}.wbset-page-head{margin-bottom:18px!important}.wbset-page-head h3,.wbset-about-hero h3{font:600 22px/1.22 Georgia,"Songti SC","STSong",serif!important;letter-spacing:-.015em!important}.wbset-page-head h3{margin:0 0 5px!important}.wbset-page-head p{margin:0!important;color:#7c7269!important;font-size:12px!important}
      .wbset-sec{margin-bottom:14px!important;overflow:hidden!important;border:1px solid #ddd3c9!important;border-radius:0!important;background:#fffaf5!important;box-shadow:0 1px 0 rgba(64,49,38,.025)!important}.wbset-sec-title{padding:10px 14px 9px!important;border-bottom:1px solid #e2d9d0!important;background:#f8f2eb!important;color:#4a423b!important;font-size:12px!important;font-weight:700!important;letter-spacing:.01em!important}
      .wbset-setting{position:relative!important;display:flex!important;align-items:center!important;justify-content:space-between!important;gap:20px!important;padding:12px 14px!important;border-bottom:1px solid #e8dfd6!important;cursor:pointer!important}.wbset-setting:last-child{border-bottom:0!important}.wbset-setting:hover{background:rgba(217,119,87,.055)!important}.wbset-setting-copy{min-width:0!important;display:grid!important;gap:3px!important}.wbset-setting-copy strong{font-size:12.5px!important;font-weight:660!important}.wbset-setting-copy span{color:#7c7269!important;font-size:11.5px!important;line-height:1.45!important}
      .wbset-setting input[type="checkbox"],.wbset-setting input[type="radio"],.wbset-onboard-option input[type="checkbox"]{position:static!important;flex:0 0 auto!important;width:17px!important;height:17px!important;margin:0!important;opacity:1!important;pointer-events:auto!important;border-radius:0!important;accent-color:#c96849!important;cursor:pointer!important}
      .wbset-action-row{min-height:56px!important;display:flex!important;align-items:center!important;justify-content:space-between!important;gap:20px!important;padding:10px 14px!important}.wbset-action-row+.wbset-action-row{border-top:1px solid #e8dfd6!important}.wbset-action-row>span{color:#7c7269!important;font-size:11.5px!important;line-height:1.5!important}
      .wbset-btn2{min-height:30px!important;padding:6px 10px!important;border:1px solid #cfc5bb!important;border-radius:0!important;background:#eee7df!important;color:#2d2824!important;font:500 12px/1.25 inherit!important;cursor:pointer!important}.wbset-btn2:hover{background:#e4dad0!important;filter:none!important}.wbset-btn2.primary{border-color:#b85f43!important;background:#c96849!important;color:#fff!important}.wbset-btn2.ghost{border-color:#cfc5bb!important;background:#eee7df!important}.wbset-btn2.danger{border-color:#c89483!important;background:#eee7df!important;color:#a43f2e!important}.wbset-btn2:disabled{opacity:.5!important;cursor:default!important}
      .wbset-card button:focus-visible,.wbset-card input:focus-visible,.wbset-card a:focus-visible{outline:2px solid rgba(184,95,67,.72)!important;outline-offset:2px!important}.wbset-ftr{min-height:56px!important;padding:0 24px!important;border-top:1px solid #d5cbc1!important;background:#faf6f1!important;display:flex!important;gap:9px!important;align-items:center!important;justify-content:space-between!important}.wbset-footer-actions{display:flex!important;align-items:center!important;gap:9px!important}.wbset-author{min-height:36px!important;display:flex!important;align-items:center!important;gap:8px!important;color:#655d56!important;font-size:12px!important;font-weight:650!important;text-decoration:none!important}.wbset-author:hover{color:#a84e34!important}.wbset-author svg{width:17px!important;height:17px!important;fill:currentColor!important}
      .wbset-icon-copy{display:flex!important;align-items:center!important;gap:11px!important}.wbset-icon-preview{width:30px!important;height:30px!important;display:grid!important;place-items:center!important;flex:0 0 auto!important;border:1px solid #d8d0c7!important;border-radius:50%!important;background:#fff!important;color:#5c524a!important}.wbset-icon-preview svg{width:18px!important;height:18px!important;display:block!important}.wbset-icon-preview .wbset-sliders-icon{width:19px!important;height:19px!important}
      .wbset-about-hero{margin-bottom:16px!important;padding:22px 24px!important;border:1px solid #d8d0c7!important;background:#fbf8f4!important}.wbset-about-eyebrow{color:#b75f43!important;font-size:10px!important;font-weight:750!important;letter-spacing:.12em!important}.wbset-about-hero h3{margin:7px 0 8px!important}.wbset-about-title-link{color:inherit!important;font-family:"Songti SC","STSong","SimSun",serif!important;text-decoration:none!important}.wbset-about-title-link:hover{color:#a84e34!important}.wbset-about-hero p{max-width:620px!important;margin:0!important;color:#786f67!important;font-size:13px!important;line-height:1.65!important}.wbset-about-version{display:inline-block!important;margin-top:14px!important;padding:3px 7px!important;border:1px solid #d8d0c7!important;color:#655d56!important;font:10px/1.2 ui-monospace,SFMono-Regular,Consolas,monospace!important}
      .wbset-about-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:12px!important}.wbset-about-card{min-width:0!important;min-height:190px!important;display:flex!important;flex-direction:column!important;padding:18px!important;border:1px solid #d8d0c7!important;background:#fbf8f4!important}.wbset-about-card h3{margin:0 0 7px!important;font-size:14px!important}.wbset-about-card p{margin:0!important;color:#786f67!important;font-size:12px!important;line-height:1.6!important}.wbset-about-card-actions{min-height:36px!important;display:flex!important;flex-wrap:wrap!important;align-items:flex-end!important;gap:8px!important;margin-top:auto!important;padding-top:18px!important}.wbset-support-actions{display:grid!important;grid-template-columns:minmax(0,1fr)!important;align-items:stretch!important}
      .wbset-support-link{width:100%!important;display:grid!important;grid-template-columns:28px minmax(0,1fr) auto!important;align-items:center!important;gap:11px!important;padding:10px 11px!important;border:1px solid #d8d0c7!important;background:#fffaf5!important;color:#443d37!important;text-decoration:none!important}.wbset-support-link:hover{border-color:#bd8b75!important;background:#fffdf8!important}.wbset-support-icon{width:24px!important;height:24px!important;display:grid!important;place-items:center!important;overflow:hidden!important}.wbset-support-icon svg{width:100%!important;height:100%!important;display:block!important;fill:currentColor!important}.wbset-support-link-copy{display:grid!important;gap:2px!important;min-width:0!important}.wbset-support-link-copy strong{font-size:12.5px!important}.wbset-support-link-copy span{color:#786f67!important;font-size:10.5px!important}.wbset-support-link-action{color:#9e4d36!important;font-size:10.5px!important;font-weight:700!important;white-space:nowrap!important}.wbset-star-status{margin-top:12px!important;color:#8f442f!important;font-size:12px!important;font-weight:650!important}
      #wbset-onboarding-overlay{position:fixed!important;z-index:2147483647!important;inset:0!important;display:flex!important;align-items:center!important;justify-content:center!important;padding:24px!important;background:rgba(31,25,21,.46)!important;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif!important}.wbset-onboard-card{width:min(700px,94vw)!important;height:min(520px,86vh)!important;display:grid!important;grid-template-rows:auto minmax(0,1fr) auto!important;overflow:hidden!important;border:1px solid #d8cfc2!important;border-radius:0!important;background:#f5efe5!important;box-shadow:0 20px 64px rgba(45,35,28,.24)!important;color:#2d2926!important}.wbset-onboard-card *{box-sizing:border-box!important}
      .wbset-onboard-top{display:flex!important;align-items:flex-start!important;justify-content:space-between!important;gap:18px!important;padding:16px 18px 0!important}.wbset-onboard-progress{width:156px!important;display:grid!important;grid-template-columns:repeat(5,1fr)!important;gap:6px!important;padding-top:7px!important}.wbset-onboard-progress span{height:3px!important;background:#d9cec1!important}.wbset-onboard-progress span.is-active{background:#d97757!important}.wbset-onboard-skip{border:1px solid #d8cfc2!important;border-radius:0!important;background:#fbf8f2!important;color:#514942!important;cursor:pointer!important;padding:4px 7px!important;font:600 10px/1.2 inherit!important}
      .wbset-onboard-body{min-height:0!important;display:flex!important;align-items:center!important;padding:24px 40px 20px!important;overflow:auto!important}.wbset-onboard-step{width:min(570px,100%)!important}.wbset-onboard-kicker{margin-bottom:8px!important;color:#b75f43!important;font-size:10px!important;font-weight:750!important;letter-spacing:.12em!important}.wbset-onboard-step h1{margin:0 0 12px!important;font-family:Georgia,"Songti SC","STSong",serif!important;font-size:clamp(22px,2.8vw,27px)!important;font-weight:600!important;line-height:1.3!important}.wbset-onboard-step>p{max-width:540px!important;margin:0!important;color:#665d55!important;font-size:13.5px!important;line-height:1.68!important}
      .wbset-onboard-options{display:grid!important;gap:8px!important;margin-top:18px!important}.wbset-onboard-options.is-grid{grid-template-columns:repeat(2,1fr)!important}.wbset-onboard-option{display:flex!important;align-items:flex-start!important;justify-content:space-between!important;gap:18px!important;padding:11px 13px!important;border:1px solid #ddd4c8!important;border-radius:0!important;background:#fbf8f2!important;cursor:pointer!important}.wbset-onboard-option:hover{background:#fffdf8!important}.wbset-onboard-option-copy{display:grid!important;gap:3px!important}.wbset-onboard-option-copy strong{font-size:12.5px!important}.wbset-onboard-option-copy span{color:#756b62!important;font-size:11px!important;line-height:1.45!important}
      .wbset-onboard-summary{display:grid!important;grid-template-columns:repeat(2,1fr)!important;gap:9px!important;margin-top:18px!important}.wbset-onboard-summary div{padding:10px 0!important;border-top:1px solid #d9cec1!important}.wbset-onboard-summary span{display:block!important;color:#75685e!important;font-size:11px!important}.wbset-onboard-summary strong{display:block!important;margin-top:5px!important;font-size:14px!important}.wbset-onboard-supports{display:grid!important;gap:9px!important;margin-top:18px!important}.wbset-onboard-link{width:100%!important;display:grid!important;grid-template-columns:auto minmax(0,1fr) auto!important;align-items:center!important;gap:13px!important;padding:15px 16px!important;border:1px solid #d3c8bc!important;border-radius:0!important;background:#fbf8f2!important;color:#443a32!important;cursor:pointer!important;text-align:left!important}.wbset-onboard-link:hover{background:#fffdf8!important;border-color:#bd8b75!important}.wbset-onboard-link>svg{width:24px!important;height:24px!important;fill:currentColor!important}.wbset-onboard-link-copy{min-width:0!important;display:grid!important;gap:3px!important}.wbset-onboard-link-copy strong{font-size:14px!important}.wbset-onboard-link-copy span{color:#756b62!important;font-size:11px!important;line-height:1.45!important}.wbset-onboard-link-action{color:#9e4d36!important;font-size:12px!important;font-weight:700!important;white-space:nowrap!important}
      .wbset-onboard-footer{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;padding:0 18px 22px 40px!important}.wbset-onboard-step-label{color:#756b62!important;font-size:11px!important}.wbset-onboard-actions{display:flex!important;gap:9px!important;margin-left:auto!important}.wbset-onboard-button{border:1px solid rgba(75,58,47,.3)!important;border-radius:0!important;background:rgba(255,252,246,.62)!important;color:#443a32!important;cursor:pointer!important;padding:8px 15px!important;font:650 12px/1.2 inherit!important}.wbset-onboard-button.primary{border-color:#bf6448!important;background:#d97757!important;color:#fffaf4!important}
      #wb-retro-toast{position:fixed;left:50%;top:50%;z-index:2147483647;box-sizing:border-box;width:min(215px,calc(100vw - 32px));padding:12px 14px;transform:translate(-50%,-50%);border:1px solid #cfc5bb;border-radius:0;background:#f7f3ee;box-shadow:0 10px 34px rgba(45,35,28,.24);color:#27231f;font:14px/1.45 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;text-align:center;white-space:pre-line;overflow-wrap:anywhere;pointer-events:none;opacity:0;transition:opacity .16s ease}#wb-retro-toast.is-visible{opacity:1}
      @media(max-width:720px){.wbset-panel,#wbset-onboarding-overlay{padding:10px!important}.wbset-card{width:100%!important;height:94vh!important}.wbset-shell{grid-template-columns:1fr!important;grid-template-rows:auto minmax(0,1fr)!important}.wbset-nav{display:block!important;padding:8px!important;overflow-x:auto!important;border-right:0!important;border-bottom:1px solid #d8d0c7!important}.wbset-nav-pages{width:max-content!important;display:flex!important;gap:4px!important}.wbset-nav button{width:auto!important;white-space:nowrap!important}.wbset-nav button.is-active{box-shadow:inset 0 -2px #c96849!important}.wbset-content{padding:22px 16px 28px!important}.wbset-onboard-card{width:100%!important;height:min(560px,92vh)!important}.wbset-onboard-body{align-items:flex-start!important;padding:28px 20px 20px!important}.wbset-onboard-card[data-step="0"] .wbset-onboard-body{align-items:center!important}.wbset-onboard-footer{padding:0 18px 18px 20px!important}.wbset-onboard-options.is-grid,.wbset-onboard-summary,.wbset-about-grid{grid-template-columns:1fr!important}}
    `;
    (document.head || document.documentElement).appendChild(style);
  }
})();
