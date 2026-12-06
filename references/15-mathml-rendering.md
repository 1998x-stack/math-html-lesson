# 原生 MathML：公式是数学结构，不是装饰文本

## 合同
新课件的题面、推导、结论、迁移题中，分数、根式、指数、下标、向量、极限、分段函数、矩阵优先使用原生 Presentation MathML。普通中文使用 textContent；SVG 图轴短标签可以保留 Unicode，但长公式不得塞进 SVG。MathML 使用命名空间 http://www.w3.org/1998/Math/MathML；不依赖 MathJax/CDN、远程字体或在线转换器。现代浏览器原生渲染；旧浏览器和 Safari/Firefox 实际兼容性需单独验收，不宣称全平台已验证。

## 语义与视觉
|结构|使用|反例|
|---|---|---|
|分式|mfrac，分子分母各是一个完整节点|把 a+b/c 自动解释成 (a+b)/c|
|根式|msqrt/mroot|√(a+b) 丢掉根号覆盖范围|
|指数与下标|msup/msub/msubsup|x²、x_1 与多字母下标的范围混淆|
|向量|mover 与箭头，或统一粗体|将有向 AB 当无向长度|
|函数|mi sin/cos/ln 等直立，参数另节点|将 sin 拆成三个变量|
|区间/集合|mrow+mo，保留开闭与标点|把 (a,b] 替换成闭区间|
|分段|mo 左大括号+mtable/mtr/mtd|漏掉边界条件|
|极限/求和|munder/munderover/msub 等|把下标当乘数|
|多行推导|每个式子独立 display=block 或 mtable|长公式强制缩小到不可读|

先对照解题账本确定括号、运算优先级和根号范围，再生成结构。公式的可访问文本 label 应忠实表达原式，不能泄露未来答案。不要用正则自动猜测任意斜杠、隐式乘法或 LaTeX；旧课件批量升级必须按明确公式跨度进行人工/结构复核，不能仅把每个字符包进 mi 宣称完成。没有原生支持时提供清楚的文本降级说明，不访问网络。

## 可执行接口
构建器自动内联 assets/components/mathml.js。旧字符串仍以 textContent 显示；新字段 question/intro/reveal 的单个元素可使用 rich text 数组，字符串与数学对象交替。数学对象 {math:AST,label:"原式",block:true|false}，AST 使用 [tag,...children]；mi/mn/mo/mtext 的子项为字符串，其他为节点。render 通过 createElementNS，拒绝未知标签及错误子节点数，不执行 HTML 或脚本。示例：

```js
question:["比较 ",{math:["mfrac",["mn","1"],["msqrt",["mn","2"]]],label:"1/√2"}," 与原式。"]
reveal:[[{math:["mrow",["msub",["mi","x"],["mn","1"]],["mo","="],["msqrt",["mn","3"]]],label:"x₁=√3",block:true}]]
```

复杂公式用显式 MathML AST 或静态可信 MathML。当前 AST 支持基本 token、mrow、分式、根式、上下标、上下标记、表格；不是通用 TeX/CAS。不能把任意用户字符串交给 innerHTML。动态值用数字文本节点，仍需从数学模型验证。

## 投屏验收
每页每步检查 MathML DOM namespace、mfrac/msqrt/msub 等真实结构、非空尺寸、公式与原式一一对应、上下标语义、根号和分式覆盖、长公式是否溢出。隐藏 reveal 的 MathML 同时不可见且 aria-hidden/inert。1280×720、1920×1080、1024×768、手机竖横屏检查实际尺寸；真实浏览器、字体与截图结果分别记录。不要以元素计数当数学证明；不能覆盖的短 SVG 标签/文本明确标记。打印时保留公式，不显示批注工具。
