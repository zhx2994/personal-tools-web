---
version: 1.1
name: personal-tools-web-design-system
based_on: Vercel Light Precision + Bright Daylight Azure Palette
description: >-
  Bright, sunlit, light-first precision design language for a scalable local-only
  personal developer tools web app. Anchored on airy sky-white canvas (#f7f9fc),
  pure-white elevated cards (#ffffff), bright electric azure primary actions (#0070f3),
  soft category-coded icon tiles, warm gold favorites (#f59e0b), and fresh emerald
  local-status cues (#10b981).
---

# DESIGN.md — 个人工具箱设计规范（晴空亮色版）

> 本规范延续 Vercel 的高信噪比布局、1px 极细线框与等宽技术细节，并采用更通透明快的**晴空亮蓝浅色系**，作为本项目所有现有与新增工具页面的唯一视觉与交互规范。

## 1. Visual Theme & Atmosphere

- **氛围定位**：明快、通透、轻盈的日间开发者工作台。用纯白卡片与极轻晴空微光底布消除沉闷灰黑感，同时保持高可读性与零视觉噪音。
- **单一亮浅主调**：专注打磨明亮浅色主题下的通透层次与高对比度（主操作蓝与白字满足 WCAG AA ≥ 4.5:1）。
- **表面四阶梯**：
  1. 页面底布 `--canvas-soft`: `#f7f9fc`（顶部叠加极淡天蓝日光晕，清爽不泛灰）
  2. 卡片 / 编辑器 / 弹窗 / 顶栏 `--canvas`: `#ffffff`
  3. 嵌槽 / 面板标题栏 / 分段底轨 `--canvas-soft-2`: `#f1f5f9`
  4. 主操作高亮 `--primary`: `#0070f3`（文字 `--on-primary`: `#ffffff`）

## 2. Color Palette & Roles

| Token | Hex / Value | Role |
|---|---|---|
| `--primary` | `#0070f3` | 主按钮填充、激活分类标签、焦点边框、拖拽高亮、品牌主色 |
| `--primary-hover` | `#0060df` | 主按钮悬停态 |
| `--primary-soft` | `#eff6ff` | 轻强调底色、已复制底色、命令面板高亮行、时间戳结果卡片底色 |
| `--primary-border` | `#bfdbfe` | 卡片悬停描边、轻强调区域 1px 描边 |
| `--on-primary` | `#ffffff` | 主按钮与激活标签文字 |
| `--ink` | `#0f172a` | 标题、正文主文字与代码输入文字（深石板蓝黑，比纯黑更柔和通透） |
| `--body` | `#475569` | 副标题、说明文案、次级按钮与图标 |
| `--mute` | `#64748b` | 占位符、字符统计、分类标签、快捷键提示 |
| `--canvas` | `#ffffff` | 顶栏、工具卡片、输入/输出编辑区、命令面板弹窗 |
| `--canvas-soft` | `#f7f9fc` | 全局页面画布、编辑器表头 |
| `--canvas-soft-2` | `#f1f5f9` | 悬停底色、分段控件底轨、`<kbd>` 键帽 |
| `--hairline` | `#e2e8f0` | 1px 标准分割线、卡片边框、表单边框 |
| `--hairline-strong` | `#94a3b8` | 次级悬停边框、拖拽分隔条默认色 |
| `--emerald` | `#059669` | 本地运行状态文字与安全盾图标 |
| `--emerald-soft` | `#ecfdf5` | 本地运行徽标浅绿底色 |
| `--emerald-border` | `#a7f3d0` | 本地运行徽标 1px 描边 |
| `--gold` | `#f59e0b` | 收藏星标高亮色 |
| `--gold-soft` | `#fffbeb` | 收藏星标悬停微底色 |
| `--error` | `#dc2626` | 校验失败、格式错误图标与警示文字 |
| `--error-deep` | `#b91c1c` | 错误提示深红文字 |
| `--error-soft` | `#fef2f2` | 错误横幅背景 |
| `--error-border` | `#fecaca` | 错误横幅 1px 描边 |
| `--focus-ring` | `rgba(0, 112, 243, 0.2)` | 键盘焦点亮蓝光环 |

### 分类图标柔彩系统（轻量区分，不喧宾夺主）

| Category | Background | Border | Icon Color |
|---|---|---|---|
| `data`（数据格式） | `#eff6ff` | `#dbeafe` | `#0070f3` |
| `encoding`（编码转换） | `#ecfeff` | `#cffafe` | `#0891b2` |
| `security`（安全摘要） | `#ecfdf5` | `#a7f3d0` | `#059669` |
| `text`（文本处理） | `#fff1f2` | `#fecdd3` | `#e11d48` |
| `time`（时间日期） | `#fffbeb` | `#fde68a` | `#d97706` |
| `generator`（生成工具） | `#fff7ed` | `#fed7aa` | `#ea580c` |
| 其他未来分类默认 | `#f0f9ff` | `#bae6fd` | `#0284c7` |

## 3. Typography Rules

- **无外部字体请求**：保持纯本地运行，使用高质量本地几何无衬线与等宽字体栈：
  - Sans：`Geist, Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif`
  - Mono：`Geist Mono, "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`
- **字重上限为 600**：标题 `600`，按钮/强调 `500`，正文 `400`。
- **等宽字体边界**：Mono 仅用于代码/数据编辑器、技术眉标、字符数统计、时间戳读数、分类标识与快捷键键帽；正文说明一律使用无衬线体。

## 4. Shapes, Elevation & Spacing

- **统一应用内圆角体系**：
  - `--radius-xs`: `4px`（`<kbd>` 键帽、微型徽标）
  - `--radius-sm`: `6px`（按钮、输入框、分段项、分类筛选标签）
  - `--radius-md`: `8px`（工具卡片、编辑区面板、工具栏、结果面板）
  - `--radius-lg`: `12px`（`⌘K` 命令面板、错误恢复面板）
- **轻盈清透阴影**（配合 1px 细描边）：
  - 默认卡片：`0 1px 2px rgba(15, 23, 42, 0.03), 0 2px 6px rgba(15, 23, 42, 0.02)`
  - 卡片悬停：`0 4px 14px -4px rgba(0, 112, 243, 0.14), 0 2px 4px rgba(15, 23, 42, 0.04)`
  - 命令面板弹窗：`0 4px 12px rgba(15, 23, 42, 0.06), 0 24px 40px -12px rgba(15, 23, 42, 0.16)`
- **4px 基准间距**：`4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 / 48px`。

## 5. Architecture & Scalable Navigation

延续双视图 + 全局速搜架构：
1. **统一极简顶栏（60px sticky）**：亮蓝渐变品牌标识（点击返回 `#/`）+ 工具页 `/` 面包屑 + `⌘K` 速搜按钮 + 金星收藏开关 + 翠绿本地运行徽标 + 清除本地数据。
2. **工具总览首页（`#/`）**：紧凑页头 + 即时搜索（`/` 聚焦）+ 分类筛选条 + 最近使用快捷条 + 自适应 3/2/1 列工具卡片网格（分类柔彩图标 + 草稿蓝点 + 收藏金星）。
3. **专注工具页（`#/<toolId>`）**：100% 宽度留给工作区；文本工具工具栏仅当前默认/上次执行操作为亮蓝主按钮，其余并行操作为白底线框按钮，点击即刻执行。
4. **全局命令面板（`⌘K` / `Ctrl+K`）**：任意页面呼出，支持模糊搜索与全键盘切换。

## 6. Component & Accessibility Guardrails

- 主要按钮、收藏星标、复制、放大、顶栏图标等触控目标均 ≥ `44×44px`。
- 禁止按钮内嵌按钮；动效严格响应 `prefers-reduced-motion: reduce`。
- 所有文字/按钮前景色与背景色满足 WCAG AA 可读对比度。

## 7. Do's and Don'ts

### Do
- 使用 `--primary`（`#0070f3`）作为清晰明亮的视觉主焦点，搭配纯白卡片保持空气感。
- 仅在工具图标底盒使用柔和低饱和度分类色，保持内容区干净不花哨。
- 新增工具在 `src/tools/registry.ts` 注册即可自动复用对应分类柔彩与全站检索。

### Don't
- 不使用大面积厚重深灰/纯黑块压低页面明度。
- 不在正文区域使用高饱和彩虹渐变或超过 600 的粗黑字重。
- 不回归常驻左侧边栏或移动端原生 `<select>` 下拉框。
