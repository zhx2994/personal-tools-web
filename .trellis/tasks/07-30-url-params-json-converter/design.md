# URL 参数与 JSON 互转工具：技术设计

## Boundaries

- 新增独立前端工具模块，不修改现有“URL 组件”工具的语义。
- 转换逻辑保持为无副作用的纯函数，UI 只负责模式、草稿、结果和错误状态。
- 所有输入处理、草稿和复制均在浏览器本地完成，不增加依赖、接口、遥测或远程请求。

## Integration

- 工具 ID 使用 `url-params`，哈希路由为 `#/url-params`。
- 在 `ToolId`、工具注册表和 `App` 的视图映射中注册新工具。
- 页面复用 `TextToolLayout`、`CopyButton` 和 `useDraft`；草稿键由现有
  `personal-tools:draft:<tool-id>` 约定自动生成。
- 更新全局清理文案，使工具数量与实际注册数量一致。

## Transform Contracts

### URL parameters to JSON

1. 拒绝空白输入或只有 `?` 的输入。
2. 去除整体首尾空白和一个可选的开头 `?`。
3. 使用 `URLSearchParams` 解码百分号编码及 `+` 空格。
4. 第一次出现的参数保存为字符串；重复参数按出现顺序提升为字符串数组并继续追加。
5. 使用两空格缩进输出 JSON 对象。

Output type:

```ts
Record<string, string | string[]>
```

### JSON to URL parameters

1. 拒绝空白、无效 JSON、`null`、数组或其他非普通对象根值。
2. 允许属性值为字符串、有限数字、布尔值或 `null`；使用 `String(value)` 生成值。
3. 允许上述原始值组成的非空一维数组；每项输出为同名重复参数。
4. 拒绝对象、嵌套数组、空数组和非有限数字，不生成部分输出。
5. 按 JSON 对象枚举顺序使用 `URLSearchParams.append` 构建不带 `?` 的输出。

## UI Behavior

- 默认模式为“URL 参数转 JSON”。
- 模式切换更新输入/输出标签、主按钮文字和示例；切换时清除旧结果及错误，保留输入便于手动调整。
- 成功时更新结果并清除错误；失败时保留输入并显示中文错误。
- 清空操作同时清除输入、结果和错误。
- 复制、键盘快捷键、触控尺寸、响应式编辑器和剪贴板失败提示沿用共享组件。

## Compatibility and Risks

- `URLSearchParams` 的查询编码规则会把空格序列化为 `+`；这是本工具的标准行为。
- 查询参数没有原生类型，URL 参数转 JSON 时所有标量保持字符串，不进行类型猜测。
- 重复键必须累积而不能覆盖，否则会造成不可见的数据丢失。
- 根对象中整数形式的键受 JavaScript 对象枚举顺序影响；不承诺与源 JSON 文本完全相同的键顺序。

## Release and Rollback

- 复用现有静态站点版本化发布脚本，不改 Nginx 虚拟主机或证书配置。
- 发布前要求单元/组件/E2E、类型检查和构建全部通过，并确认提交已推送到 `origin/main`。
- 发布后验证新哈希路由、主要双向转换流程、静态资源哈希、证书、Nginx 健康和受保护站点指纹。
- 生产验证失败时由发布脚本原子恢复先前 `current` 目标。
