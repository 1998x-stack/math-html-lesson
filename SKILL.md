---
name: math-html-lesson
description: 将用户提供的数学题（文字、截图、讲义、试卷）转化为逐页翻页、可视化、分步揭晓、适合投屏的独立 HTML 教学课件。适用于小学奥数、初高中数学及专题讲解；根据学段、解法限制和课堂目标选择方法，先验证数学，再设计教学叙事、图示、交互与验收。用户要求“可视化讲解”“一页一页课件”“HTML课件”“不要方程”“小学思维”且需要课件时优先使用。
---

# 数学题 → 交互式 HTML 课件

## 1. 使命与交付合同

不是将答案切成若干页，而是把一个学生尚未理解的问题，设计为一段可暂停、可提问、可操作、逐步获得洞见的学习过程。以学生的认知状态为中心，以数学正确性为硬门槛，以视觉证据代替装饰。

**默认交付**：一个单文件 `lesson.html`，可直接浏览器打开，适用于本地离线和 GitHub Pages；具备逐页导航、分步揭晓、进度、目录、键盘操作、全屏、原生 MathML、逐页批注和响应式布局。附一份简短 `QA` 报告（实际检查结果及未检项）。如果使用现有课件为素材，保留原始示例，不在原件上覆盖。根据任务可额外提供 `storyboard.json`、预览图、教师讲稿；不擅自创建 PPTX、发布仓库或联网依赖。

**最高优先级**：用户明确的学段、禁用解法、题目限制、语言、输出格式。其次是数学严谨性、课堂可用性、可访问性、美观。小学不列方程时，禁止未知数建模、方程组、函数式推导、导数和用这些方法变相解释。等号连接已知数的算式允许；内部程序计算不等于学生解法。初高中仍从直观推理起步，是否采用代数按要求决定。不得把教师拓展方法混入学生必学路径。

## 2. 触发及边界

- 输入图片/文本 + “构建HTML课件/分页/投屏”：执行完整流程。
- 仅问一道题如何解：先完成讲解，不擅自生成文件；若明确要可视化课件才生成。
- 多题或专题：建立题目清单，按概念依赖排序；每道题独立验证，重复知识复用，不强制每题14页。
- 题目模糊：用原图阅读确定已知与未知；数学上关键字符无法确定时保留标记，给出可验证的条件性方案或明确阻塞，不能编造题目。
- 用户已经给过的信息不重复询问。缺省设置：中文、16:9、离线、教师控制揭晓、学生无需登录；学段不明且无需澄清时注明推断。

## 3. 资源路由（渐进式加载）

先读本文件与 `references/README.md`、`references/gotchas.md`（每次生成必读）。完整课件任务必读 01/02/03/06/09，再按实现需要读04/05/10及对应专题。避免无差别加载所有文档。

| 需要解决的任务 | 读取 |
|---|---|
| 抄题、验算、选方法、学段约束 | `references/01-math-reasoning.md` |
| 教学认知、课件分页、问题链 | `references/02-pedagogy-storyboard.md` |
| 图示、线段图、比例、可视化模式 | `references/03-visual-patterns.md` |
| 字体、网格、投屏、移动端、语义色 | `references/04-design-system.md` |
| HTML、导航、揭晓、互动、离线工程 | `references/05-html-interaction.md` |
| 验收、测试矩阵、Reflexion 修复 | `references/06-quality-gates.md` |
| 原始14页案例拆解与改良边界 | `references/07-case-grass.md` |
| 常见题型到课件策略 | `references/08-problem-playbook.md` |
| 数据契约、教师稿、提示词 | `references/09-agent-contract.md` |

可直接查看：`assets/examples/grass/lesson.html`（本次真实14页课件原件）；`assets/templates/deck.html`（可运行通用起点）；`assets/templates/storyboard.schema.json`；`examples/grass-storyboard.json`；`scripts/check_deck.py`、`scripts/browser_check.py`。脚本是辅助门禁，不能取代人工数学审查与视觉审查。

## 4. 执行流程（不可倒序）

### A. Source lock：锁定题目和用户要求

1. 逐字确认题干：对象、数字、单位、关系、最终问题；忽略背景中的无关笔记。
2. 写出内部事实表：每个数据的来源、含义、单位、是否明确；注明隐含假设（例如每公顷初始草量相同、匀速生长、牛的食量一致）。
3. 定义学生画像：先修知识、允许算术/图形/符号、禁用方法、易错点。若小学且禁止方程，整条展示路径只用具体量和运算。
4. 明确目标产物、使用场景、离线约束、讲课时长是否已给定。不得伪造来源或将模型补充当原题事实。

**产物**：source brief。验收：最终问题和每个数字都可回溯到题面，疑点已显式记录。

### B. Solve first：先解决数学，再设计课件

1. 独立求解，保留中间量的意义和单位；查找更适合学段的等价方法。
2. 比较候选解法：直接算术、归一、等效替换、线段图、列表、分类、数形结合等；不要追求成人算法最短，而要最短认知路径。
3. 优先避免无必要分数小数。例如30、45、80均为5的倍数，可按5天为一周期，把每日1.6份换成每5天8份。
4. 用至少一种独立路径或代回题意验证原条件和答案；不要只把最终除法乘回去。数值用精确整数/分数或明确舍入规则。
5. 记录反例/边界：什么时候该方法不成立？什么量能相减？是否必须向下取整？若题意无解或条件不充分，必须说明。

**产物**：solution ledger（事实→操作→结果→单位→验证）。数学错误为 P0，禁止进入正式交付。

### C. Extract insight：找到真正要教的思想

先写一句本题核心洞见，再写一个典型错误、一句可引导学生发现的提问。不要把“算出答案”当唯一目标。

本案：面积和时间同时变化，不能直接从1260减300得到生长量。先统一为1公顷，才能把差量归因于时间。核心不变量是单位面积原有草量、单位面积同一时段的生长量。

### D. Build storyboard：构造问题链和页卡

**V2.9 首屏硬门禁**：凡涉及可视化的题目，首页默认态必须完整呈现原题核心数学对象与约束，并明确所求；禁止用装饰封面、仅局部辅助线或延迟到后页替代题目情境。先读 `references/18-opening-visualization.md`，填写顶层 `opening` 合同，运行 `node scripts/check_opening.cjs storyboard.json`，再检查实际首屏截图。纯代数不需要图时明确理由。

每页必须包含：`id`、教学目的、入场时学生已知、一个焦点问题/结论、可见内容、图示映射、揭晓顺序、离场时学生掌握、教师提示、数学依赖。复杂页拆成多页，不要求固定页数；默认单题6–16页，取决于认知节点。参考 `references/02-pedagogy-storyboard.md`。V2.5 另要求 misconception、successCriterion；记录 visualMode（exact/schematic）、账本 evidence ID。执行 node scripts/check_storyboard.cjs storyboard.json；静态 V1 可追加 HTML 路径，校验页数与标题。

推荐链路：情境→读题→错误对比→统一基准→逐步推理→关键发现→迁移到未知条件→答题与检查→互动探索→总结。每个关键未知量先让学生预测，揭晓后解释它的意义，再推进。

**禁止**：封面提前曝光答案；前页通过颜色、长度数字等泄露尚未推导的答案（未知分割只用示意并注明）；将完整解答堆在第一页；同一个新概念重复数页却没有新任务；互动与数学目标无关。

### E. Visual semantics：建立视觉语法

先决定每个图形代表的数学对象及单位，再决定颜色和布局。等面积等格、相同量相同长度、同一量跨页颜色一致、比较采用公共比例尺、未知以问号/虚线或未分割表示。颜色必须配文字/形状；示意图不可伪装成按比例图。先采用原生 SVG/CSS 矩阵、线段、时间格、数轴、几何图，再考虑其他形式。尽量不依赖图片与外部库。

每页视觉元素必须回答“它帮学生看见什么关系？”若不能回答，删掉。

### F. Implement：实现单文件 HTML

根据需要以静态 `assets/templates/deck.html` 或数据驱动 `assets/templates/interactive-deck.html` 为骨架，替换标题、所有示例页和互动逻辑。保持 `<section class="slide" data-title="...">`、`.reveal` + `data-step`、`id=prev/next/counter/progress/directory` 约定，或同步更新测试契约。使用语义 HTML、CSS 自定义变量、SVG viewBox、原生 JS；不引入 CDN、远程字体、远程脚本、网络请求。数学式默认使用原生 Presentation MathML（复杂公式必须结构化）；普通文字与短 SVG 标签可用 Unicode，禁止仅用线性斜杠/Unicode代替复杂公式。使用 `references/15-mathml-rendering.md` 与 `assets/components/mathml.js`。

- 下一步：当前页先揭晓同组内容，再翻页。上一步逆向恢复；目录跳转明确是否保留历史状态；Home/End定义清楚。
- `data-step` 同值的多个元素同一次揭晓；拒绝嵌套 reveal，避免一层隐藏另一层；未揭晓元素不可聚焦/不可被辅助技术读取。
- 答案、图示、计算依同一数据模型生成或逐项交叉验算；滑块、数值、单位、图示、重置同步。
- 交互至少有一个学习任务：先预测→改变一个条件→观察→解释。没有适合的交互则不硬加。
- 投屏16:9不出现横向溢出；移动端纵向可滚动；键盘事件不能抢占输入控件；尊重 reduced motion；打印可展示全部页及答案。

### G. Evaluate：四层验收

1. 数学：题面、单位、计算链、独立验算、边界、学段合规。
2. 教学：一页一焦点、问题先于答案、图示不泄露、图示有数学语义、迁移和总结。
3. 视觉：逐页查看最终状态和关键揭晓状态，桌面/投影/手机；检查比例、对齐、可读、截断、重叠、颜色。截图是证据，不代表自动识别所有缺陷。
4. 工程：单文件离线、无 JS 异常、导航首末边界、揭晓分组、目录、深链接、全屏支持/降级、键盘、触摸、滑块极值、重置、打印、无外链依赖。参考 `references/06-quality-gates.md`。

命令（从技能根目录执行）：

```bash
node scripts/check_storyboard.cjs /path/to/storyboard.json --new-deck
node --test tests/*.test.cjs
# 静态 V1 才使用下一条；V2 运行时生成 slide
python scripts/check_deck.py /path/to/lesson.html
python scripts/browser_check.py /path/to/lesson.html --out /tmp/lesson-qa
```

浏览器检查需要 Python Playwright + Chromium（系统安装或 Playwright 安装），不具备时报告未执行，不伪造测试。通用脚本能识别结构/导航/溢出等，业务互动和数学仍需专门断言。根据实际结果迭代，不要为通过测试删掉教学内容。

### H. Reflexion：有证据的迭代

先记录缺陷、证据、根因、影响、修复方案；改最小范围；重跑原失败项及回归。循环至 P0/P1 清零或明确阻塞。可选第二评审视角：学生（是否懂）/教师（是否能讲）/数学审稿人（是否严谨）/视觉设计师（是否可读）/前端测试员（是否能操作）。无多模态 Critic 时，以 DOM 几何、截图人工核验、数学断言替代，声明没有完成的视觉项；禁止声称自动脚本已经理解教学质量。

### I. Deliver：交付及可追溯性

提供真实可访问的 HTML 文件，说明页数、适用学段、方法、导航方式、离线能力、实际测试和局限。给出可选讲义/教师稿，不强迫下载多个依赖。不要声称已经发布，除非用户明确授权且已验证发布。若生成环境无法浏览器测试，仍可交付已验证的部分，注明风险。

## 5. 最低验收清单

- [ ] 首页完整原题情境：所需曲线、坐标、点、边界、运动或约束关系默认可见；主图真实/示意性质清楚，已知/所求可辨，答案不泄露；检查桌面和手机实际截图。

- [ ] **最后一页为独立同类迁移练习**：至少改变一个条件，已独立求解验算；默认只显示题面，提示、推导和答案逐步揭晓，图示/图注/无障碍文本不提前泄露。新分镜末页标记 `role: practice`，不以总结页代替。

- [ ] 原题完整，数字和单位准确；假设透明。
- [ ] 解题正确，至少一次独立核对；限制完全遵守。
- [ ] 每页一个主要认知任务；先提问再揭晓；图示与数字一致。
- [ ] 16:9，主要内容无需滚动；手机可用；关键文本可读。
- [ ] 首末页、前进/后退、目录、进度、键盘、重置、互动均真实有效。
- [ ] 离线单文件；没有外部网络请求、缺失资源或错误日志。
- [ ] 所有未验证项目清楚列出，最终链接真实存在。

## 6. 本次案例可复用的核心原则

面积不同先统一、时间不同找差量、找原有量、还原整体。将教学逻辑放在前面，代码与视觉均为其服务。实际课件14页、答案42头、每5天8份、原有12份/公顷。参考案例只是一种实现，不是通用模板的页数和配色硬约束。
 
> 仓库迁移说明见 BASELINE.md；原 QA 为历史记录，当前脚本为精简版 smoke gate。

## V2 原生组件路由
先读 `references/10-component-contract.md`。使用 `assets/components/core.js` + 所需领域组件，`assets/templates/interactive-deck.html`，`scripts/build_lesson.py` 生成单文件。示例见 `examples/component-intro.html`。保留 V1 模板供旧课件使用。禁止由绘图推断证明；每个互动实验必须与数学账本一致。

### V2.1 高中空间几何
遇到立体几何、空间向量、点线面关系、二面角、异面直线或动点最值，必须读取 `references/11-spatial-geometry.md`。组件 `spatial.js`，案例 `examples/spatial.html`。屏幕投影不作真值依据；明确垂足、法向量、半平面与可行域。

### V2.2 高中概率论
读取 `references/12-probability.md`；使用 `probability.js` 和 `examples/probability.html`。明确抽样机制、等可能性、条件概率与独立性。精确计算优先；树枝概率与路径概率不可混用。

### V2.3 高中函数
读取 `references/13-functions.md`；使用 `functions.js` 和 `examples/functions.html`。定义域和分段开闭先于图像，采样不作证明，临界参数必须单独分析。

### V2.4 高中导数
读取 `references/14-derivative.md`；使用 `functions.js` + `derivative.js`、`examples/derivative.html`。差商极限、驻点变号、闭区间端点、参数退化及恒成立量词均需单独验收。

## V2.5 Reference depth and evidence contract

每个专题先建立数学结构、推导与反例，再选择组件。文档中的未实现案例不可冒充已有组件。四层 QA 按 `assets/templates/qa-report.schema.json` 记录状态与证据；没有实际运行不得填 PASS。历史 QA 不可当作新版本证据。改良分镜见 `examples/grass-storyboard.json`，与历史14页标题一致，但历史HTML未重绘，不能宣称视觉缺陷已修复。

## V2.5.1 经验反馈与结尾练习（新课件硬约束）

必读 `references/gotchas.md`，按相关 ID 预防错误；生成后将实际失败、根因、修复与回归沉淀回经验库（仅在用户授权修改仓库时提交）。所有新课件最后一页必须有同类独立习题，学生先尝试，提示和答案逐次揭晓；使用 `role: practice`，DOM 可采用 `data-role="practice"`。先验算变式的存在性、唯一性或完整分类。历史示例保留，重制时遵循新规范。

## V2.6 录课模式与 MathML（新课件默认）

必读 `references/15-mathml-rendering.md`、`references/16-ink-annotation.md`。使用 `scripts/build_lesson.py` 默认内联 MathML AST renderer、Ink JS/CSS。对自定义静态课件同样内联并在页生成后 mount。保留原题数学语义，不猜斜杠优先级；新复杂公式使用明确 AST/原生 MathML。鼠标模式与画笔独立，逐页保存、撤销重做、清页、JSON导出；本地存储不可用时降级。末页仍是独立练习，原先数学与教学门禁不变。

新增验收：逐揭晓检查 MathML 命名空间、结构、实际尺寸与溢出；真实笔迹、撤销/重做、清页、翻页恢复、鼠标穿透、键盘冲突；移动端/刷新/导出/全屏按实际证据报告。不要将旧例原件已归档解释为已经升级，也不要宣称录屏已内置。

## V2.7 Ink 2.0 lifecycle and recording reliability

Use the shared ink.js rather than a per-deck fork. Mount is idempotent per stage; pointer mode, toolbar actions, navigation, blur and pagehide finalize the current stroke. Read the versioned persistence, import and resource limits in references/16-ink-annotation.md. Verify page-local ink, actual pointer strokes, interrupted strokes, clear/undo/redo, MathML and slider compatibility, storage denial, export/import roundtrip, invalid import rejection, and duplicate mount. Legacy v1 local storage is not silently migrated; export from the old deck and explicitly import into the matching new deck. Do not claim a full recording or device test without evidence. Run scripts/test_ink_browser.py against a freshly built recording example; distinguish inline storage-shim tests from real file/HTTP storage tests.

## V2.8 UI and keyboard contract

Read `references/17-lesson-ui-shortcuts.md`: adapt Generative-UI lesson art direction; the builder inlines lesson-ui.css and shortcuts.js. Preserve native MathML, content, ink state and final independent practice. Bind one keyboard router after Ink mount; do not add competing handlers. Verify button/slider focus, input/IME isolation, help modal, Mac undo/redo, and responsive layouts. Provide actual visual evidence and disclose incomplete device/visual tests.
