# 独立 HTML 工程：可逆状态、离线构建与交互合同

## 1. 两套兼容入口
V1 静态 section.slide 模板适合直接编辑；V2 用 window.lesson 对象+render 函数，页面运行时生成。不能用只识别静态 section 的检查器判定 V2 无页。V2 使用 core.js 后加载主题组件，derivative 依赖 functions；构建脚本内联可信本地 JS。禁止 CDN、远程字体、iframe、外部图片、fetch/API 和需要登录的内容。公式用 HTML/Unicode/SVG 或合法自带本地资源；不可联网才正确渲染。

## 2. 状态机
状态 S=(page,revealByPage,controlsByPage,dialogOpen,fullscreen)。V2 现有语义：next 优先揭晓再翻页；prev 优先撤回，已在0步则返回上一页最终态；目录跳转保留历史揭晓和控制；初次 #n 打开指定页0步；URL 记录页码而非全部状态。若新课件改变语义，需在 QA 明示并更新测试。
|事件|前置|转换|
|---|---|---|
|next|未揭晓组存在|当前组+1|
|next|当前已全揭晓且非末页|page+1，保留该页状态|
|prev|当前组>0|当前组−1|
|prev|0步且非首页|page−1，设上一页最终态|
|目录|目标合法|page=目标，保留状态|
|输入|值在范围内|更新当前控制，重算图和文字|
|重置|当前有控制|恢复默认值并重绘|
|全屏|浏览器支持|请求/退出；拒绝时反馈|
末页最后一步与首页第0步按钮禁用；任何转换都应只有一页可见，counter、progress、按钮状态与页面同步。

## 3. 揭晓与视觉同步
data-step 是逻辑组序号，不是 DOM 顺序。V2 默认每条 reveal 字符串一个步骤；复杂组需扩展模板并测试，不能声称当前已支持任意结构。若图随步骤更新，应让渲染函数收到显式步骤状态或将图层与文字放在同组，禁止用 CSS 延时碰运气。当前 V2 render 只接收 controls，不能假设自动支持图层揭晓；可拆成连续两页或明确改造。visibility:hidden 保留布局但可能产生空白；同时 inert/aria-hidden 保证不可访问；打印显示全部答案。

## 4. 事件与安全
键盘箭头、PageUp/Down、空格操作导航，但 input/button/select/textarea/link、contenteditable、打开的 modal 不得被抢占。button 原生 Enter/Space 执行其功能。触摸只在明显水平滑动触发，避开输入控件，垂直滚动不翻页；touchcancel 清状态。当前模板未实现完整跨浏览器 History popstate 路由或所有触摸边界，按实际验证声明。使用 textContent 渲染用户文字；SVG 字符串来自可信 renderer，变量转义；禁止将题面当可执行 JS、eval 或 new Function。不要把凭证、个人信息、原图隐私写入公开 HTML。构建输入仅可信本地源，拒绝 literal </script> 破坏边界。

## 5. 数据与边界
控制范围需由数学可行域推导，检查 step 对齐、0值、非有限值、默认值。计算、标签、图形同一状态；不允许一处保留旧值。极端点的数学定义不同（割线 h=0 应切换切线，而非除零）；显示“未定义/不可行”并保留解释。图形缩放、页面翻页不能修改数学参数。给出重置入口；明确翻页后保留还是清空实验。

## 6. 构建与交付
先生成 solution ledger 和 storyboard，再写 lesson.js，运行 python scripts/build_lesson.py examples/derivative.js output/derivative.html core functions derivative。单文件打开，不需要 Python/Node 运行。V2 构建器与组件是开发依赖，不是用户依赖。示例 HTML 与源码同步，修改组件后重建受影响示例并检查差异。

## 7. 工程测试矩阵
静态：HTML 标题、viewport、远程资源、重复 id、可执行外链。运行时：首末页、逐组 next/prev、目录每个入口、#n 合法/异常、刷新语义、键盘焦点、滑块端点与复位、打印、全屏成功/拒绝、真实 touch；录 pageerror 和外部请求。桌面与手机检查画布/页面溢出，记录每页截图。若无浏览器，执行结构和纯计算测试并报告未检，不能把它称为 E2E。
