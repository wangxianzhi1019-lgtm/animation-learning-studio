# 维护与测试

## 无构建运行

解压后直接打开根目录 index.html。也可以在项目根目录用任意本地静态服务器预览。所有站内资源都使用相对路径，路由使用 URL 片段，支持部署在子路径中。

保留 assets 和 third-party 目录及许可文件。若要启用 GitHub Pages，可在自行拥有的仓库中选择从发布分支的 / (root) 发布，再测试首页与 #course/0。无需部署密钥或 CI 写入权限。

## 修改资料

- 在 assets/lessons.js 中修改课程、练习或学习馆手记。保留原有资料标识和课程顺序，避免旧收藏失效。
- 模板位于 third-party/templates.js。仅收录已复核的静态 HTML，保留来源和许可证。禁止插入未审查的 HTML、可执行脚本或远程图片。学员输入一律以纯文字呈现。
- 资料中的案例和模型参数具有时效性，实际生成前请核对当前工具支持范围与素材权利。

## 如何检查

日常使用无需安装依赖。开发测试使用 Node.js 和 Playwright。在单独的开发环境准备好 Playwright 及 Chromium 后，从项目根目录运行以下命令。

```sh
node scripts/sync-coach.cjs --check
node tests/smoke.cjs
```

可选用 BROWSER_CHANNEL 环境变量指定已安装的 chrome 或 msedge。也可以把本地站点的完整入口 URL 作为第一个参数，检查 HTTP 访问。请使用不包含片段的入口 URL。

- 检查首页、三个课程、32 份资料、检索、收藏、外部资源入口和关于页。
- 在 320、390、768 和 1366 像素宽度下检查页面是否横向溢出。
- 在独立浏览器上下文中模拟剪贴板成功和失败，校验复制内容。测试不会发起任何 AI 任务。
- 人工检查桌面和手机构图、键盘访问、外链来源和许可。发布时请从干净目录按清单打包，切勿把自己的学习档案或浏览器数据放进发布包。

## 同步陪练入口

九条约定和第一课在 [AGENTS.md](../AGENTS.md) 中维护，三门原题取自 [lessons.js](../assets/lessons.js)。修改后运行 `node scripts/sync-coach.cjs`，再执行上面的检查。命令仅需 Node.js，不访问网络。保留 AGENTS.md 中的课程标记。更新时一并提交静态文件，这样双击 index.html 也能复制全文。

- [coach.txt](../coach.txt) 和 [coach.js](../assets/coach.js) 提供同一段启动指令。前者供直接阅读，后者供离线网页使用。
- [SKILL.md](../skills/anistudio-coach/SKILL.md) 和技能目录下的 LICENSE 也由上述命令生成。单独分享时带上整个技能目录。Claude Code 和 Cursor 的仓库提示分别在 [CLAUDE.md](../CLAUDE.md) 与 [anistudio.mdc](../.cursor/rules/anistudio.mdc)。
- 发布后检查站点根目录下的 coach.txt 能否直接读取。用空白对话分别测试仅发链接、请求安装、首次开课和「我什么都不会」。确认助手没有虚构安装或读取成功，能等待回答并保留学员的原始兴趣。实际表现取决于具体工具。
