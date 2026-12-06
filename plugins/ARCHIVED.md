# 封存清单（2026-12-05）

> **结论来源**：逐项对照官方 `@deepseek-ai/*` **338 个内置包**的 `package.json` description，
> 判断"官方是否已有等价能力"。有等价能力的**停止启用、源码保留**（不删除、不迁出）。

## 一、保留启用（4 个）

| 插件 | 为什么官方没覆盖 | 官方最接近的能力 |
|---|---|---|
| `computer-use.mjs` | 官方 CUA 只有 macOS 实现 | `dsh-computer-use`（空插槽注册表）、`dsh-cua`（框架）、`dsh-cua-bundle`（**macOS 专用**） |
| `secret-gate.mjs`（+ `secret-gate-client/`） | 官方没有"密码遮罩输入面板" | `dsh-credentials`（seam）、`dsh-authorization`（对话式取凭据 seam）、`dsh-client-ui-secret-mask`（**已发送文本**的显示遮罩） |
| `keepalive-patch.mjs` | 官方只管代理，不调 keepAliveTimeout | `dsh-http-proxy`（解析代理 + 装 undici dispatcher） |
| `commandcode-router.mjs`（+ `-core`） | 官方只做重试，不做 auto 选模型 | `dsh-llm-retry`（provider-routed retry policy） |

## 二、封存停用（14 项）

### 上下文 / 记忆 / 输出（4）

| 插件 | 官方等价能力 |
|---|---|
| `tool-output-offload.mjs` | `dsh-spill` · `dsh-spill-local` · `dsh-spill-policy`（token 预算化工具结果保留）· `dsh-output-retention` · `dsh-compaction-tool-result-pruner` |
| `context-memory.mjs` + `context-memory-core.mjs` | `dsh-compaction-basic` · `dsh-session-projection` · `dsh-session-projection-cache` |
| `learn.mjs` + `learn-core.mjs` + `learn-candidate.mjs` + `learn-gap-veto.mjs` | `dsh-experimental-session-search` · `dsh-tool-session-query` · `dsh-session-query-sqlite`（FTS5）· `dsh-skill` · `dsh-tool-skill` · `dsh-skill-filesystem` + `AGENTS.md` 记忆文件 |
| `vision-bridge.mjs` | 模型**原生多模态**（DeepSeek-V4.1-Flash 支持图像输入）· `dsh-compaction-image-offload`（超预算图片降级） |

### 恢复 / 目标 / 监督（2）

| 插件 | 官方等价能力 | 附加说明 |
|---|---|---|
| `execution-continuity.mjs` | `dsh-goal` · `dsh-goal-round-driver` · `dsh-session-checkpoint-policy` · `dsh-session-persistence-jsonl` | **语义冲突**：官方刻意在 resume/fork 后 disarm goal，要求人类 `update_goal resume` 重新激活；本插件是自动 resume。 |
| `supervisor-bridge.mjs` | `dsh-mcp-client` · `dsh-mcp-manager`（外部客户端调工具）· `dsh-experimental-liveshare`（view / bounded-write 两级共享） | |

### 失败处理 / 模型注册（3）

| 插件 | 官方等价能力 |
|---|---|
| `failure-classifier.mjs` + `-core` | `dsh-llm-retry` · `dsh-tool-call-timeout-policy` |
| `provider-registry-core.mjs` | `dsh-llm`（provider-neutral LLM service interface）· `dsh-client-ui-model-selection`（共享模型目录） |
| `model-registry.mjs` | `dsh-agent-default-model` · `dsh-client-ui-model-selection` |
| `model-selection-guard.mjs` + `-core` | `dsh-llm` 的 `resolveModelInfo` 唯一真源校验 |

### 通知 / 远程提问 / 路由 / 面板（5）

| 插件 | 官方等价能力 | 备注 |
|---|---|---|
| `completion-notify.mjs` | 无官方等价 | **业主 2026-12-06 二次确认：不用**（当日曾短暂恢复，随后按业主指令再次移除，仓库与 profile 均已下线）。`~/.dsh/AGENTS.md` 与工作区 `AGENTS.md` 的「任务完成通知纪律」已同步改为「已下线，勿再写 flag」。 |
| `ask-telegram.mjs` | 无官方等价（官方只有 `dsh-user-questions` + `dsh-client-ui-user-questions` 的 Web 弹窗） | **按用户 2026-12-05 决定封存**。 |
| `openrouter-router.mjs` + `-core` | `dsh-llm-retry`（不选模型） | **按用户决定封存**；且当前主力已非 openrouter。 |
| `agentrouter-wire.mjs` | 无官方等价（WAF 兼容头注入） | **按用户决定封存**。 |
| `agent-inspector.mjs` + `client.js` | `dsh-experimental-client-ui-stats`（逐轮/逐步耗时、缓存、工具成本表）· `dsh-client-ui-trajectory` · `dsh-session-stats` · `dsh-token-meter` | 例外：其中的 `switch_primary_model`（一句话切主力模型）官方无等价，如常用可单独抽出保留。 |

## 三、恢复方法

1. 把 `plugins/cordis.patch.yml` 里对应插件的 `- insert:` 段落加回来；
2. 确认 `plugins/` 下插件文件还在（**未删除**）；
3. 部署到目标 profile：`~/.dsh/profiles/<profile>/`；
4. 重启客户端 / 服务（cordis 只在启动时装载，无文件监视器）。

## 四、⚠ 一致性提醒

封存 `ask-telegram` 后，`~/.dsh/AGENTS.md` 中该条远程提问规则**失去实现**（改用官方 user-questions 弹窗）。

- 「任务完成通知纪律」→ **2026-12-06 起重新有效**：`completion-notify` 已恢复启用并回填本仓库，
  `~/.dsh/completion-notify.json` 重新有消费者（本机入口是 desktop profile，已在其 cordis.patch.yml 注册）。
- 密钥面板规则依赖 `secret-gate` → **该插件已保留，规则仍有效**

建议：把「任务完成通知纪律」改为"可选/默认不发"，或删除该条，避免 agent 继续写无人消费的 flag。
