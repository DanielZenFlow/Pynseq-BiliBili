# 更新日志

## 1.0.0 - 2026-08-10

### 新增

- 发布 `Pynseq for BiliBili｜屏序·哔哩哔哩`。
- 新增直播页面净化功能，可分别隐藏右侧聊天区、礼物操作栏和礼物特效。
- 新增直播播放器水平居中功能；播放器尺寸、比例和全屏容器保持不变。
- 新增自动最高画质功能；进入或切换直播间后重新选择最高可用档位，并优先选择原画高帧率。
- 新增普通视频页面净化功能，可完全隐藏评论区和播放器右侧弹幕列表。
- 新增普通视频弹幕锁定功能；播放器弹幕默认保持关闭，原生“开启弹幕”开关置灰并停止响应操作。
- 新增五步首次设置向导、右下角快捷入口和“常规 / 直播 / 视频 / 关于”四栏设置界面。
- 新增滑杆与齿轮两种设置入口图标。
- 新增独立功能开关、“恢复全部”、GitHub Star 提醒和项目支持入口。
- 新增 Pynseq 标识图的 `@icon` 与 `@icon64` 用户脚本元数据。

### 优化

- 设置按直播与视频分组，各项功能可单独启用、停用和恢复。
- 顶层页面设置即时同步到直播内嵌页，保存后无需刷新即可生效。
- 恢复聊天区或礼物区时触发原生布局重算，保持页面位置与初始加载结果一致。
- 隐藏礼物操作栏时移除其占用的 84px 内容高度，保持视频尺寸并消除黑色占位。
- 自动画质按照播放器画质菜单顺序选择最高档，并识别 `1080P 原画（高帧率）`。
- 首次设置向导、设置页面和提醒界面统一使用相同的视觉规格。
- 首次设置向导使用“屏其不欲见者，复其应有之序。”。

### 修复

- 修复直播主体位于内嵌页时设置只保存但不执行的问题。
- 修复恢复右侧聊天区后播放器仍保持强制居中，造成容器重叠的问题。
- 修复 Tampermonkey 沙箱中的 `MouseEvent.view` 类型不兼容导致自动画质流程中断的问题。
- 修复自动画质错误停留在蓝光或自动档的问题。
- 修复普通视频弹幕锁定取消后再次启用时，当前弹幕未关闭且原生开关未置灰的问题。
- 普通视频弹幕锁定改为直接同步原生开关状态，并定时校验锁定状态与弹幕渲染层，防止单页应用更新后恢复显示。
- 修复取消普通视频弹幕锁定或执行“恢复全部”时无法恢复原生开关与锁定前弹幕状态的问题。

### 调整

- 移除与单项功能重叠的“启用直播净化”总开关；旧配置自动迁移，不再影响单项设置。
- 移除与直播播放器原生逻辑冲突的画面弹幕控制项；脚本不再读取或操作直播弹幕状态，保存设置时清理旧配置。
- 设置入口说明只描述可选图标的客观外观。

---

<a id="english"></a>

# Changelog

## 1.0.0 - 2026-08-10

### Added

- Released `Pynseq for BiliBili｜屏序·哔哩哔哩`.
- Added live-page cleanup with independent controls for the right-side chat area, gift action bar, and gift effects.
- Added horizontal centering for the live player while preserving its size, aspect ratio, and fullscreen container.
- Added automatic highest-quality selection after entering or switching live rooms, with priority for original-quality high frame rate.
- Added standard-video cleanup that completely hides the comment section and right-side danmaku list.
- Added standard-video danmaku locking that keeps danmaku off and makes the native “开启弹幕” switch gray and non-interactive.
- Added a five-step onboarding flow, lower-right shortcut, and a four-section Settings interface: General, Live, Video, and About.
- Added sliders and gear icon options for the Settings shortcut.
- Added independent feature switches, “Restore All,” a GitHub Star reminder, and project support links.
- Added `@icon` and `@icon64` userscript metadata for the Pynseq icon.

### Improved

- Grouped settings into Live and Video, with independent enable, disable, and restoration controls for each feature.
- Synchronized top-level settings with the embedded live frame so saved changes apply without a reload.
- Invoked native layout recalculation when restoring chat or gift UI, keeping page positions consistent with the initial layout.
- Removed the gift action bar's occupied 84-pixel content height while preserving video size and eliminating the black gap.
- Changed automatic quality selection to follow the player's quality-menu order and recognize `1080P 原画（高帧率）`.
- Unified the visual specifications of onboarding, Settings, and reminder interfaces.
- Restored the onboarding text “屏其不欲见者，复其应有之序。”.

### Fixed

- Fixed settings being stored but not applied when the live-room content is hosted in an embedded frame.
- Fixed player and chat-container overlap after restoring the right-side chat area while the player remained forcibly centered.
- Fixed a `MouseEvent.view` type incompatibility in the Tampermonkey sandbox that interrupted automatic quality selection.
- Fixed automatic quality selection stopping at Blu-ray or Auto instead of the highest available tier.
- Fixed re-enabling standard-video danmaku locking after a one-time disable not turning off current danmaku or graying the native switch.
- Changed standard-video danmaku locking to synchronize the native switch directly and periodically verify both lock state and rendering layers after single-page application updates.
- Fixed native switch control and the pre-lock danmaku state not being restored when danmaku locking or “Restore All” was disabled.

### Changed

- Removed the redundant “启用直播净化” master switch; legacy settings are migrated and no longer override individual options.
- Removed the on-screen danmaku control that conflicted with native live-player behavior; the script no longer reads or changes live danmaku state, and legacy values are removed when settings are saved.
- Limited Settings shortcut descriptions to objective visual descriptions of the available icons.
