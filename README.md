# dsh-reply-badge

DeepSeek Harness 桌面端的回复完成 / 权限请求提醒与未读角标插件（纯客户端，零模型注入，不写会话日志）。

## 安装

适用于 DeepSeek Harness `0.2.2-rc.5` 桌面端（使用 `dsh.client`、`settings.section` 与 `ctx.remote.session`）。

1. 在 DeepSeek Harness 的 **Plugins（插件）** 页面选择 **Add plugin**，指向本仓库的 `dsh-reply-badge` 目录。
2. 也可以手动把它加入当前 profile：在 profile 的 `package.json` 的 `dependencies` 中加入 `"dsh-reply-badge": "link:<本目录绝对路径>"`，并把 `"dsh-reply-badge"` 加入 `dsh.profile.bundles`，随后重新加载 profile / 应用。
3. 按一次 `Cmd/Ctrl + R` 刷新页面（部分热更新环境会自动生效）。打开 **Settings → 回复提醒**，在“当前状态”里确认系统通知与角标 API 的可用性，再用两个测试按钮验证通知和角标。

版本 `1.1.0` 起，回复完成通知的正文直接显示回复摘要：最多 140 个 Unicode 字符，超出时以 `…` 结尾；读取失败、超时或最后一条助手消息没有可见文本时，回退为原来的通用文案。完整说明见 [docs/DETAIL.md](docs/DETAIL.md)。

## 功能

- 主会话回复完成时发送系统通知（排除后台子代理完成；主视图里明确打开的子代理会话仍会提醒）。通知正文直接显示回复摘要：读取该会话最后一条助手消息的文本，超过 140 个字符时以省略号结尾；读取失败或无可见文本时回退为通用文案。
- 每次出现新的权限请求（工具授权、阻塞式问答或计划审批）时发送系统通知（子代理的请求不过滤）。
- 按 `sessionId` 去重统计未读 / 待处理会话数，显示在应用图标角标上。
- 点击通知聚焦窗口并跳转到对应会话。
- 设置页：总开关、分类开关、提醒时机、两个测试按钮与实时状态面板。

## 开发说明

- `index.js`：Host 半，空的 `apply()`；无工具、无提示词、无会话事件、无 Host 服务。
- `client.js`：浏览器半，订阅 `ctx.uiSession.sessionStatus`、`ctx.sessions.list`，使用 Web Notification API 与 `navigator.setAppBadge()`；设置保存在针对 `127.0.0.1` 的持久 Cookie（端口无关，随机端口重启后仍保留）。
- `cordis.patch.yml`：插入入口 `reply-badge`，仅用于启用客户端 bundle。
- `locale/*.json`：插件管理器显示元数据。
- `docs/DETAIL.md`：插件详情页正文。

## 系统确认项

- **Windows**：设置 → 系统 → 通知，确认“DeepSeek Harness”（或 Electron）的通知开关已开启；专注助手/勿扰模式会抑制通知。图标角标依赖 Electron 对 Badging API 的支持：该 API 不可用时插件仍会发送系统通知，但不会显示角标（设置页的“角标 API”会显示不可用）。Windows 没有单独的角标授权项。
- **macOS**：系统设置 → 通知 → DeepSeek Harness，确认允许通知；如果该页提供“在应用图标上显示标记/Badges”选项，请一并勾选。专注模式会静默通知。Dock 角标由系统显示，不需要单独的应用内授权。
- **应用内**：安装包 `lib/main.js` 的权限处理器对非媒体权限返回允许，因此 Web Notification 不需要额外的应用内弹窗授权；如果 Chromium 报告通知权限为 denied，设置页会显示“已拒绝”和开启提示。
