# URL 参数与 JSON 互转工具：执行计划

## Implementation

- [x] 新增纯转换模块及测试，覆盖基础转换、百分号/加号解码、重复键、原始值数组、
      空输入、无效 JSON、非对象根值、嵌套值、空数组和非有限数字。
- [x] 新增工具组件及交互测试，覆盖两个模式、示例、清空、错误保留、结果复制可用性和模式切换。
- [x] 注册 `url-params` 工具、视图与哈希路由，并更新本地数据清理文案。
- [x] 更新应用、导航、哈希状态和端到端测试，使新工具可发现、可直接访问、可恢复独立草稿。
- [x] 扩展隐私和响应式浏览器验证，确认输入不进入 URL/请求且移动端无横向溢出。

## Validation

- [x] 运行新工具的聚焦单元和组件测试。
- [x] 运行 `npm run test:run`。
- [x] 运行 `npm run typecheck`。
- [x] 运行 `npm run build`，确认 `dist/index.html` 和哈希资源存在。
- [x] 运行 `npm run test:e2e`，并用真实桌面/移动浏览器检查主流程、错误、键盘、复制和控制台。
- [x] 调度 `trellis-check`，修复经代码验证的发现并重跑受影响检查。

## Git and Release

- [ ] 检查差异和工作区所有权，只暂存本任务拥有的功能、测试和任务文件。
- [ ] 创建聚焦提交，推送 `main`，确认本地 `HEAD` 与 `origin/main` 一致。
- [ ] 在环境可能漂移时先运行发布脚本 `--dry-run`，然后执行正式版本化发布。
- [ ] 独立验证公开站点、新工具路由及主流程，以及产物哈希、Nginx、证书、受保护配置和回滚目标。
- [ ] 记录部署功能 SHA、发布标识和验证证据；完成 Trellis 规范检查、归档与日志。

## Risky Files and Rollback Points

- `src/state/hashTool.ts`、`src/tools/registry.ts`、`src/App.tsx` 会影响全部工具的发现和路由；
  变更后必须回归现有四个工具。
- `tests/e2e/tools.spec.ts` 是跨工具主流程，新增覆盖不能降低原有隐私和响应式断言。
- 不重构共享布局或存储架构；若现有抽象不足，只做本工具所需的最小兼容扩展。
- 代码回滚以聚焦 Git 提交为边界；生产回滚以发布前捕获的 `current` 目标为边界。

## Validation Evidence

- `npm run test:run`: 14 个测试文件、67 项测试通过。
- `npm run typecheck`: 通过。
- `npm run build`: 通过，生成 `dist/index.html`、哈希 CSS 和哈希 JavaScript。
- `npm run test:e2e`: 桌面和移动 Chromium 共 12 项通过。
- Trellis 独立全量复核：未发现代码缺陷；同步了 README 和部署路由清单。
- 真实浏览器：双向转换、重复参数、嵌套值错误、桌面/移动导航和控制台通过；
  验收期间发现并修复缺失 favicon 导致的 404。
