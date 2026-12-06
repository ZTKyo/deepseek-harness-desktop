# 退役记录：SUPERVISOR 控制面 / LEARN 学习子系统 / completion-notify

日期：2026-12-06
决定人：业主（明确指示「退役」「手机通知移除」）
性质：治理决定记录（append-only，不改写历史判定）

## 一、退役范围

| 项 | 组成 | 原属阶段 |
|---|---|---|
| SUPERVISOR 控制面 | `plugins/supervisor-bridge.mjs`、`supervisor-bridge-core.mjs`、`supervisor-bridge-test.mjs` | 02.75 |
| LEARN 学习子系统 | `plugins/learn.mjs`、`learn-core.mjs`、`learn-candidate.mjs`、`learn-gap-veto.mjs` | 04 |
| 完成通知 | `plugins/completion-notify.mjs` | 无阶段（工具） |

## 二、为什么退役（三条，均为实测事实）

1. **三者都已不在发布集合内。** 2026-12-05 的插件去重（PR #108）已把它们移出
   `plugins/cordis.patch.yml`；现役生产 profile（`~/.dsh/profiles/desktop`）只注册
   5 个自研插件，不含上述任何一项。
2. **在新基座上它们事实上跑不通。** 2026-12-06 把 CI 基座换成生产实际版本
   `dsh@0.2.2-rc.5` 后实测：
   - SUPERVISOR：它走宿主的旧回环 RPC `POST /api/<method>`，该通道已不存在
     （宿主改为自带 `@deepseek-ai/dsh-api-gateway`，旧路径返回 401／404）；
   - LEARN：真事务腿 `want COMMITTED` 实际落到 `SAFE_MODE`，且
     `promotion_receipts_missing`。
3. **继续用它们当合并门会冻结整个仓库。** 分支保护要求 PR 必须通过这三道必需检查；
   已下线组件在新基座上必然红 ⇒ 任何 PR 都合不进去。

## 三、CI 处置

- `ci-level3.yml` 删除两个步骤（整步移除，**不是**放宽断言）：
  - `P2.75 Supervisor isolated real E2E (...)`
  - `P4 LEARN AC6 real promotion e2e (...)`
- 连带效果：单次 L3 冒烟从约 19 分钟回落到约 7–9 分钟。
- 未删除任何测试源码：**源码与测试文件全部保留**，需要时可手动重跑取证。
  这正是「退役」与「删除」的区别。

## 四、同时移除的完成通知

`completion-notify` 当日曾短暂恢复（PR #110），业主随后明确要求移除，故：

- 仓库 `plugins/cordis.patch.yml` 与现役 `profiles\desktop\cordis.patch.yml` 双双不再注册；
- `~/.dsh/AGENTS.md` 与工作区 `AGENTS.md` 的「任务完成通知纪律」已改为「已下线，勿再写 flag」；
- 插件源码保留（不删），需要时重新登记并重启客户端即可恢复。

## 五、保留与不影响的部分

- 下列阶段的历史判定**不被本记录改写**，仍是当时的事实：01、02、02-SH、02.5、02.6、
  02.75、03、04 的验收与报告全部保留在 `docs/roadmap/reports/` 下。
- 分支 `p4_5-official-base-alignment`、`phase-02-8-watchdog-mobile-monitor` 保留。
- 不影响已发布能力：router、keepalive、computer-use、secret-gate 四件套照常工作。

## 六、复活条件（如将来需要）

1. SUPERVISOR：把 `supervisor-bridge.mjs` 的宿主通道从 `POST /api/<method>`
   改为 `@deepseek-ai/dsh-api-gateway` 的客户端 API，再把它加回 L3 必需门。
2. LEARN：把事务晋升链路移植到 0.2.2 语义（`SAFE_MODE` 的来源需先定位），
   并重新接上 `tests/learn/*` 的 AC6 门。
3. 完成通知：把 `completion-notify.mjs` 登记进 profile 的 `cordis.patch.yml`，
   重启客户端（客户端无插件热重载）。

## 七、已知代价（如实登记）

- 撤掉这两道端到端门之后，仓库失去了「监督控制面」与「学习子系统」的自动回归保护；
  由于两者都不再随产品发布，**当前没有受影响的发布物**，但若将来复活必须先补回门禁。
