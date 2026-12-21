# Portal

`www.null.hk` 的静态门户，使用 Vue 3、Vite 和 UnoCSS 构建，通过 GitHub Actions 发布到 GitHub Pages。

## 本地开发

```sh
npm install
npm run dev
```

## 构建与预览

```sh
npm run build
npm run preview
```

推送到 `main` 分支后，`.github/workflows/deploy.yml` 会自动构建并部署。自定义域名保存在 `public/CNAME`。
