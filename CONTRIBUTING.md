# 贡献指南 · Contributing

Issues and pull requests are welcome in Chinese or English. Desktop launcher and Windows integration changes belong here. General Harness CLI or web UI issues belong in the [upstream repository](https://github.com/deepseek-ai/deepseek-harness).

## 报告问题

使用 [Bug report](https://github.com/ZTKyo/deepseek-harness-desktop/issues/new?template=bug_report.md)。请注明 Windows 版本和架构、入口文件、仓库 tag 或 commit、`dsh.cmd --version` 输出，以及同一服务在普通浏览器中是否正常。提供最短复现步骤、预期行为和实际行为。日志请保留相关短片段，移除授权链接、密钥、Cookie、会话内容和个人路径。

## 本地验证

启动和窗口行为请按 [README](README.md#快速开始) 用 Windows x64 测试。改动 C# 或构建脚本时，使用 Windows PowerShell 从检出目录构建，并检查新生成的 `DSH Harness.exe`。

```powershell
powershell.exe -NoProfile -File .\build.ps1
```

改动首次连接时，可用 `pwsh -NoProfile -File ./tests/test-desktop-browser-auth.ps1` 检查本地授权规则。Windows 上再打开 `DSH Harness PS.cmd`，用一个不同于现有会话的测试端口启动 `dsh web`，并给启动器传入同一个 `-Port`。确认首次连接有授权提示、粘贴正确链接后界面可用、再次打开后已有会话可用。Windows PowerShell 5.1 也可运行这个规则测试。

以下现有检查可直接在仓库根目录运行。它们适用于 Windows 或 Linux，使用 Node.js，且无需 API Key 或运行中的 Harness 服务。按改动范围选择相关检查。

```text
node tests/context-memory/verify-context-memory.mjs
node tests/roadmap/test-release-artifact-verifier.mjs
node tools/check-l3-paths-coverage.mjs
```

在 GitHub PR 中查看 [Windows 静态和构建检查](.github/workflows/ci-level1.yml)、[可靠性测试](.github/workflows/ci-level2.yml)与[隔离启动测试](.github/workflows/ci-level3.yml)。如果没有测试过真实的桌面窗口，请在 PR 中说明。

在仓库根目录运行 `pwsh -NoProfile -File ./tools/package-windows.ps1 -OutputDirectory ./out` 可生成 Windows x64 便携 ZIP 和 SHA-256 校验文件。解压后按 [便携版说明](WINDOWS-PORTABLE.md) 检查启动入口和依赖。Windows CI 会上传检查通过的同一构件，供维护者审核后用于发布。

## 提交 PR

1. 从 `main` 创建分支，集中解决一个问题，保留现有用户配置和调用方式。
2. 写明改动对用户的影响、测试命令与结果。如果有关联 Issue，附上链接。
3. 保留第三方材料原有的版权与许可声明。新增第三方材料时，在 [第三方声明](THIRD_PARTY_NOTICES.md) 中说明版本、来源和条款。
