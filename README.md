# Between Modes / 切换之间

陆逾轩的毕业设计线上作品页。英文与中文可切换，包含 Project、Films、Archive 三个标签。

- Archive 提供完整 77 页预览；悬停预览热区后使用滚轮或触控板翻页，手机支持左右滑动，并保留页码跳转。
- Films 提供 1 分 16 秒的《空椅》和 4 分 41 秒的完整展陈讲解，均可在线播放或下载 1920×1080 MP4。展陈讲解使用英文旁白和中英文字幕，讲解配乐为 biosphere 的《down by the brook》，片尾接《空椅》。
- 进入 Films 时只加载两张封面。点击展陈讲解会播放 31.9 MB 的 1080p 网页版，下载按钮提供 166.6 MB 的预审原片。点击《空椅》后才加载其高清片源。离开影片页会停止传输，再点播放可从上次的位置继续。
- Archive 提供 8 项下载：A3 毕业设计手册（77 页 PDF）、同版可编辑 PPTX、中英文简介、过程档案、15 页建筑图纸册、两层建筑 DWG、关键空间详图 DWG、全楼 SketchUp 模型。

## 构建与部署

源码和页面视觉资源在 `web/`。较大的正式资料与影片作为 `assets-v4` Release 的分段附件保存，构建时校验 SHA-256 后还原到网站中，访客通过网站同源地址浏览和下载。

使用 Node.js 22 或更新版本：

```sh
node scripts/build.mjs
node scripts/check.mjs
```

Vercel 使用仓库根目录的 `vercel.json` 自动构建，输出目录为 `dist/`。首次构建前应确保 Release 的附件已全部发布。部署完成后可在 Vercel 项目中绑定自有域名。

当前作品首页为 <https://between-modes-luyuxuan.vercel.app/>。官网下载版封面的「ONLINE VERSION」链接、末页二维码、网址和链接均指向首页。Archive 的二维码可直接下载打印。
