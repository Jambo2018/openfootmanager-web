# Publishing the product site · 发布产品官网

Edit [English](../../README.md) and [简体中文](../../README.zh-CN.md) together. The site reads the introduction, six sections, images and version directly from the repository. Keep the headings in the same order. The first section uses the tactics screenshot as the hero. Diagrams live in [art.mjs](art.mjs). The four screenshots show a locally generated fictional career.

从仓库根目录运行以下命令。使用 Node 24 和 pnpm 11。修改图解源文件后重新生成 SVG，并将其和双语文档一起提交。官网直接读取两份 README 和项目版本。请保持两种语言的六个章节顺序一致。

```sh
pnpm --dir docs/product install --frozen-lockfile --ignore-scripts
node docs/product/art.mjs
node docs/product/build.mjs
node --test docs/product/site.test.mjs
python3 -m http.server 8070 --bind 127.0.0.1 --directory docs/product/dist
```

Every push to master triggers [Pages](../../.github/workflows/pages.yml). Only a checked static build is deployed. If a run fails, inspect the Actions logs, fix the source and push again. A manual dispatch from master can also republish. The footer identifies the source commit. The Rust service runs separately.

每次推送至 master 都会触发构建。仅发布检查通过的静态产物。失败时查看 Actions 日志，修复后再次推送，也可从 master 手动重跑。页脚标明来源提交，游戏服务需单独部署。
