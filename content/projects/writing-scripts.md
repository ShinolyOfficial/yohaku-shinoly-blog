---
name: 写作系统脚本集
slug: writing-scripts
date: 2026-06-18T10:00:00+08:00
status: 归档
tags: [脚本, 工作流]
description: 一组只服务于一个人的小脚本：收集、去重、导出、发布前检查。
order: 3
---

写文章之外的所有事，都交给脚本。

## 清单

1. `collect`：把零散的句子收进一个纯文本文件
2. `dedupe`：合并重复的片段，保留最早的那条
3. `check`：发布前检查标题长度、摘要、死链
4. `export`：把草稿导出成 Markdown + frontmatter

## 为什么不用现成工具

因为现成工具会不断提醒你「还有更多功能」。这组脚本不会。
