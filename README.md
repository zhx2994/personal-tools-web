# 个人工具箱

一个完全在浏览器本地运行的静态工具网站，采用「工具总览首页 + 专注工具页 + `⌘K` 全局速搜」结构，当前内置 11 个常用工具（JSON、Base64、URL 组件、URL 参数 ↔ JSON、字符串转义 / Unicode、JWT 解析、哈希 & HMAC、文本对比、时间戳、Cron 表达式、UUID & 随机密钥），并可平滑扩展至数十个个人工具。

视觉规范见根目录 [`DESIGN.md`](./DESIGN.md)。

## 本地运行

```bash
npm install
npm run dev
```

## 验证与构建

```bash
npm ci
npm run test:run
npm run typecheck
npm run build
npm run test:e2e
```

生产文件位于 `dist/`，线上服务器不需要安装 Node.js。

## 部署到现有 Nginx

1. 在服务器创建一个版本目录，例如 `/var/www/personal-tools/releases/2026-07-29/`。
2. 将 `dist/` 内的全部文件上传到该版本目录，例如：

   ```bash
   rsync -av --delete dist/ deploy@your-server:/var/www/personal-tools/releases/2026-07-29/
   ```

3. 将 `/var/www/personal-tools/current` 软链接切换到新版本目录。
4. 复制 `nginx/personal-tools.conf`，把 `tools.your-domain.invalid` 替换为实际域名，把 `root` 替换为实际 `current` 目录。
5. 按服务器现有的证书签发和续期方式启用 HTTPS；示例配置只监听 HTTP，不替代现有的 TLS 终止、证书续期或 HTTP 到 HTTPS 跳转。
6. 在服务器检查配置，通过后再平滑重载：

   ```bash
   sudo nginx -t
   sudo systemctl reload nginx
   ```

7. 访问 `https://实际域名/`（工具总览）或 `https://实际域名/#/json` 验证站点。

部署前也可以在本机使用 Docker 仅做语法检查（不会修改服务器）：

```bash
docker run --rm \
  -v "$PWD/nginx/personal-tools.conf:/etc/nginx/conf.d/default.conf:ro" \
  nginx:alpine nginx -t
```

如果只允许个人访问，可在 Nginx 的 `server` 或 `location /` 中增加 Basic Auth，不需要修改前端：

```nginx
auth_basic "Personal tools";
auth_basic_user_file /etc/nginx/.htpasswd-personal-tools;
```

密码文件应在服务器上用现有凭据管理流程创建，并限制读取权限。也可以使用服务器已有的 IP 白名单方案。

回滚时，将 `current` 软链接重新指向上一个版本目录，运行 `nginx -t`，然后平滑重载。

## 隐私

转换逻辑不调用后端接口，也不请求外部字体或统计脚本。输入草稿、收藏和最近记录仅保存在当前浏览器的 `localStorage`，可以通过顶栏“清除本地数据”一键删除。

## 新增工具

1. 在 `src/tools/<tool-name>/` 创建纯转换函数、测试和界面组件（文本双栏类工具直接复用 `src/components/TextToolLayout.tsx`，界面规范遵循 `DESIGN.md`）。
2. 把工具标识加入 `src/state/hashTool.ts` 的 `TOOL_IDS`。
3. 在 `src/tools/registry.ts` 注册工具元数据（`id`、`label`、`description`、`category`、`keywords`、`icon`、`component`），即可自动接入首页卡片、分类筛选、搜索、收藏、最近使用与 `⌘K` 命令面板。
4. 为核心转换与界面交互补充测试。
