# Pynseq for BiliBili｜屏序·哔哩哔哩

> **屏其不欲见者，复其应有之序。**

Pynseq for BiliBili 是适用于哔哩哔哩桌面网页的页面净化用户脚本。脚本分别提供直播与普通视频功能，可隐藏聊天、礼物、评论和弹幕列表，调整直播播放器布局，自动选择最高可用画质，并在普通视频中持续关闭播放器弹幕。所有处理均可在设置中单独停用或全部恢复。

[English](#english)

## 功能

### 直播页面

- 独立隐藏右侧聊天区、礼物操作栏和礼物特效。
- 隐藏礼物栏时移除其占用的内容高度，不改变视频尺寸，不保留黑色占位。
- 仅在右侧聊天区隐藏时水平居中播放器；聊天区恢复后立即还原哔哩哔哩原生排列。
- 进入或切换直播间后自动选择画质菜单中的最高可用档位；存在原画高帧率时优先选择该档位。
- 设置即时同步到直播内嵌页，无需刷新即可隐藏或恢复各区域。
- 不读取或修改直播播放器的原生弹幕状态。

### 普通视频页面

- 完全隐藏页面下方评论区。
- 完全隐藏播放器右侧弹幕列表。
- 默认关闭播放器弹幕，将原生“开启弹幕”开关锁定为灰色，并持续阻止页面重新开启弹幕渲染。
- 取消弹幕锁定或执行“恢复全部”后，恢复原生开关操作能力及锁定前的弹幕状态。

### 设置与恢复

- 提供五步首次设置向导、右下角快捷入口和“常规 / 直播 / 视频 / 关于”四栏设置界面。
- 直播与视频功能分别设置，各项功能均使用独立开关。
- 设置入口可选择滑杆图标或齿轮图标。
- “恢复全部”可一次取消所有直播与视频处理。
- Tampermonkey 菜单可随时重新打开首次设置向导、设置页面或关于页面。

## 运行环境

- 哔哩哔哩直播桌面网页：`https://live.bilibili.com/*`
- 哔哩哔哩普通视频网页：`https://www.bilibili.com/video/*`
- 支持用户脚本的桌面浏览器
- 推荐使用 [Tampermonkey](https://www.tampermonkey.net/) 管理脚本

本项目不适用于哔哩哔哩移动端应用。

## 安装

1. 安装 Tampermonkey 或其他兼容的用户脚本管理器。
2. 打开 [`pynseq-for-bilibili.user.js`](https://raw.githubusercontent.com/DanielZenFlow/Pynseq-BiliBili/main/pynseq-for-bilibili.user.js) 并确认安装。
3. 打开或刷新任意哔哩哔哩直播间或普通视频页面。
4. 按照首次设置向导选择需要启用的功能。

## 使用

页面右下角的设置按钮可打开完整设置。Tampermonkey 的脚本菜单也提供“设置”和“关于”入口。

### 直播

- “隐藏右侧聊天区”控制聊天区显示，并决定播放器是否水平居中。
- “隐藏礼物操作栏”和“隐藏礼物特效”分别控制礼物区域与画面特效。
- “自动最高画质”在进入或切换直播间后选择最高可用画质。

### 视频

- “隐藏评论区”控制普通视频页面下方评论区。
- “隐藏右侧弹幕列表”控制播放器右侧弹幕列表。
- “默认永久关闭弹幕”持续关闭播放器弹幕并锁定原生开关；取消后恢复原生行为。

### 恢复

- 单独取消功能并保存，可立即恢复对应区域或行为。
- 在“常规 → 恢复”中选择“恢复全部”并保存，可取消全部处理。
- 隐藏右下角设置按钮后，仍可通过 Tampermonkey 菜单进入设置。

## 本地数据与隐私

- 设置、首次向导状态和提醒状态保存在当前浏览器的用户脚本存储空间中。
- 脚本不会读取、上传或同步哔哩哔哩账号数据。
- 脚本不会调用哔哩哔哩接口修改账号偏好。
- 本地设置不会自动同步到其他浏览器、浏览器配置文件或设备。

## 已知限制

- 页面处理依赖哔哩哔哩直播和普通视频网页当前使用的 DOM 结构；网站更新后，部分选择器可能需要适配。
- 自动画质依赖播放器中可见的画质菜单与文字；账号权限、直播源和播放器状态会影响可用画质。
- 关闭自动最高画质只会停止后续自动选择，不会主动切换当前已经选中的画质。
- 普通视频功能仅匹配 `/video/*` 页面，不处理番剧、放映厅或移动端页面。

## 支持项目

- [在 GitHub 为 Pynseq for BiliBili 点亮 Star](https://github.com/DanielZenFlow/Pynseq-BiliBili)
- [通过 Buy Me a Coffee 支持 DanielZenFlow](https://buymeacoffee.com/danielzenflow)
- [提交问题或功能建议](https://github.com/DanielZenFlow/Pynseq-BiliBili/issues)

## 许可证

本项目采用 [MIT License](./LICENSE)。

---

<a id="english"></a>

# Pynseq for BiliBili｜屏序·哔哩哔哩

> **Hide what should not be seen, and restore the order that should be.**

Pynseq for BiliBili is a page-cleanup userscript for the desktop BiliBili website. It provides separate controls for live rooms and standard videos, including chat, gift, comment, and danmaku-list removal; live-player layout adjustment; automatic highest-quality selection; and persistent danmaku disabling on standard videos. Every change can be disabled individually or restored at once in Settings.

## Features

### Live pages

- Independently hides the right-side chat area, gift action bar, and gift effects.
- Removes the gift bar's occupied content height without resizing the video or leaving a black gap.
- Centers the player horizontally only while the chat area is hidden; restoring chat immediately restores BiliBili's native layout.
- Selects the highest available quality-menu tier after entering or switching live rooms, preferring original-quality high frame rate when available.
- Synchronizes settings with the embedded live frame so areas can be hidden or restored without reloading the page.
- Does not read or change the live player's native danmaku state.

### Standard video pages

- Completely hides the comment section below the video.
- Completely hides the right-side danmaku list.
- Keeps player danmaku off, locks the native “开启弹幕” switch in a gray state, and continuously prevents the page from restoring danmaku rendering.
- Restores native switch control and the pre-lock danmaku state when the lock is disabled or “Restore All” is used.

### Settings and restoration

- Includes a five-step onboarding flow, lower-right shortcut, and a four-section Settings interface: General, Live, Video, and About.
- Separates Live and Video settings, with an independent switch for every feature.
- Offers sliders and gear icon options for the Settings shortcut.
- Provides a “Restore All” action for disabling every live and video modification at once.
- Keeps onboarding, Settings, and About available through the Tampermonkey menu.

## Requirements

- BiliBili Live desktop website: `https://live.bilibili.com/*`
- Standard BiliBili video pages: `https://www.bilibili.com/video/*`
- A desktop browser with userscript support
- [Tampermonkey](https://www.tampermonkey.net/) is recommended

The project does not support the BiliBili mobile application.

## Installation

1. Install Tampermonkey or another compatible userscript manager.
2. Open [`pynseq-for-bilibili.user.js`](https://raw.githubusercontent.com/DanielZenFlow/Pynseq-BiliBili/main/pynseq-for-bilibili.user.js) and confirm installation.
3. Open or refresh any BiliBili live room or standard video page.
4. Complete onboarding and select the features to enable.

## Usage

Use the Settings button in the lower-right corner of the page. The Tampermonkey userscript menu also provides Settings and About entries.

### Live

- “隐藏右侧聊天区” controls the chat area and whether the player is centered horizontally.
- “隐藏礼物操作栏” and “隐藏礼物特效” control the gift area and on-screen gift effects separately.
- “自动最高画质” selects the highest available quality after entering or switching live rooms.

### Video

- “隐藏评论区” controls the comment section below standard videos.
- “隐藏右侧弹幕列表” controls the danmaku list beside the player.
- “默认永久关闭弹幕” continuously disables player danmaku and locks the native switch; disabling the option restores native behavior.

### Restoration

- Disable and save an individual option to restore its corresponding area or behavior immediately.
- Select “恢复全部” under “常规 → 恢复” and save to disable every modification.
- The Tampermonkey menu remains available when the lower-right Settings button is hidden.

## Local data and privacy

- Settings, onboarding state, and reminder state are stored in the userscript storage of the current browser.
- The script does not read, upload, or synchronize BiliBili account data.
- It does not call BiliBili APIs to modify account preferences.
- Local settings are not automatically synchronized across browsers, profiles, or devices.

## Known limitations

- Page processing depends on the current BiliBili Live and standard-video DOM structures. Selectors may require updates after website changes.
- Automatic quality selection depends on visible player-menu labels. Account permissions, live-source quality, and player state determine the available tiers.
- Disabling automatic highest-quality selection stops future selections but does not change the quality already active in the current player.
- Standard-video features match `/video/*` pages only; bangumi, screening-room, and mobile pages are not processed.

## Support

- [Star Pynseq for BiliBili on GitHub](https://github.com/DanielZenFlow/Pynseq-BiliBili)
- [Support DanielZenFlow on Buy Me a Coffee](https://buymeacoffee.com/danielzenflow)
- [Report a bug or request a feature](https://github.com/DanielZenFlow/Pynseq-BiliBili/issues)

## License

This project is available under the [MIT License](./LICENSE).
