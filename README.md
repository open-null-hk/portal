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

`npm run build` 会先获取 `open-null-hk` 的公开仓库和年度贡献数据，并生成静态内容。公开仓库使用 GitHub REST API，年度贡献使用 GitHub GraphQL API。获取失败时使用已有缓存；没有缓存时构建对应的空状态或不可用状态。

年度贡献查询在 GitHub Actions 中直接使用内置 `GITHUB_TOKEN`，无需额外配置 Secret。本地刷新可设置 `CONTRIBUTIONS_TOKEN` 或 `GITHUB_TOKEN`，也可以直接使用已有缓存。令牌只存在于构建环境中，不会写入网站产物。

## 部署与数据更新

推送到 `main` 分支后，`.github/workflows/deploy.yml` 会自动构建并部署。工作流每天定时刷新公开仓库数据，也支持手动触发。构建环境可使用 `GITHUB_TOKEN` 提高 API 配额，令牌不会写入网站产物。

自定义域名保存在 `public/CNAME`。
