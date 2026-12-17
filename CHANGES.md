# CHANGES

## 2026-12-14 部署
- Changed: `.gitignore`（Vercel CLI 自动加了 `.vercel`）；新建 Vercel 项目 `insitu`（Yue's projects，CLI 部署，没有接 GitHub 自动部署）
- Why: 上线给录屏和发帖用。Production 在 https://insitu-omega.vercel.app ；`insitu.yue.lu` 已加到项目里，Cloudflare 的 CNAME `insitu → cname.vercel-dns.com`（DNS only / 灰云）12-16 已加。
- Risk: 没接 git，以后改了 `index.html` 要手动 `npx vercel deploy --prod`。
- Test Checklist:
  - [x] 线上 200，CSP / Referrer-Policy / nosniff 三个 header 都在；`/.local/*`、`/README.md`、`/index.html` 都是 404
  - [x] Chrome 里 Stairs demo 正常渲染，控制台无报错
  - [x] (2026-12-16) insitu.yue.lu：Cloudflare CNAME 灰云已加，Let's Encrypt 证书签到 2027-03-16，200，三个 header 在，http → https 308
  - [ ] 未测：线上导出 PSD / PNG（本地在同一 CSP 下测过）；Firefox、Safari

## 2026-11-17
- Changed: `index.html`, `README.md`, `dist/insitu.html`
- Why: Yue 的场景里有重复的画面，有的一模一样，有的同尺寸不同内容，还有"墙上三幅各显示一张大图的一部分"（赞助常用）。新增：Duplicate（⌘D，默认 linked＝同一张 artwork、PSD 里同一个 smart object）；Unlink（单独一份）；linked 一组可"Split image across them"（按照片里从左到右平分）或"Whole image on each"。给一个 linked 表面换 artwork 时整组一起换。列表里 linked 的有 🔗。每个表面新增可选 `crop`（artwork 的一部分），楼梯也支持。
- Risk: 旧项目没有 crop，等于整张。Remove artwork 只影响当前表面。Split 不含间隙：artwork 按面板总宽设计，面板之间的空隙不占画面。
- Test Checklist:
  - [x] Wall demo 复制成三块并 split：各显示 1/3；PSD 里 1 个内嵌文件、3 组，外推角点与透视计算一致
  - [x] Unlink 后变独立；⌘Z 恢复 linked；给 linked 的一块换图整组都换
  - [ ] requires user verification: 真实项目里复制摆放、在 Photoshop 里改一次 linked 组是否全部更新

## 2026-11-16 (6) 发布准备
- Changed: `tools/build.mjs`, `dist/insitu.html`, `index.html`, `README.md`, `docs/*.jpg`, `vercel.json`；git 历史压成一个 commit
- Why: 恢复单文件（ag-psd 以文本嵌入，导出 PSD 时才运行，1 MB）；README 重写（楼梯、画布尺寸、PSD 结构、隐私），配图全部由 demo 生成；清掉历史里的场馆名；Vercel 配置带 CSP `connect-src 'none'`，浏览器层面禁止任何网络请求。
- Risk: 改 index.html 后要重跑 `node tools/build.mjs` 再 commit，否则 dist 过期。旧历史只留在本地 tag `pre-squash`。
- Test Checklist:
  - [x] dist/insitu.html 单独打开：demo、导出 PSD（不访问 vendor/）、PNG 正常
  - [x] 加上 CSP 后全部功能正常，外部请求被拦
  - [ ] requires user verification: README 文字和配图是否代表你想讲的故事

## 2026-11-16 (5)
- Changed: `index.html`
- Why: 导出的 PSD 打开后只有纯 artwork，PNG 里的光影没了，回 Photoshop 要重做；扶手等遮挡要逐级抠。现在每个表面在 PSD 里是一个组：组上带白色蒙版（涂一次黑，所有级和光影一起被挡住）；组内最上面两层是 InSitu 算的光影——"Light · shadows" Multiply、"Light · highlights" Color Dodge，叠起来正好等于 PNG 预览，可调透明度或关掉。单面表面也改成组。
- Risk: artwork 有透明区域时，光影层会压暗那里的照片（光影层按表面形状铺，不按 artwork 透明度）。PSD 体积变大（每表面多两张整图大小的层）。
- Test Checklist:
  - [x] Photopea 合并后的结果与 app 预览平均差 0.5/255
  - [x] 组蒙版、Multiply / Color Dodge 层读回正确
  - [x] (2026-11-16 Yue) Photoshop 里看到组蒙版和光影层

## 2026-11-16 (4)
- Changed: `index.html`
- Why: Yue 要填每级立面的宽高，直接告诉她画布该设多大。楼梯面板新增 Artwork size：填一级立面宽、高和单位 → 显示画布 = 宽 × (高 × 总级数) 和比例；已放 artwork 比例偏差 ≥2% 时提示会被压扁/拉高多少。尺寸存进项目文件。
- Risk: 只读不改几何；旧项目没有 size 字段，显示提示语。
- Test Checklist:
  - [x] 120 × 7 in、12 级 → 120 × 84 in；demo artwork 1.47:1 提示压扁 3%；改成 6.8 in 后提示消失
  - [ ] requires user verification: 用 vendor 给的真实尺寸填一次，看提示是否好懂

## 2026-11-16 (3)
- Changed: `index.html`, `vendor/ag-psd.js` (+ LICENSE)
- Why:
  - Demo 会静默覆盖整个项目、撤销回不去 → Demo 移出顶栏（开始页 + 左栏 Examples）；Demo / Open / 换照片前先确认，并留一个整项目的撤销点（⌘Z 连照片和 artwork 一起回来）；Guides 改成开关；自动存到浏览器（IndexedDB），开始页有 "Restore last session"。
  - 楼梯：8 个角点（最底和最顶一级 riser），中间各级用双轨 homography 算出（对 3D 模型误差 < 1e-12 px）；artwork 横切成条，从下往上编号；"Steps below this flight / Total steps" 支持平台分段；点一级可单独微调四角；楼梯整体光照按整段平均，暗处的级保持暗。新增 Stairs demo（3D 生成，不含外部图片）。
  - PSD 导出（beta）：每级一个 smart object，全部引用同一份内嵌 artwork；整张 artwork 按该级平面外推摆放，蒙版切到该级。太陡外推越过地平线的级自动退回为单独一条（toast 会提示）。
- Risk: ag-psd 目前是单独的 `vendor/` 文件（约 1 MB），点导出时才加载——单文件 HTML 的约束暂时破了，发布前要内联或做 build。撤销栈现在混了整项目快照。旧项目文件照常能开。
- Test Checklist:
  - [x] Wall demo 覆盖 Stairs demo 后 ⌘Z 回到楼梯（照片、artwork 都在）
  - [x] 刷新页面出现 Restore，点了恢复
  - [x] 楼梯算出的 12 级与 3D 模型逐角吻合；单级微调只动该级；撤销正常
  - [x] PSD 在 Photopea 打开：12 个 smart object、共用一个文件；在 Photopea 里编辑一次内容（反相），12 级全部按各自位置重绘，蒙版正确
  - [x] (2026-11-16 Yue) Photoshop 打开 smart object 内容是整张 artwork
  - [x] (2026-11-16 Yue) 同一 PSD 在**真正的 Photoshop** 里打开、双击任一级编辑、保存后全部更新（Photopea 不等于 Photoshop）
  - [ ] requires user verification: 用真实楼梯照片摆 8 个点，看中间各级是否贴合

## 2026-11-16 (2)
- Changed: `index.html`, `README.md`, `.gitignore`
- Why: 替换照片里已有的画面时，旧画面会透过新设计。新增光照模式 "Surrounding wall"（新表面默认）：只读表面四边外侧一圈的亮度，鲁棒拟合平滑光照（只取亮度、不带色偏，曲率项加阻尼，范围限 0.55–1.45），被邻近 banner 等干扰的采样点自动剔除并在画面上标红。旧模式改名 "Wall underneath"，空墙用。新增 "Fabric texture" 滑块（默认 0，强度封顶）保留褶皱。demo 场景加了一张旧画面。
- Risk: 底图纹理改成带 mipmap；v0.1 存的项目读回时默认旧模式（per-pixel），外观不变。
- Test Checklist:
  - [x] demo：旧模式下旧条纹和圆透出，新模式下干净
  - [x] 真实场馆实拍（仅本地 `.local/`，不进 repo）：盖住旧 banner 不透出；光照 0.77–1.27、无色偏
  - [x] JSON 往返保留 light/fabric；旧文件读回为 pixel 模式；控制台无报错
  - [ ] requires user verification: 用你自己的 vendor 照片试 Surrounding wall，看光照是否可信
  - [ ] 已知：Fabric texture 在没有褶皱的 banner 上只会带出旧画面的淡痕，默认保持 0
  - [ ] 已知：artwork 会被拉伸到表面形状（比例不对时 logo 变形），留给尺寸核对一起解决

## 2026-11-16
- Changed: `index.html` (new), `README.md`, `LICENSE`
- Why: v0.1 单面模式：底图 + 4 角 homography 贴图（WebGL 2 逐像素反算）、融入度滑块、存取 JSON、导出带标注的 PNG、内置 demo 场景。
- Risk: 新项目，无既有功能可破坏。
- Test Checklist:
  - [x] Demo 场景渲染、阴影透过 artwork（浏览器内验证）
  - [x] 鼠标拖角点、undo、JSON 存取往返、PNG 导出（1600×1000）、SVG artwork 栅格化
  - [ ] requires user verification: 用文件选择器 / 拖放上传真实 vendor 照片和真实 artwork
  - [ ] requires user verification: 触控板双指平移、捏合缩放的手感；放大镜够不够用
  - [ ] requires user verification: 融入度在真实照片上的效果（demo 是合成图）
  - [ ] 未测：Safari、Firefox；超过 8192 px 的底图
