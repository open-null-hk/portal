# Portal

`www.null.hk` 的开源门户，使用 Vue 3、Vite 和 UnoCSS 构建，通过 GitHub Actions 发布到 GitHub Pages。公开项目内容来自 GitHub REST API。

## 本地开发

```sh
npm install
npm run data:github
npm run dev
```

开发服务使用已生成的 `src/generated/repositories.json`，不会在开发过程中持续请求 GitHub。

## 构建与预览

```sh
npm run build
npm run preview
```

`npm run build` 会先获取 `open-null-hk` 的公开仓库并生成静态数据。获取失败时使用已有缓存；没有缓存时构建空状态页面。

## 部署与数据更新

推送到 `main` 分支后，`.github/workflows/deploy.yml` 会自动构建并部署。工作流每天定时刷新公开仓库数据，也支持手动触发。构建环境可使用 `GITHUB_TOKEN` 提高 API 配额，令牌不会写入网站产物。

自定义域名保存在 `public/CNAME`。
