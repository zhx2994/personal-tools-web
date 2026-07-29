# 个人工具箱

一个完全在浏览器本地运行的静态工具网站，包含 JSON、Base64、URL 组件和时间戳转换。

## 本地运行

```bash
npm install
npm run dev
```

## 验证与构建

```bash
npm run test:run
npm run build
npm run test:e2e
```

生产文件位于 `dist/`。

## 部署到现有 Nginx

1. 在服务器创建一个版本目录，例如 `/var/www/personal-tools/releases/2026-07-29/`。
2. 将 `dist/` 内的全部文件上传到该版本目录。
3. 将 `/var/www/personal-tools/current` 软链接切换到新版本目录。
4. 复制 `nginx/personal-tools.conf`，把 `tools.your-domain.invalid` 替换为实际域名，把 `root` 替换为实际 `current` 目录。
5. 按服务器现有方式启用 HTTPS。
6. 检查 Nginx 配置并平滑重载。
7. 访问 `https://实际域名/#/json` 验证站点。

如果只允许个人访问，可在 Nginx 层增加 IP 白名单或 Basic Auth，不需要修改前端。

## 隐私

转换逻辑不调用后端接口。输入草稿仅保存在当前浏览器的 `localStorage`，可以通过侧栏“清除本地数据”删除。

## 新增工具

1. 在 `src/tools/<tool-name>/` 创建纯转换函数、测试和界面组件。
2. 把工具标识加入 `src/state/hashTool.ts` 的 `TOOL_IDS`。
3. 把导航元数据加入 `src/tools/registry.ts`。
4. 把界面组件加入 `src/App.tsx` 的 `toolViews`。
5. 为核心转换、组件操作和移动端入口补充测试。
