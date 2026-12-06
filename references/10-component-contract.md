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
