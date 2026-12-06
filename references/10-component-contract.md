# Native visualization components (V2)

## Contracts
Core is a browser global MathLesson or CommonJS export; load core.js first, then domain modules. Renderers produce accessible SVG strings. Call only with trusted local lesson code; dynamic labels are escaped, numeric inputs validated where specified. All lessons use inline assets after build. Coordinates are mathematical units; axes use an equal-unit scale. Do not interpret a schematic as a proof.

| Component | Input | Output | Teaching use |
|---|---|---|---|
| segmentBars | rows of labeled nonnegative parts | SVG | common scale, difference and ratio |
| movingPoint | two 2D endpoints, t in [0,1] | coordinate | interpolation and loci |
| triangle | A,B,C, t | SVG | auxiliary line, point on edge |
| decomposition | two 2D vectors | parallel/perpendicular vectors and SVG | orthogonal projection |

## Authoring
First solve exactly, then decide the invariant and visual mapping. On slides provide a prediction question, a single manipulated quantity, labels and a reveal. Don't show unknown numeric outcomes before students derive them. Render and read captions from the same data model. Explicitly distinguish equal lengths in math space from screen pixels. For a zero vector/direction, explain undefined quantities rather than returning NaN.

## Test
Run node tests/core.test.cjs; build using scripts/build_lesson.py. Run browser smoke and review each reveal before classroom delivery. SVG geometry tests are not browser rendering tests.

---

## 1. Authoring contract: mathematical model before renderer

A component is not a solver. Separate four layers: exact mathematical state, derived quantities, viewport mapping, and presentation state. A camera angle is presentation state; a point on a segment is mathematical state. A reveal step is teaching state. Never let the same slider implicitly change several independent assumptions. The current V2 shell calls render(state) on initialization and input/reset; it does NOT pass the reveal step to render. To reveal geometry incrementally, either use sequential slides or extend the shell with an explicitly tested reveal-aware API.

### Working example
```js
const a = [0,0], b = [4,2];
const p = MathLesson.movingPoint(a,b,0.25); // [1,0.5]
const d = MathLesson.decomposition([3,4],[1,0]);
// parallel=[3,0], perpendicular=[0,4]; dot(perpendicular,[1,0])=0
```
Expected invariants: p=a+t(b−a), t in [0,1]; perpendicular dot direction=0; vector sum reconstructs a; length squared obeys Pythagoras. A degenerate segment is still a point; zero projection direction has no unique direction and must be rejected. The two-dimensional triangle renderer draws the configured geometry; it does not certify non-collinearity or prove a property.

## 2. Module routing and capability limits
|Module|Load order|Functionality|Do not claim|
|---|---|---|---|
|core|first|vector algebra, finite inputs, SVG primitives, equal-unit axes|symbolic exactness of floating values|
|basic|core then basic|bars, segment interpolation, triangle, decomposition|general draggable geometry/CAS|
|spatial|core then spatial|3D distance/angle kernels and unit cube wireframe|arbitrary polyhedra, hidden surface removal|
|probability|core then probability|exact rational operations, two-color two-draw tree, binomial|generic event algebra, arbitrary tree depth|
|functions|core then functions|interval sampled plotting, selected families|automatic discontinuity discovery or root proof|
|derivative|core, functions, derivative|secant/tangent, selected cubic sign and extrema|general symbolic differentiation/global optimization|

Build with scripts/build_lesson.py; each generated HTML embeds source and libraries. Do not fetch a component at runtime. If a required diagram is outside existing capability, implement a small trusted renderer with explicit input/output and tests. Prefer adding a separate module over altering unrelated API semantics. A screenshot alone is insufficient: test returned mathematical values as well as renderer output.

## 3. Component test template
- Normal state, every parameter endpoint, degenerate cases and invalid input.
- For numerical kernels, use analytic expected results or independently constructed exact examples, not a duplicate of the same algorithm.
- For graph segments, test that every sample belongs to the declared domain; assert no path crosses a known discontinuity.
- For probability, test normalization exactly via rational arithmetic, and separately test display rounding.
- For spatial geometry, test invariance under translation, normal reversal and camera rotation. Tolerance is only a numerical error bound, not a proof of exact equality.
- For SVG, test finite coordinates, labels, scope of IDs, viewBox and clipping. A regex for NaN/Infinity does not detect incorrect geometry or unreadable labels.
- For browser state, test that updating an input updates captions and diagram consistently; reset returns the same initial state. If a value is invisible or unavailable, document why.

## 4. Reuse checklist
Before reusing a component, read its actual signature and examples. Record input units (degrees/radians, counts, coordinates), valid domain, output, exact/approximate status, and error behavior. If the problem needs a specific oriented dihedral angle, do not use the acute plane-angle helper as a substitute. If the proof needs a root count, derive it rather than counting rendered intersections. If the probability problem is without replacement, do not silently select binomial. Review the corresponding topic reference for a worked derivation and counterexample.
