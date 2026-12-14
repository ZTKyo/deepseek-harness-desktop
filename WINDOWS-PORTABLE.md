# DeepSeek Harness Desktop for Windows x64

此压缩包提供独立的 PowerShell 桌面窗口（WPF/WebView2）和 Edge 应用模式。

1. 解压整个 ZIP。保留解压目录中的文件结构。
2. 安装 [Node.js](https://nodejs.org/en/download) 24.9 或更新版本和 [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/)。使用 Edge 模式时需要 Microsoft Edge。
3. 在 Windows PowerShell 中安装并启动上游 CLI，然后保持终端运行。

   ```powershell
   npm.cmd install -g @deepseek-ai/dsh@0.2.2-rc.5
   dsh.cmd web --port 3080 --no-open
   ```

4. 双击解压目录中的 `DSH Harness PS.cmd`。如果窗口显示「等待本地授权」，从终端复制当前 `dsh web` 输出的本地授权链接，粘贴到窗口并点击「连接本地服务」。也可以在普通浏览器打开此链接。

排查问题时，请记录 Windows 版本、`dsh.cmd --version` 的输出和最短复现步骤。客户端日志为解压目录中的 `client-run.log`。分享日志前请移除授权链接、密钥和会话内容。[报告问题](https://github.com/ZTKyo/deepseek-harness-desktop/issues/new/choose)

项目采用 [MIT](LICENSE)。Windows 软件组件和 DeepSeek 图标适用各自的许可条款。[第三方声明](THIRD_PARTY_NOTICES.md)
