# 录课与逐页 Ink Annotation Engine

## 教师工作流
打开单文件 HTML → 点击全屏（浏览器允许时）→ 点击“批注”选红笔 → 圈关键式、手写草稿、打勾打叉 → 按 P 切回鼠标操作滑块、目录和揭晓 → 下一页。画笔层在课件 DOM 内，不是外部透明窗口，普通屏幕录制可包含它；正式录课先录10秒测试音频、批注、翻页。引擎不主动请求摄像头、麦克风或录屏权限，也不自动上传数据。录屏本身交给 macOS 截图工具或 OBS。

## 状态合同
lesson ID + 页序号定义批注历史；每页 done/redo 两栈。绘制、橡皮、清页都是历史操作；撤销可恢复清页，新增笔迹清空 redo。页面隐藏时不接收笔迹，切页后恢复该页。坐标按课件内容宽度归一（x 和 y 都除宽度），避免 reveal 改变内容高度时把旧笔迹纵向拉伸。旋转、窗口改变由 ResizeObserver 重绘；响应式从双栏变单栏会发生内容重排，笔迹可能不再精确指向原元素，需固定录课视口。Canvas devicePixelRatio 上限3，Pointer Events 支持鼠标、触控笔、触摸事件；不承诺压力感应。pointer 模式 pointer-events:none，绘图模式阻止触摸翻页，按钮保留操作。键盘不抢输入框/目录；P/R/B/K/E 对应鼠标、红、蓝、黑、橡皮，画笔模式 Ctrl/⌘Z 撤销，Shift+Ctrl/⌘Z 重做。

## 文件与隐私
assets/components/ink.js + ink.css 由 build_lesson.py 自动内联。页面构建后调用 MathLessonInk.mount({id:lesson.id||lesson.title})，要求 header、#stage、.slide、可选 .inner。默认 pointer 模式、工具栏收起；显式 lesson.id 应稳定唯一，内容大改后换版本 ID，防止旧批注错页。优先 localStorage 本机保存（file:// 浏览器行为不统一；存储受阻时仅会话）；JSON 导出提供原始笔迹操作，不包含底层页面截图，当前没有导入/PNG、云同步或学生数据收集。工具栏可收起继续画。打印隐藏画布和工具条。录屏建议固定16:9显示尺寸，避免跨设备内容重排。

## 工程与教学风险
- 覆盖层截获滑块/按钮：检查 P 切换后 pointer-events:none，实际点击滑块/下一步。
- 翻页残留：每页独立 canvas 和历史；前进与目录跳转，返回笔迹恢复。
- 清空不可撤销：clear 是历史操作，不直接删除整个历史。
- 手绘时触发移动端翻页：canvas 阻止绘制模式触摸事件冒泡，真机仍需测试。
- 滑块改变图形后旧笔迹可能指向旧状态：教师先清页或撤销再改变数学参数。
- 批注遮挡：不在课件上永久堆叠工具栏，默认折叠；按钮与页面视觉分离。
- 本地持久化拒绝：捕获异常，提示仅本次会话，导出作备份；不声称 file:// 一定持久化。

## 验收
每课测试真实指针轨迹、撤销/重做、清页与撤销清页、页间隔离、返回恢复、pointer 模式下原有导航/滑块、全屏、触屏和键盘输入冲突。检查原生 MathML 不因 canvas 尺寸改变或遮挡失效。测试保存/刷新及导出，无法验证的环境注明；截图应显示实际笔迹。保存开关、导入、每页 PNG、压力感应为后续可选功能，未实现不宣称。

## Ink 2.0 (V2.7): superseding v1 details

### Lifecycle and rendering
One WeakMap mount per stage. The same call returns the same API; a second call does not add canvases or listeners. Pointer down starts an operation; move samples coalesced events or the event itself, then requests at most one scheduled redraw per animation frame. Pointer up adds the endpoint and finalizes; mode switches, history actions, page changes, blur and pagehide release pointer capture and persist the current stroke. Cancel/lost capture finalize the partial stroke. Old visible backing buffers are released to 1×1 when navigating away; history remains. Canvas sizing caps each side near 4096 pixels and area near 8 million pixels (rounding may add a few pixels). Redraw still replays the active page history; this is not an incremental raster cache or measured FPS guarantee. Existing stroke coordinates remain width-normalized; cross-layout reflow still shifts relative alignment. Use fixed recording viewport.

### Snapshot and migration
Version 2 JSON: {version:2,id,titles,pages}; titles must match the exact ordered page titles; id must be stable and unique. Storage key includes a hash of id and ordered titles; do not rely on a hash as a security boundary (the full identity is validated). A version 1 export can be imported explicitly when id and page count match, but old v1 data lacks titles so manual page matching is required. No automatic migration of v1 localStorage; keep old HTML and export before upgrade. Import validates payload before replacement, requires user confirmation, clears redo stacks; cancel or rejection does not replace history. Import is local; no network. Export contains done operations only, not redo. Local storage quota/error falls back to in-memory and reports status. Simultaneous tabs do not merge histories. Use one editing tab.

### Limits
Up to 2,000 operations/page, 10,000 samples/stroke, 100,000 samples/deck (including redo), and 4 MB import bytes / 4 million serialized storage characters. These are protective limits, not a guarantee that every maximum-size drawing fits localStorage or import size. Large histories can hit a limit; export early, undo operations or use a fresh lesson version. No pressure sensitivity, PNG import/export, auto-recording, conflict merging, or general responsive ink anchoring. Tests must include duplicate mount, empty getCoalescedEvents, pointerup endpoint, interruption, v2 import matching, rejected import and storage denial. Full real file/HTTP persistence, Safari and physical Mac input remain separate gates.

## V2.8 keyboard supersedes previous listener details

Ink no longer owns a document keydown handler. Bind `MathLessonShortcuts.bind({ink,next,prev,fullscreen})` once after mount. Ctrl/Command Z works in pointer mode as well as pen mode outside editable/modal contexts; range arrows remain native and PageUp/PageDown navigate. See 17 for full routing and regression contract.
