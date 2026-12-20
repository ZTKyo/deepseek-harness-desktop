# DeepSeek Harness Desktop

DeepSeek Harness 的 Windows 桌面客户端。它把本机运行的 DeepSeek Harness Web GUI 放进独立窗口，提供系统托盘、窗口位置记忆、连接状态和断线重连。项目面向在 Windows 上日常使用本地 Harness 的用户，由社区独立维护。

DeepSeek Harness Desktop is an independently maintained Windows client for the local DeepSeek Harness web UI. It provides a WPF/WebView2 window, a system tray, saved window placement, and reconnect handling. See [contribution instructions](CONTRIBUTING.md) and [verified project history](#维护记录).

[发布记录](https://github.com/ZTKyo/deepseek-harness-desktop/releases) · [贡献指南](CONTRIBUTING.md) · [持续集成](https://github.com/ZTKyo/deepseek-harness-desktop/actions) · [报告问题](https://github.com/ZTKyo/deepseek-harness-desktop/issues/new/choose)

## 快速开始

在 Windows x64 上准备 Node.js 24.9 或更新版本、npm 和 Windows PowerShell 5.1。使用 PowerShell 或原生桌面窗口时还需要 [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/)。使用 Edge 应用模式时需要 Microsoft Edge。

如需下载打包版本，可在通过的 [Windows CI](https://github.com/ZTKyo/deepseek-harness-desktop/actions/workflows/ci-level1.yml) 中找到 `DSH-Harness-Desktop-windows-x64` 构件。解压其中的 ZIP，按 [Windows 便携版说明](WINDOWS-PORTABLE.md) 启动。

1. 获取当前源码的完整目录。可使用 `git clone https://github.com/ZTKyo/deepseek-harness-desktop.git`，或下载并解压 [主分支 ZIP](https://github.com/ZTKyo/deepseek-harness-desktop/archive/refs/heads/main.zip)。使用已发布版本时，按对应 tag 的 README 操作。Release 单独附带的 `DSH.Harness.exe` 需要同目录下的 SDK DLL 和辅助脚本。
2. 在 PowerShell 安装上游 CLI。以下预发行版本是当前仓库的启动冒烟检查所固定的版本。Windows 上使用 npm 的 `.cmd` 入口。

   ```powershell
   npm.cmd install -g @deepseek-ai/dsh@0.2.2-rc.5
   dsh.cmd --version
   dsh.cmd web --port 3080 --no-open
   ```

3. 保持该终端运行，从项目目录打开 `DSH Harness PS.cmd`。如果窗口显示「等待本地授权」，从当前 `dsh web` 的终端输出复制完整的本地授权链接，粘贴到窗口并点击「连接本地服务」。桌面窗口使用独立的 WebView2 配置，因此首次打开或上游授权过期时需要此步骤。也可以把这个链接直接在普通浏览器里打开。

   | 入口 | 适用场景 |
   | --- | --- |
   | `DSH Harness PS.cmd` | WPF + WebView2，支持本地授权、托盘、窗口状态和断线重连 |
   | `DSH Harness.cmd` | Edge 应用模式，适合排查 WebView2 窗口问题。首次授权建议用上方入口或普通浏览器 |
   | `DSH Harness.exe` | C# 原生入口，适合本地构建。Windows 策略可能阻止未签名版本，可使用上方入口 |

如果出现离线提示，先确认 `dsh web` 的终端仍在运行。PowerShell 客户端的 `client-run.log` 位于项目目录。桌面负责代拉服务时，服务日志和上游输出的本地授权链接位于 `$env:LOCALAPPDATA\DSHHarness\logs\dsh-server-3080.log`。提供日志前请去掉本地授权链接、API Key、Cookie 和会话内容。

如果要查看 MiMo 余额，可在额度卡片点击「连接小米余额」完成首次连接。

## 开发和验证

- [`DSH-Harness-PS.ps1`](DSH-Harness-PS.ps1) 与 [`DSH-Client.ps1`](DSH-Client.ps1) 分别负责 PowerShell 桌面窗口和 Edge 启动入口。
- [`src/DSHHarness.cs`](src/DSHHarness.cs) 是 C# 客户端源码。在 Windows x64 的 Windows PowerShell 中运行 `powershell.exe -NoProfile -File .\build.ps1` 可用检出目录里的 WebView2 SDK DLL 编译原生客户端。构建输出为同目录的 `DSH Harness.exe`。
- [`plugins/`](plugins/README.md) 包含可选的 Harness 插件。首次启动和问题排查可以使用默认的上游配置。
- [贡献指南](CONTRIBUTING.md) 列出本地检查、提交流程和 Issue 报告所需信息。

## 维护记录

- [Releases](https://github.com/ZTKyo/deepseek-harness-desktop/releases) 保留已发布版本和变更说明。
- [#109](https://github.com/ZTKyo/deepseek-harness-desktop/pull/109) 将 Windows 启动检查与上游 `0.2.2-rc.5` 的授权流程对齐。[#108](https://github.com/ZTKyo/deepseek-harness-desktop/pull/108) 整理了与上游重复的插件，[#110](https://github.com/ZTKyo/deepseek-harness-desktop/pull/110) 恢复了任务完成通知。
- [维护路线图](docs/roadmap/CURRENT_STATUS.md)、[已知问题](KNOWN_ISSUES.md)和[历史操作记录](https://github.com/ZTKyo/deepseek-harness-desktop/blob/aedad29e6390a968b7155316f843bc746c8d260e/README.md)保留详细背景与先前配置。

## 许可证

项目有权许可的原创代码采用 [MITNC-1.0（MIT + NO CLAUDE）](LICENSE)。WebView2 SDK、DeepSeek 图标及其他第三方材料适用其各自条款。详见[第三方声明](THIRD_PARTY_NOTICES.md)。
