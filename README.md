<div align="center">

# Math Lessons

**Turn mathematical problems into visual, interactive lessons — one insight at a time.**

数学题 → 严谨推理 → 教学分镜 → 数学可视化 → 单文件 HTML

![Version](https://img.shields.io/badge/version-2.7-17664d)
![Runtime](https://img.shields.io/badge/runtime-HTML%20%2B%20SVG%20%2B%20JS-2563eb)
![Offline](https://img.shields.io/badge/lessons-offline%20ready-64748b)

[Agent Skill](SKILL.md) · [Examples](#lesson-gallery) · [Quick start](#quick-start) · [Quality gates](#quality-gates)

</div>

## Why Math Lessons?

A correct answer is not yet a good lesson. Math Lessons converts a problem into a sequence of cognitive tasks: predict, observe, reason, explain, verify, and transfer. It prioritizes exact mathematical relationships over decorative graphics, and the learner's discovery process over the shortest adult solution.

**For educators:** downloadable, projection-friendly, offline HTML decks.  
**For AI agents:** a structured workflow, reference playbooks, reusable SVG components, lesson source files, and regression tests.

小学阶段可限定纯四则运算；初中强调关系与几何推理；高中重点支持空间几何、概率、函数和导数。每页一个认知目标，先提问再揭晓。

## Lesson gallery

Download or clone the HTML file and open it in a browser. GitHub's source viewer does not execute HTML. The examples are independent files, not a deployed GitHub Pages site.

| Lesson | Focus | Slides | Source |
|---|---|---:|---|
| [Three pastures / 三块草地](assets/examples/grass/lesson.html) | Unit normalization, difference reasoning, no equations | 14 | [Case notes](references/07-case-grass.md) |
| [Component introduction](examples/component-intro.html) | Shared-scale bars, moving point, vector decomposition | 3 | [JS](examples/component-intro.js) |
| [Spatial geometry / 空间几何](examples/spatial.html) | Rotatable cube, projection, angles, skew distance, constrained extrema | 6 | [JS](examples/spatial.js) |
| [Probability / 概率论](examples/probability.html) | Exact probability tree, conditional probability, independence, binomial PMF | 6 | [JS](examples/probability.js) |
| [Functions / 函数](examples/functions.html) | Domain, discontinuities, transformations, roots, piecewise endpoints | 5 | [JS](examples/functions.js) |
| [Derivatives / 导数](examples/derivative.html) | Secant limits, tangent, parameter cases, sign strip, global extrema | 6 | [JS](examples/derivative.js) |

## Architecture

```mermaid
flowchart LR
  A[Source lock] --> B[Verified solution]
  B --> C[Learning objectives]
  C --> D[Storyboard]
  D --> E[Visual semantics]
  E --> F[Offline HTML]
  F --> G[Four quality gates]
  G -->|Revise| D
  G -->|Deliver| H[Lesson + QA]
```

| Layer | Responsibility |
|---|---|
| [SKILL.md](SKILL.md) | Agent workflow, constraints, routing and deliverables |
| [references/](references/) | Mathematical reasoning, pedagogy, UI, engineering and domain playbooks |
| [assets/components/](assets/components/) | Native SVG renderers and mathematical kernels |
| [assets/templates/](assets/templates/) | Original V1 deck and V2 interactive shell |
| [examples/](examples/) | Editable lesson data and bundled offline examples |
| [scripts/](scripts/) | Standalone HTML builder and smoke tools |
| [tests/](tests/) | Mathematical and renderer regression tests |
| [qa/](qa/) | Stage-specific verification evidence and limitations |

## V2.5 — Deep reference library

The reference library is now a set of worked teaching manuals rather than short summaries. Start at [Reference index](references/README.md). The new high-school material covers the difference between potential bounds and constrained extrema, oriented dihedral angles, exact conditional probabilities and Bayes tables, restricted-domain root counts, parameter critical points, strict inequalities and quantifiers. New examples in references are teaching/derivation examples; not all are packaged as interactive components.

The revised [14-page grass storyboard](examples/grass-storyboard.json) matches archived page titles and includes distinct questions, misconception checks, and exit criteria. The original HTML is preserved; the storyboard documents recommended repairs, not a claim that the old HTML has been redrawn. [V2.5 audit](qa/v2.5-reference-audit.md) · [Domain review](qa/v2.5-domain-review.md) · [V2.5 validation](qa/v2.5-validation.md).

## V2.8 — Lesson art direction and reliable shortcuts

Adapted from Generative-UI v4 lesson profile: quieter chrome, clearer visual hierarchy, visible ink mode and keyboard help. A unified keyboard router fixes focus-related navigation/pen failures; PageUp/PageDown navigate even when a slider is focused, arrows still change its value. See [UI and keyboard contract](references/17-lesson-ui-shortcuts.md) and [QA](qa/v2.8-ui-keyboard.md). Old HTML remains archived; rebuild or use the updated Math Sprint export. Reproduce focus handling with `python scripts/test_shortcuts_browser.py` (or `--inline` if file navigation is unavailable) and resolver cases with `node --test tests/shortcuts.test.cjs`.

## V2.7 — Ink 2.0 reliability

Idempotent mount, safe interruption handling, frame-coalesced pointer redraw, hidden canvas buffer release, bounded backing store, validated JSON import/export and page-title-aware storage identity. Legacy v1 exports may be explicitly imported into the matching lesson; existing v1 storage is retained but not automatically migrated. Read [Ink 2.0 QA](qa/v2.7-ink.md) for actual test scope and unresolved limits. Run `python scripts/test_ink_browser.py` after installing Playwright and Chromium. This is a regression suite, not a physical-device or recording certification.

## V2.6 — Recording-ready + Native MathML

New builds automatically include a page-local ink annotation layer: red, blue and black pen, eraser, thickness, undo/redo, undoable clear, per-page history and JSON export. Use P to switch back to pointer mode for existing sliders and navigation. Local storage is best effort; screen capture is external. No runtime CDN or MathJax. Author rich text with explicit native MathML AST nodes for fractions, radicals, scripts, arrows and tables. Legacy strings remain supported; archived examples are not silently rebuilt.

[MathML authoring contract](references/15-mathml-rendering.md) · [Ink and recording guide](references/16-ink-annotation.md) · [Recording sample source](examples/recording-mathml.js)

Build the example: `python scripts/build_lesson.py examples/recording-mathml.js output/recording.html core basic`.

## Gotchas & final practice

Read [gotchas.md](references/gotchas.md) before creating each new deck. It records mathematical, pedagogical, visual and engineering failure modes, concrete prevention and regression criteria. Every new deck must end with an independently verified transfer exercise with hidden-by-default hints and answer. Archived examples are preserved; this rule applies when creating or revising decks. Validate new storyboards with `node scripts/check_storyboard.cjs storyboard.json --new-deck`; the structural gate checks the final role, not the mathematical correctness or answer leakage.

## High-school visual toolkit

| Module | Implemented capabilities | Important boundary |
|---|---|---|
| [core + basic](references/10-component-contract.md) | Vector operations, equal-unit axes, common-scale bars, interpolated points, triangle, decomposition | Illustrations do not establish proofs |
| [Spatial](references/11-spatial-geometry.md) | Point-plane foot/distance, line-plane angle, acute plane angle, skew/parallel lines, nearest point on a segment, cube wireframe | Oriented dihedral angle needs the specified half-planes; screen length is not spatial length |
| [Probability](references/12-probability.md) | BigInt rational arithmetic, two draws with/without replacement, conditional probability, exact binomial PMF | Tree covers two colors/two draws; no generic Bayes or statistical inference engine |
| [Functions](references/13-functions.md) | Interval-aware SVG curves, explicit open/closed endpoints, parabola roots, reciprocal and piecewise examples | Authors must declare discontinuities; sampling cannot prove roots or global behavior |
| [Derivative](references/14-derivative.md) | Secant/tangent, cubic parameter classification, analytic sign strips, closed-interval cubic extrema | Not a symbolic CAS or generic global optimizer |

## Quick start

```bash
git clone https://github.com/1998x-stack/math-html-lesson.git
cd math-html-lesson
# Open examples/spatial.html directly in your browser.
python scripts/build_lesson.py examples/derivative.js output/derivative.html core functions derivative
```

Python 3 is required only for bundling and static tests; Node.js for regression tests. The generated lesson needs neither Node nor Python, and loads no external scripts or fonts.

### Use as an Agent Skill

For agents with a directory-based skill loader, place this repository's skill directory where that agent discovers skills. For example, if the agent supports `.pi/skills/`:

```bash
mkdir -p .pi/skills
git clone https://github.com/1998x-stack/math-html-lesson.git .pi/skills/math-html-lesson
```

Compatibility with a specific agent loader depends on its configuration; this repository has not been tested on every agent platform.

> 使用 math-html-lesson Skill，将题目转换为逐页交互 HTML。先独立求解与验算；遵循学段和禁用方法；每页一个认知任务；先提问、后揭晓；使用数学图示与互动；输出单文件 HTML、分镜和真实 QA。遇到看不清的题面时停止猜测。

### Author a lesson

```js
window.lesson = {
  title: "A moving point",
  slides: [{
    title: "P stays on BC",
    question: "What changes as P moves?",
    controls: [{key:"t", label:"Position", min:0, max:1, step:0.05, value:0.5}],
    render: ({t}) => ({
      svg: MathLesson.triangle([0,3], [-3,0], [3,0], t),
      caption: "P lies on segment BC."
    }),
    reveal: ["t = 0 gives B; t = 1 gives C."]
  }]
};
```

Save as trusted local JS, then run:

```bash
python scripts/build_lesson.py my-lesson.js my-lesson.html core basic
```

Load core before domain modules; derivative depends on functions. The builder embeds all assets. The lesson source is executable JS: never bundle untrusted code. The V2 template provides step reveal, forward/back, directory, URL page, keyboard, fullscreen with fallback, swipe and reset controls. Input focus is protected from navigation shortcuts.

## Quality gates

```bash
node --test tests/*.test.cjs
node scripts/check_storyboard.cjs examples/grass-storyboard.json assets/examples/grass/lesson.html
python scripts/check_deck.py assets/examples/grass/lesson.html
# Optional browser smoke (requires Playwright + Chromium)
python -m pip install playwright
python -m playwright install chromium
python scripts/browser_check.py examples/spatial.html --out qa/spatial-browser
```

The historical V1 static script expects literal slide markup; V2 slides are built at runtime and should be checked with the browser script plus domain assertions. Browser smoke is deliberately limited; a full review must walk every reveal and interaction.

| Gate | Required evidence |
|---|---|
| Mathematics | Independent solution, original-condition verification, boundary cases |
| Pedagogy | One objective per slide, question before answer, no unearned clues |
| Visual | Shared scale, semantic colors, label placement, projection/mobile review |
| Engineering | Navigation, controls, zero unexpected requests, console errors, offline behavior |

### Verification status

During staged authoring, 11 core, 27 spatial, 395 probability, 64 function and 88 derivative mathematical/renderer assertions were executed (585 total). An additional 98 lesson render-state smoke calls across 26 V2 slides completed without non-finite SVG coordinates. These are JS execution/string checks, **not** a Chromium end-to-end run or proof of visual/pedagogical correctness. See [QA](qa/v2.4-integration.md). No new browser, physical-device, or accessibility review has been performed for V2.

The original V1 historical QA is preserved with its limitations in [QA.md](QA.md); the migrated baseline is not a byte-identical copy of the old ZIP. See [BASELINE.md](BASELINE.md).

## Roadmap

| Stage | Status | Focus |
|---|---|---|
| V1 | Imported | Solution ledger, storyboard, lesson template, QA |
| V2 | Implemented | Reusable native SVG primitives and bundler |
| V2.1 | Implemented | Spatial geometry |
| V2.2 | Implemented | Exact probability |
| V2.3 | Implemented | Domain-aware functions |
| V2.4 | Implemented | Derivative reasoning |
| V2.5 | Implemented (references + structural gates) | Detailed reference manuals, revised storyboard and validation |
| V2.6 | Planned | Browser E2E across viewports; full visual/reveal review, broader subject components |
| V3 | Planned | Competing lesson designs and teaching critic |

## Contributing

Start from [SKILL.md](SKILL.md). Add a mathematical ledger, a minimal example, explicit assumptions and boundaries, regression tests, and an honest QA report. For new geometry or graph components, include degenerate cases and demonstrate that UI changes preserve mathematical invariants.

This repository does not yet declare a software license; do not assume redistribution rights beyond those granted by the owner.

## V2.9 — First-frame mathematical visualization

The first slide is the complete problem scene, not a cover. Explicit opening contract, screenshot review, and answer-hidden gate. See [opening visual playbook](references/18-opening-visualization.md), `node scripts/check_opening.cjs storyboard.json`. Existing examples stay archived; the separately delivered Math Sprint V2.9 refresh redraws eight opening scenes. No claim of automatically understanding diagram semantics.
