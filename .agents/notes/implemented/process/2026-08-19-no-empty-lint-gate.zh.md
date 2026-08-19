# Agent Note: 以 `no-empty` 为空块惯例建立门禁

Status: implemented

[English](2026-08-19-no-empty-lint-gate.md) | 中文

## 问题

[`AGENTS.md`](../../../../AGENTS.md) 要求空 `catch` 写明它吞掉了什么，以及为什么其他路径不会到达这里，却没有任何命令强制执行这条要求。

一次仓库扫描表明这条惯例本已被遵守：`packages`、`apps`、`examples`、`scripts`、`website` 与 `native` 中没有一个空 `catch` 块。当下的遵守情况并不能保证下一次贡献同样合规，而本仓库早已决定：可机械检查的承诺归门禁，而不归评审（[质量门禁](2026-06-11-quality-gates.md)）。

## 决策

在 [`.oxlintrc.json`](../../../../.oxlintrc.json) 的共享严格规则 override 中把 `no-empty` 启用为 error，使它同等适用于包源码、测试、apps、examples、scripts 与 website。

Oxlint 的 `no-empty` 接受块内含注释的写法，因此启用后的规则恰好放行文档规定的形式，拒绝不带注释的裸写法。惯例与检查由此共用同一份定义，不存在需要额外保持对齐的规则专用选项。

唯一一处既有报告，是 agent loop（智能体循环）驱动中一个有意为之的空 `while` 体：`turn()` 执行该步骤，并报告是否还欠一个步骤。现在这句话已作为注释写在那里。

## 验证

在 `packages apps examples scripts website native` 上运行 `oxlint -A all -D no-empty` 没有报告任何违规。`dsh-agent-loop` 包的测试套件通过：18 个文件、329 个测试。

## 考虑过的替代方案

**把这条规则留给评审。**不予采纳：它正属于本仓库早已交给门禁的那类承诺，而一次证明当下合规的扫描，对下一个空块什么也说明不了。

**只针对 `catch` 的规则。**不予采纳：`no-empty` 以同一条约定覆盖 `catch` 和其他每一种空块，更窄的规则只会增加配置，并让其余空块无人认领。

**`allowEmptyCatch`。**不予采纳：该选项豁免的恰恰是 `AGENTS.md` 要求写注释的那种结构。

## 后果

新的空块在写明它吞掉了什么之前无法通过 lint，因此解释会在作者还知道原因时就写下来。

该规则也会报告 `catch` 以外的空块，本仓库把它们视为同一项义务：空的块体要说明自己为什么是空的。
