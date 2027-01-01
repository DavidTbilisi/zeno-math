# Zeno: every feature

*The full catalogue that used to be the README. The short tour is in the [README](../README.md).*

Zeno's paradox says you need infinitely many small steps to cross a room — and yet you get there.
Zeno is free, open-source, self-hostable **math practice and whiteboards for schools and universities**, one system from
counting with bar models and fractions all the way to graph theory, combinatorics, number theory, functions and curve sketching, polynomials and the binomial theorem, logarithms, sequences and series, circle theorems, congruent triangles, ruler-and-compass constructions, similarity, transformations, surface area and volume, constructions and loci, coordinate geometry, vectors, lines and planes, trigonometry and trig identities, the Chinese remainder theorem, RSA and quadratic residues, discrete logarithms, ElGamal and elliptic curves, group theory, rings, fields and Galois groups, real analysis, metric spaces and topology, derivatives, integration techniques and their applications, differential equations, numerical methods, numerical analysis (rounding error, interpolation, Runge–Kutta steps, LU and iterative solvers, orders of convergence), Fourier series and partial differential equations (the type of a PDE, separation of variables for the heat, wave and Laplace equations), measure theory (Lebesgue measure and integrals, the monotone and dominated convergence theorems), functional analysis (norms of vectors, functions and operators, orthogonal projection and Parseval), differential geometry (the curvature and torsion of curves, the Gaussian curvature of surfaces), spherical, hyperbolic and projective geometry (Girard's theorem, regular tilings, homogeneous coordinates and the cross-ratio), linear programming, the simplex method and convex optimisation, game theory (Nash equilibria, mixed strategies, zero-sum games, backward induction and the Stackelberg duopoly), statistics with confidence intervals and hypothesis tests, densities, moment generating functions, the central limit theorem and Markov chains, random walks and the gambler's ruin, the Poisson process and Brownian motion, estimators, maximum likelihood, regression, χ² tests, ANOVA and Bayesian inference, linear algebra, tensors for AI, algorithms & data structures and 3D geometry — with practice questions that check your answers and worksheets for the board.
UI in English, Russian and Georgian.
Practical trigonometry practice includes ladders, ramps and support cables: use a labelled right-triangle diagram to find a height, distance, sloping length or angle, with checked answers and worked solutions (Practice → Geometry & trigonometry → Practical trigonometry).
The front page for schools and universities is published at **[davidtbilisi.github.io/zeno-math](https://davidtbilisi.github.io/zeno-math/)**, with free practice beside it at **[/practice](https://davidtbilisi.github.io/zeno-math/practice/)**, a sample parent report at **[/report](https://davidtbilisi.github.io/zeno-math/report/)**, free worksheets to print at **[/worksheets](https://davidtbilisi.github.io/zeno-math/worksheets/)** and a page for every topic in each language at **[/learn](https://davidtbilisi.github.io/zeno-math/learn/)** (`/learn/fractions/`, `/ka/learn/fractions/`, …: plain HTML written at build time by `src/topic-prerender.tsx` so a search engine can read them, with a hands-on piece on each and a `sitemap.xml` listing them all). The same front page is in the app at `/about`, where its section for maths tutors also links to a sample parent report and the demo class; `/about?lang=ka` opens it, and the pages its buttons lead to, in Georgian. All of the published site is built by `npm run build:landing` and deployed by the Pages workflow; there is no server there, so no class study.

![A Zeno board: lattice multiplication, the unit circle, a Hamiltonian path in the Petersen graph, fraction division, ε–δ and Pascal's hockey stick](screenshots/board.png)

*Every picture on the board is a live, editable object — double-click it to change the numbers. See [more screenshots](#screenshots).*

- Infinite whiteboard (Excalidraw): freehand, shapes, text, arrows, images, export to PNG/SVG
- **Lessons, two boards side by side**: Share → Start a lesson gives a link; whoever opens it sees your board beside a
  board of their own, and you see theirs as they work (followed within a second or two). Each person draws only on
  their own board; "Hand out my board" copies yours onto each guest's, beside what they have
- **🧮 Place-value mat (Singapore method, concrete stage)**, the Place value tab of Models: drag base-ten blocks
  (hundreds, tens, ones) onto a Hundreds | Tens | Ones mat — mouse or touch
  - Trade by dragging: a ten onto Ones breaks into 10 ones; a one onto Tens groups 10 ones into a ten
    (same for hundreds); drag off the mat to remove. Ones sit in ten-frames so tens are easy to see
  - Shows the number in expanded form (`125 = 100 + 10 + 15` flags that regrouping is needed)
  - Loose block pictures from Shapes (one, ten, hundred, thousand) split on the board too: double-click a block for
    ten of the next place, or select ten of a kind and double-click one to join them
  - 🎲 Challenge: "Make 347" with the total hidden, and a Check button (correct / too many / not enough)
- **🧠 Mental math** — Vedic speed mathematics, Trachtenberg and the Major System (after the Neural OS notes)
  - *Near a base*: one generator, (B + a)(B + b) = B·(B + a + b) + a·b — the classic two-column layout (offsets, the
    cross, the product, carries and borrows) and an area picture of why it works; any base (10, 100, 50, …)
  - *Division*, three ways, with every quotient and remainder checked:
    - *near a base* (Nikhilam, "transpose and apply") for divisors just below 10ᵏ: each quotient digit times the
      complement (11 for 89) is added under the next columns, a line splits off the remainder columns, carries and a
      final adjustment give the answer
    - *the flag* (Dhvajanka) for any divisor: divide by the first digit only and subtract flag × the previous quotient
      digits as you go, with the digits that must be taken smaller marked — for two-digit divisors this is also
      Trachtenberg's fast method
    - *Trachtenberg's table*: the multiples 1–10 built by adding, with a digit-sum check column and the 10× row as a
      seal, then look up and subtract; the answer verified by digit sums
  - *Divisibility*: the tests for 2–11 and 13 (last digits, digit sums, alternating sums, the shrinking rules for 7
    and 13) worked on your number, each verdict checked
  - *Reciprocals*: 1/n by long division of the remainders — where the cycle starts and how long it is; for cyclic
    numbers like 1/7 and 1/17 every k/n as a rotation of the same cycle
  - *Digit-sum check*: casting out nines for +, −, ×, ÷, with nines and pairs that make 9 struck out — and an
    example of a wrong answer it cannot catch (swapped digits)
  - *Square and cube roots* of perfect powers: the last-digit table gives the last digit(s), the bracket between
    consecutive tens (or cubes) gives the first, the midpoint breaks the tie
  - *Cubing* two-digit numbers (Anurupya): a geometric progression a³, a²b, ab², b³, the middle terms doubled, then
    the columns added with carries
  - *Magic squares* of odd order by the walk (middle of the right column, south-east, west when blocked), all sums shown
  - *Major System*: digits ↔ consonants (Latin, or the Russian БЦК), with your words decoded back to check each pair
- **▦ Models (Singapore method, pictorial stage)**
  - *Bar models*: part–whole, comparison, units; braces for totals, `?` for the unknown,
    `[1, 1]=?` to put a brace under some parts (e.g. "2/5 of 60")
  - *Fractions*: bars or circles, stacked fraction walls (equivalence, comparison), improper fractions
  - *Percent*: hundred grid, or percent bar in tenths with a double number line ("25% of 80")
  - *Number bonds*: a whole and 2–4 parts
  - *Addition and subtraction*: counters put together or crossed out, hops along a number line, the same difference
    slid to a whole ten, and **in columns**: the written method to 999 999, worked a column at a time with the step
    slider. A carried 1 is written small over the next column; a top digit that is too small takes a ten from the
    column on its left, which is crossed out and written one less, and a row of zeros is crossed in one go and
    stands at 9 (4003 − 1568). Each worked column's own sum is written beside it (13 − 8 = 5), and a difference is
    checked by adding back
  - *Multiplication*, from counting to algebra, each with a step-by-step slider:
    equal groups (3 × 4 = 4 + 4 + 4, with skip counts), arrays (rows with running totals; b × a = a × b),
    number-line jumps, the place-value area model (23 × 14 = 200 + 80 + 30 + 12 = 322), and the
    lattice (gelosia) method — digit products split by diagonals, bands added with carries, read down and along,
    and the **hundred grid** for decimals: a square is 1, cut into a hundred; b tenths shaded down, a tenths across,
    and where they cross is the product counted in hundredths (0.3 × 0.4 = 12 × 0.01 = 0.12, up to 3 × 3 squares)
  - *Fraction operations*: + − × ÷ with whole numbers, fractions, mixed numbers and decimals, step by step —
    lowest common denominator (lcm), cross-cancelling (with struck-out factors), keep–change–flip, simplifying by
    the gcd and back to a mixed number; bars on the common denominator, the area model for ×, and
    "how many times does it fit" for ÷. Two more pictures for the same working: **sharing** (3 ÷ 4 as three wholes
    shared among four, each whole cut into quarters and one share, a piece of each, picked out; 1/3 ÷ 4 = 1/12 the
    same way) and **a fraction of a number** (2/3 of 12 as twelve counters in three equal rows, two rows picked out)
  - *Fraction rule cards* (a live piece, Arithmetic → Fractions): the rule for ×, ÷, + or − in one sentence ("times
    the top, times the bottom"), the question, and the working under it in colour, tops blue, bottoms red, the
    answer green, with arrows for what is multiplied with what (÷ flips the second fraction first, + and − rename
    both over the smallest common bottom). A picture under the working shows why: × as a square cut into columns and
    rows (the overlap is the top, all the cells the bottom), ÷ as how many of the second fraction's small pieces fit
    in the first's, + and − as bars re-cut into pieces of one size. Each step is answered by tapping one of a few tiles; a wrong tile is a
    common mistake (adding the tops, flipping the first fraction, adding the bottoms) and says why. The die deals
    new numbers
  - *Fraction sums, step by step* (a live piece, Arithmetic → Fractions): a sum such as (1/2 + 1/3 + 1/4) × 24, typed
    plainly or in LaTeX or dealt by the die, worked out one sign at a time, each step on a new line with the number it
    made in green and the numbers it came from underlined. The pupil taps the sign to work out next (a wrong one says
    why: brackets first, × and ÷ before + and −, − and ÷ from the left), then its answer among a few tiles, with the
    rule and the working over the common bottom written above them; wrong tiles give the rule cards' reasons. Under the tiles a
    picture of the step: + and − on one bar in pieces of the common bottom, a whole number times a fraction as groups of
    dots (13/12 of 24) or lots on a bar, two fractions times as the square cut both ways, ÷ in small pieces.
  - *Percentages & ratios*: step-by-step solvers with Singapore bar models — p% of a number (the 1% method),
    what percent, the whole from a part, increase/decrease with a multiplier, percentage change, reverse
    percentages (with the classic mistake shown in red), simple vs compound interest; simplifying ratios (also
    decimals and fractions), sharing a total in a ratio, one part known, and proportions with a ratio table
- **🧊 3D (three.js)** — rotate with the mouse, then insert a snapshot (stays editable, camera angle is saved)
  - *Solids*: cuboid, prism (regular 3–8-gon base), square pyramid, cylinder, cone, sphere —
    dimension labels, see-through mode, volume & surface-area formulas
  - *Nets*: a slider unfolds the cuboid, prism, pyramid, cylinder or cone into its net ("Top view" shows
    it flat); the cylinder's curved side unrolls into a 2πr × h rectangle between its circles, and the
    cone's into a sector of radius l and angle θ = 360°·r/l touching the base circle
  - *Matrix 3×3*: a 3×3 matrix acting on space — the unit cube becomes a parallelepiped with
    volume |det M|, î ĵ k̂ land on the (green / red / blue) columns, the z = 0 grid is transformed,
    and a slider animates from I to M; the snapshot includes the matrix and det
  - *Unit cubes*: volume as counting — an a × b × c cuboid, or build your own stacks on a plan grid
- **📐 Geometry** — drag points on a grid and everything is measured live
  - *Triangle*: side lengths (exact, e.g. √13), angles that always sum to 180°, the height from C
    with ½ · c · h, and its type (right / acute / obtuse · equilateral / isosceles / scalene)
  - *Quadrilateral*: angles sum to 360° (reflex corners too), perimeter, area, and a live name —
    square, rectangle, rhombus, parallelogram, trapezium, kite
  - *Circle*: r, d, C = 2πr, S = πr², C : d = π
  - *Pythagoras*: squares on all three sides of a right triangle — a² + b² = c² you can count on the grid; "Why?"
    steps through the squares, their sum, the proof with four triangles in a 7 × 7 square, and finding a missing side
  - *Angle facts*: angles on a straight line (180°), around a point (360°), vertically opposite
    (equal, same colour), and parallel lines cut by a transversal — corresponding, alternate and
    co-interior angles, numbered 1–8
  - *Symmetry*: reflect a shape in any mirror line (vertical, horizontal, diagonal or tilted) with
    right-angle connectors and equal-distance ticks and A(4, 2) → A′(12, 2); find all lines of symmetry
    and the order of rotational symmetry automatically (square 4/4, parallelogram 0/2); and a practice
    mode where students drag the image points and press Check (correct points turn green)
  - *Protractor*: a real-looking protractor laid along arm OA (1° ticks, inner and outer scales);
    drag the arms, snap to 1° or 5°, and "hide the answer" so students read it themselves
- **⊙ School geometry** — type what you know; every answer comes with its reason and a figure drawn to fit
  - *Circle theorems*: the angle at the centre, the angle in a semicircle, angles in the same segment, cyclic
    quadrilaterals, tangent and radius, two tangents from a point, the alternate segment, the perpendicular from the
    centre to a chord, intersecting chords, tangent–secant and two secants (AE × EB = CE × ED, PT² = PA × PB,
    PA × PB = PC × PD). Each angle or length
    is found with its reason (isosceles triangle, angles in a triangle, Pythagoras, SOH CAH TOA…), unknowns such as
    ∠A = 2x, ∠C = x + 30 are solved for, and the figure is drawn to the angles found: given in blue, found in green,
    still unknown in red
  - *Similar & congruent*: ABC ~ DEF with the scale factor, every missing side and angle, x in the sides, the A-shape
    (DE ∥ BC, AD + DB = AB) and the X-shape; ABC, DEF says which test proves it — SSS, SAS, ASA, AAS, RHS for
    congruence, AA, SSS, SAS for similarity — with tick marks and arcs on the matching parts, and why two sides and a
    non-included angle are not enough; and lengths 2 : 3 → areas 4 : 9 → volumes 8 : 27 in any direction
  - *Transformations*: translate by a vector, reflect in any line (y = x, x = 2, y = −x + 3), rotate about any centre,
    enlarge by any factor (fractional and negative too), one after another, with the rule (x, y) ↦ (−y + 3, x + 1),
    each corner's image and the construction lines on a grid; two in a row are named as one when they can be; and
    object → image finds the single transformation — the centre and angle of a rotation from perpendicular bisectors,
    the centre and factor of an enlargement from rays, the mirror line, or the vector
  - *Surface area & volume*: cube, cuboid, triangular prism, cylinder, cone, sphere, hemisphere, pyramid and frustum,
    exact in π (90π ≈ 282.74 cm³), the slant height by Pythagoras, a missing length from the volume or the surface
    area (V = 36π gives r = 3), solids stacked with + (the touching faces are taken off) or with a hole through
    them, a drawing with the measurements and the net with the area of each face
  - *Constructions & loci*: the perpendicular bisector, the angle bisector, the perpendicular from or at a point, a
    triangle from three sides, and angles of 60°, 30°, 90° and 45° — compass arcs, numbered steps and the line's
    equation; loci (r from a point or a segment, equidistant from two points or two lines, closer to A than B, inside
    a shape) joined with "and", the region that meets every condition shaded and where the loci meet marked
- **xy Coordinate geometry** — type points, lines and circles; exact fractions and surds, every step named, on a grid
  with equal units
  - *Points*: Δx and Δy as the legs of a right triangle, the distance by Pythagoras (√13, 8√5/5), the midpoint, the
    gradient, and the point dividing AB in a ratio
  - *Equation of a line*: from an equation in any form, two points, a point and m, or m and c — rearranged to
    y = mx + c, the intercepts, the general form ax + by + c = 0, and the rise/run triangle on the graph
  - *Parallel & perpendicular*: the parallel and the perpendicular through a point (m₁·m₂ = −1), the foot of the
    perpendicular with its right angle, and the distance |ax₀ + by₀ + c| / √(a² + b²)
  - *Where lines meet*: substitution when one line is y = …, elimination otherwise; parallel and coincident lines
  - *Circles*: x² + y² + Dx + Ey + F = 0 by completing the square, or centre and radius (or a point on it) to the
    equation; a point inside, on or outside, the tangent at a point, and a line cutting, touching or missing the circle
    by the discriminant, with exact intersection points
  - *Shapes*: side lengths and gradients, parallel sides (arrow ticks) and right angles, the name (right-angled
    isosceles triangle, square, rectangle, rhombus, parallelogram, trapezium, kite) and the area by the shoelace
    formula, drawn as the criss-cross it is named after
- **↗ Vectors** — in 2D and 3D, exactly (fractions and simplified surds); 2D on a grid, 3D in a view turned so
  that no arrow, line or plane is seen end-on, with dashed drops to the floor to show depth
  - *Vectors*: name vectors and points (a = (2, 1, −1), 3i − 2j + 6k, A(1, 2, 0)) and type an expression (2a − 3b,
    AB, AB + BC): written out, scaled, added, drawn nose to tail; the length, the unit vector, parallel vectors
  - *Dot product*: a·b, the angle (exact when it is a whole number of degrees: 60°, 120°), acute/right/obtuse,
    the angle ABC from three points, and the scalar and vector projection drawn as a shadow
  - *Cross product*: by the 3×3 determinant expanded along i, j, k and checked against both vectors, the areas of
    the parallelogram and the triangle, and the scalar triple product with the volumes of the box and the tetrahedron
  - *Lines*: from two points, r = a + t·d or (x − 1)/2 = (y + 1)/3 = z — vector, parametric and Cartesian equations;
    the foot of the perpendicular from a point and the distance; two lines meeting, parallel or skew (with the
    shortest distance and the common perpendicular), and the angle between them
  - *Planes*: from ax + by + cz = d, r·n = d, a point and a normal, three points or r = a + λu + μv; the
    distance and foot from a point, where a line meets a plane (or why it doesn't) and the angle, and two planes:
    their line of intersection and the angle, or the gap between parallel planes
- **⚖ Equations & polynomials** — school algebra one line at a time, in exact fractions, every step labelled with what
  was done to both sides
  - *Linear equations*: take the smaller x-term from both sides, then the number, then divide; a balance scale with
    x-bags and unit weights when the numbers are small, the crossed-out items being the ones taken from both pans;
    "every number" and "no solution" cases; a check by substitution
  - *Inequalities*: the same steps, with the sign flipping (in red) when dividing by a negative; two-sided ones such as
    −3 < 2x + 1 ≤ 7 on all three parts; the answer on a number line with open or filled dots
  - *Expand brackets*: the grid method — every term times every term, like terms collected in the colour of their power;
    up to three brackets, `(x + 1)^3` and a number in front
  - *Factor*: common factor (and x) first, then the ac method — the table of pairs p·q = ac with the one adding to b
    ticked, the middle term split, grouped, and the common bracket; differences of squares and perfect squares named;
    "doesn't factor" with the discriminant when no pair exists
  - *Quadratic equations*, four ways: factoring and the zero product, completing the square (drawn as a square with
    two strips and the missing corner), the formula with the discriminant (exact surds, complex roots pointed to the
    Complex numbers tool), and vertex form with the parabola, vertex, axis, roots and y-intercept
- **x³ Polynomials** — beyond quadratics, every number exact
  - *Division*: long division set out as on paper (the quotient over the bar, each product subtracted, the next term
    brought down, 0x² for a missing power), synthetic division for a linear divisor (also bx − a), dividend =
    divisor × quotient + remainder, the fraction form, and the remainder theorem f(a) as a check
  - *Factor theorem*: f(x) with unknown coefficients and conditions — "(x − 2) is a factor", "remainder −12 when
    divided by (x + 1)", f(1) = 0 — each substituted into an equation, solved together by elimination (labelled
    (1) + (2), 2×(1) − (2)), f written out and factorised, the conditions as points on the graph; with no unknowns,
    the remainders; with no conditions, a search through the ±p/q candidates
  - *Factor & solve*: cubics and quartics — x or a number taken out, a hidden quadratic (x⁴ − 5x² + 4, x⁶ − 9x³ + 8)
    by u = xᵏ, otherwise the rational root candidates tried one by one and each root divided out (synthetic division
    tables), then factorising or the quadratic formula with surds, and numbers when no rational root is left;
    repeated roots named; inequalities f(x) > 0 with a sign table (one row per factor) and the answer as inequalities,
    as intervals and on the graph
  - *Binomial expansion*: (2x − 3)⁵ term by term from Σ C(n, r)aⁿ⁻ʳbʳ with Pascal's triangle; one term (x³ in
    (2x − 3)⁸, the term independent of x in (x + 2/x)⁶) from the general term; the first few terms and an estimate
    such as 1.02⁸; any other power — (1 + 2x)⁻¹, √(4 + x), 1/(1 − 3x)² — as the binomial series, aⁿ taken out, with
    the interval of validity and a graph of the series hugging the curve inside it
  - *Line & curve*: one linear and one other equation (parabola, circle, ellipse, hyperbola xy = 6, a cubic) —
    make x or y the subject, substitute, collect, the discriminant decides between two points, a tangent and none,
    exact points (surds included) and both graphs with equal units
  - *Partial fractions*: linear, repeated and quadratic factors in the denominator, an improper fraction divided first;
    the identity, the letters found by putting x = each root (cover-up) and the rest by comparing coefficients, and a
    check at a number
- **xⁿ Powers, roots & logs** — exact wherever the answer is exact, every step named
  - *Index laws*: brackets opened ((ab)ⁿ, (a/b)ⁿ, (aᵐ)ⁿ, ⁿ√a = a^(1/n)), powers of the same base added or subtracted,
    a⁰ = 1 and a⁻ⁿ = 1/aⁿ, 8^(2/3) = (∛8)² = 4; with whole powers every factor is drawn as a chip, and chips above
    and below the line cancel; a check by substituting numbers for the letters
  - *Scientific notation*: a number into standard form and back, with the decimal point hopping place by place;
    × ÷ (multiply the numbers, add the powers) and + − (both with the larger power), then back to 1 ≤ a < 10
  - *Surds*: the largest square (or cube) factor out of the root, drawn as pairs of prime factors leaving the root sign;
    expanding brackets, √a·√b = √(ab), collecting like surds, and rationalising with √r/√r, ∛r² or the conjugate
  - *Logarithms*: log_b x as "which power of b gives x?" — written as powers of a common base (log₉ 27 = 3/2), the
    power, product and quotient laws, change of base with the two whole powers it lies between, and y = log_b x
    mirrored from y = bˣ in the line y = x
  - *Exponential equations*: a common base and equal powers (9ˣ = 27ˣ⁻¹), or taking logs (2²ˣ = 3ˣ⁺¹); log equations
    combined into one log, the domain worked out first, and a root that makes an argument negative thrown out
- **f(x) Functions & graphs** — exact for polynomials and fractions of them, numerical (and said so) for the rest;
  |x| works everywhere (`|x − 2|`, `abs(x)`)
  - *Domain & range*: every restriction found and solved — denominators, even roots, logs, arcsin, tan's gaps
    (x ≠ π/2 + kπ) — and the range from the stationary values, the values at closed ends and the limits at open
    ones (1/(x² − 1) → (−∞, −1] ∪ (0, ∞)); the domain drawn along the x-axis and the range along the y-axis
  - *Composite & inverse*: fg(x) and gf(x) with their domains, fg(2) through two function machines; f⁻¹ by undoing
    the layers one at a time (subtract, divide, square, take logs …), by collecting y for (ax + b)/(cx + d), or by
    completing the square — refused, with a suggested restriction, when f is not one-to-one; f and f⁻¹ mirrored in y = x
  - *Transformations*: y = a·f(b·x + c) + d split into its steps in the right order (stretch, reflect, translate),
    y = |f(x)| and y = f(|x|), one small picture per step with the key points carried along
  - *Curve sketching*: factorised, holes, intercepts, vertical asymptotes with the side each branch goes, horizontal
    or oblique asymptotes (by division) and where the curve crosses them, stationary points exactly (2 ± √3) with
    their type, and sign charts of f and f′ drawn over the graph
- **aₙ Sequences & series** — exact fractions while they stay small; the terms and the partial sums drawn side by side
  - *Find the rule*: type the first terms; the difference table finds linear, quadratic and cubic rules (the term
    before the first, take away an², Newton's forward differences), constant ratios give a geometric rule, otherwise
    a recurrence of order 1 or 2 (Fibonacci); the next terms, any term (u50) and which term a value is (= 401)
  - *Arithmetic*: from terms or any two facts (a, d, u₅ = 17, S₁₀ = 155), solved together and checked against the
    rest; the nth term and Sₙ simplified, which term a value is, the first n with uₙ or Sₙ past a bound, and the sum
    as two copies (one upside down) filling an n × (first + last) rectangle
  - *Geometric*: from terms, a and r, two terms (r as a root, with −r when it fits too), S∞ or a sum; the nth term,
    Sₙ, the sum to infinity with the partial sums closing in on it, and the first n past a bound by logarithms
  - *Σ notation*: `sum k=1..20 (3k − 2)`, `sum r=1..n r(r + 1)` or `sum k=1..∞ (1/2)^k` — polynomials split and
    summed by the standard results for Σk, Σk², Σk³ (up to k⁶) and factorised (n(n + 1)(n + 2)/3), sums that start
    later as a difference, powers as geometric series, fractions like 1/(k(k + 1)) by partial fractions with the
    cancelling shown line by line, and series written out with dots (1 + 4 + 7 + … + 100, 8 − 4 + 2 − …)
  - *Recurrence*: `u(n+1) = u(n)/2 + 3; u(1) = 2` — the first steps substituted, fixed points (exactly for
    polynomials) with the slope deciding whether they attract, a closed form for linear ones, a cobweb diagram, and
    whether the terms converge, diverge, cycle or never settle; second-order linear ones by the characteristic
    equation, with surd roots (Binet's formula for Fibonacci)
- **ℂ Complex numbers** — type z as `3+4i`, `2e^(iπ/3)`, `2∠150°` or `sqrt(-4)`; exact values where they are simple
  (√2/2, π/3), and every picture in the complex plane
  - *Forms*: a + bi ↔ r(cos θ + i sin θ) ↔ re^{iθ}, with |z|, the argument from arctan and the quadrant, the conjugate
    and 1/z
  - *Operations*: + − × ÷ step by step (i² = −1, multiplying by the conjugate) — adding as a parallelogram,
    multiplying and dividing as lengths multiplied / divided and angles added / subtracted
  - *Powers*: De Moivre's theorem with the angle reduced mod 2π, the spiral of powers, and the cycle of iⁿ
  - *Roots*: all n-th roots as the corners of a regular polygon on a circle
  - *Quadratics*: a negative discriminant, the conjugate pair of roots next to the parabola that never meets the
    x-axis, and Vieta's check
  - *Euler's formula*: e^{iθ} = cos θ + i sin θ on the unit circle, and e^{iπ} + 1 = 0
- **[ ] Matrices** — exact fractions throughout
  - *Calculate with steps*: A ± B, A·B (each entry expanded), k·A, Aᵀ, det A (cofactor expansion),
    A⁻¹ (formula for 2×2, Gauss–Jordan on [A | I] for larger), and solving Ax = b by row reduction
    with every row operation shown — unique, parametric (x = 3 − 2t) or no solution (∅)
  - *Transformation*: a 2×2 matrix acting on the plane — bent grid, unit square → parallelogram
    with area |det|, basis vectors on the columns, an "F" that flips when det < 0, and a slider from I to M
- **⬡ Graph theory** — type any (multi)graph as an edge list, or start from K₅, K₃,₃, Petersen, the cube, …;
  force-directed, circular or two-ring layouts, and the same graph carries over between topics
  - *Properties*: degrees and the handshake lemma, components, bipartite (2-colouring, or an odd cycle as proof),
    trees, regular, simple and complete graphs
  - *Euler trails*: the parity test, Königsberg's bridges, and the trail found by Hierholzer's algorithm, numbered
  - *Hamiltonian cycles*: backtracking search for a cycle or path (dodecahedron, Petersen has none), Dirac's theorem
  - *Colouring*: the exact chromatic number vs Welsh–Powell greedy (with a crown graph where greedy fails), and the
    largest clique as a lower bound
  - *Walks*: the adjacency matrix and Aᵏ, the walks listed, and triangles from trace(A³) / 6
  - *Spanning trees*: Kirchhoff's matrix-tree theorem on the Laplacian, Cayley's nⁿ⁻², and every tree drawn when few
- **∧ Logic** — propositional logic and the reasoning puzzles of aptitude tests; type formulas with ¬ ∧ ∨ → ↔ ⊕
  (or ~ & | -> <-> ^, or words), with a symbol palette
  - *Truth tables*: built column by column from the subformulas; tautology, contradiction or satisfiable
  - *Equivalence*: two formulas side by side (De Morgan, contrapositive vs converse, distributivity), the rows
    where they differ, and one-way implication
  - *Normal forms*: a Karnaugh map (1–4 variables) with the loops of a minimal sum of products, wrap-around groups
    and don't-cares (`m(1,3,7) + d(0,2)`), the canonical Σm / ΠM forms and the minimal product of sums
  - *Circuits*: the formula as AND / OR / NOT / XOR / NAND / NOR gates, with the wires coloured by the input values
  - *Arguments*: validity by truth table with the counterexample row, and the rule named — modus ponens / tollens,
    hypothetical and disjunctive syllogism, transposition, dilemma — or the fallacy (affirming the consequent,
    denying the antecedent)
  - *Truth trees*: the premises and the negated conclusion broken into their parts, ∧-like formulas stacked and
    ∨-like ones split, every line numbered with the row and rule it came from and ticked once used; branches close
    (✗, with the two rows) or stay open (○, with the row of the truth table they give). Leave the premises empty to
    test a tautology, or the conclusion empty to test whether the formulas can all be true
  - *Syllogisms*: two premises in plain words (All / No / Some / Some … not, in English, Russian or Georgian) or
    just a mood and figure (`EIO-2`, `Festino`); the terms found and the major premise put first, three-circle Venn
    diagrams of the premises and the conclusion with distributed terms underlined, the medieval name, the rule that
    is broken (undistributed middle, illicit major / minor, exclusive premises, existential fallacy), and what
    follows when no conclusion is given; read the modern way (15 valid forms) or Aristotle's (no empty terms, 24)
  - *Strengthen / weaken*: the argument written with letters (a legend says what each means), premises, background
    links and a conclusion; an argument map with the unstated premise found automatically (the simplest extra premise
    that makes it valid), a pattern card (what people say → what to do, correlation → cause, sample → everyone,
    analogy, plan → goal, criterion → decision) with its typical gap, strengtheners and weakeners, and every answer
    option judged — closes the gap, needed, strengthens, weakens, defeats, irrelevant or denies a premise — by how it
    moves the share of cases where the conclusion holds
  - *Constraint boards*: grouping (bins with capacities) and ordering (slots) puzzles in a compact notation —
    `A@Chveli`, `C=G`, `A≠B`, `X<Y`, `[X·Y]`, `X∉m`, `F@Kala → E@Chveli` — with every conditional written
    together with its contrapositive, what is forced and ruled out before any question, an "if …" assumption worked
    on a copy of the board, and a sweep of the answer options showing which constraint kills each one; options
    that are statements (`C@Kala`) are marked must be true / must be false / could be / fixes the whole board
  - *Logic grids*: matching puzzles of two to four categories (owners, years, breeds, names), the categories and
    clues typed in a small notation — `Anita = beagle`, `Anita ≠ 2009`, `Molly < Toby`, `Riley = beagle + 1`,
    `Barbara ≠ beagle ≠ 2009` (all different), `{Douglas, Sam} = {2006, collie}` (one each), joined with and, or,
    not, → — and worked out a step at a time the way a person does: "only one left" in a row, copying a ● pair's
    marks across, each clue on its own and then with the marks so far, and, when nothing moves, supposing a pair and
    finding the clue it breaks. Each step lights its marks on the staircase grid, with the candidates still open
    underneath, by year or price when there is a category of numbers; at the end, solved, or how many answers the
    clues allow
  - *Mill's methods*: finding a cause three ways. Agreement and difference: a table of cases (`Ann: oysters, salad,
    cake -> sick`), drawn with a ● for each factor, the column every case with the effect shares (blue; green when
    it is also in none of the others, the joint method) and brackets joining two cases that differ in one factor
    only, with what is necessary, what makes the difference and what is sufficient so far — and Mill's warning that
    a factor nobody listed fools them all. Concomitant variation: rows of numbers, each factor drawn against the
    effect with its correlation, and the warning that two factors moving together may share a third cause (ice
    cream and drowning). Residues: the whole less the known parts as a bar model, the rest left to the factor named
  - *Square of opposition*: one statement (All / No / Some / Some … not, in any of the three languages, or just A,
    E, I, O) given true or false, and the square: all four statements on its terms, each true, false or open, with
    the link that settles it — contradictories, contraries, subcontraries, subalterns — and, read the modern way
    where a term may be empty, only the diagonals left standing. Under it, the converse, obverse and contrapositive,
    with what still follows by limitation (All S are P → Some P are S). Every verdict comes from the Venn regions of
    the two terms
  - *Truth-tellers & liars*: Smullyan's islands solved by checking X ↔ (what X says) in every row
  - *Sets*: Venn diagrams (1–3 sets) of ∪ ∩ ∖ Δ ′ expressions, two expressions compared, and x ∈ … as logic
  - The examples include the 2025 NAEC master's exam in logical reasoning (variant I): the grouping and
    scheduling scenarios (items 12–17), the statues (8), the truth-teller (11), strengthen / weaken (5, 9) and the
    deduction items
- **ⁿCₖ Combinatorics** — exact counts (BigInt), with every case listed when small
  - *Counting*: permutations, combinations, sequences and multisets on an "order matters? / repetition?" grid,
    all outcomes listed (permutations grouped by combination, so P = C · r!), and anagrams of words (MISSISSIPPI)
  - *Pascal's triangle*: a row and the binomial expansion of (a + b)ⁿ, the addition rule, the hockey stick,
    odd entries forming Sierpiński's triangle, and the shallow diagonals giving Fibonacci numbers
  - *Stars and bars*: k identical balls in n boxes (empty allowed or not) with the diagrams and tuples
  - *Inclusion–exclusion*: two- or three-set Venn diagrams from set sizes, or "divisible by 2, 3 or 5 up to N"
  - *Special numbers*: Catalan numbers with all Dyck paths and bracket strings, derangements (→ 1/e), Stirling
    numbers of the second kind with Bell numbers and set partitions, and integer partitions as Ferrers diagrams
- **ℤ Number theory** — exact, with every step shown
  - *Primes*: the sieve of Eratosthenes up to 400, prime by prime with a slider; crossed-out numbers coloured by
    their smallest prime factor, and why primes up to √n suffice
  - *Factorization*: a factor tree (or a division ladder for many factors) up to 10¹², the canonical form,
    d(n), σ(n) and φ(n) worked out, divisors in pairs, and perfect / abundant / deficient
  - *GCD & LCM*: Euclid's algorithm beside squares cut from an a × b rectangle; the extended Euclid table with
    Bézout's identity; a·x + b·y = c with the general solution, lattice points on the line and non-negative solutions
  - *Modular arithmetic*: a mod m on a clock, + and × tables of ℤ_m (units, zero divisors, fields), fast powers
    by repeated squaring with Fermat / Euler, and modular inverses
  - *Congruences*: a·x ≡ b (mod m) with all solutions, and systems solved step by step with the Chinese remainder
    theorem (also for non-coprime moduli), drawn as rows of matching numbers
  - *Number bases*: any base 2–36, place-value expansion, repeated division read from bottom to top, and the
    grouping shortcut between bases 2, 4, 8, 16, 32
  - *Base arithmetic*: adding, subtracting and multiplying in any base 2–16 in columns, as by hand — carries above
    the columns, borrowed digits crossed out, one row per digit of a longer multiplier — with each carry or borrow
    explained and the check in base 10
- **θ Trigonometry**
  - *Unit circle*: P = (cos θ, sin θ) with the cos (green), sin (red) and tan (orange) segments, the sine wave traced
    alongside, exact values for every multiple of 15° (sin 75° = (√6 + √2)/4), degrees or radians, quadrant
    signs (All Students Take Calculus) and the reference angle
  - *Compass*: the unit circle as a compass — North/South is the sign of sin, East/West the sign of cos, and each
    quadrant is remembered by its two neighbours. Cue words per direction (your own, or the language's default:
    nose / eat cookies / soup / wet milk), the sector θ lands in with the signs of sin, cos and tan, and the compass
    bearing of the same direction (clockwise from North) next to the angle (anticlockwise from East). Or label the
    quadrants with diagonal images of their own and the feeling that carries the signs (straw — clean, all +; sick
    nose — mixed; man in soup — heavy, all −; cookie in milk — mixed, calmer), plus a gaze drill
  - *Hand trick*: the values worked out, not memorised — the fingers fan along 0°, 30°, 45°, 60° and 90°; fold
    the one for θ and the fingers toward 0° count n for sin = √n/2, those toward 90° count m for cos = √m/2 (the
    √n/2 ladder, lit beside it). Any multiple of 30° or 45°: the hand gives the size, the compass the signs. Radians
    read as slices — the denominator names the slice, the numerator counts them from East (7π/6 = 7 × 30°) — each
    slice with a peg of your own or the default (π: half a pie in the wet milk; /2 a knee bent square; /3 a musical
    triangle; /4 the straw, tilted; /6 a clock hand, one hour)
  - *Right triangle*: SOH CAH TOA from any two of a, b, c, θ — every step, given parts in blue
  - *Solve a triangle*: SSS and SAS with the law of cosines, ASA/AAS with the law of sines, and the ambiguous
    SSA case — two triangles, one, or none — with areas ½·ab·sin C
  - *Graphs*: y = A·sin/cos/tan(B(x − C)) + D against the base graph, with amplitude, period, phase shift and
    midline marked, tan asymptotes, degrees or radians
  - *Equations*: sin/cos/tan x = k — the principal angle, all solutions in one turn on the unit circle and the graph,
    and the general solution (x = ±150° + 360°n)
- **≡ Trig identities** — exact numbers are sums of surds, and every line of a proof is checked numerically
  - *Compound angles*: exact values from the compound, double and half angle formulas — sin 75° = sin(45° + 30°) =
    (√6 + √2)/4, tan 15° = 2 − √3 by rationalising, cos 22.5° = √(2 + √2)/2 with its sign from the quadrant; given
    ratios (sin A = 3/5, A acute; cos B = −5/13, B obtuse) the other ratios by sin² + cos² = 1 and the quadrant, then
    sin(A ± B), cos 2A, tan(A + B) …; or an expansion (sin 3x = 3 sin x − 4 sin³x, cos(x + 60°)) — with the unit
    circle and the quadrant triangles
  - *R sin(x + α)*: a sin x + b cos x as one wave — compare coefficients, R = √(a² + b²), tan α (exact when α is a
    multiple of 15°), in any of the four forms, the largest and smallest values and where they are, and
    a sin x + b cos x = k solved over an interval; the R–α triangle and the two waves adding up to one
  - *Prove an identity*: each side is rewritten in sin and cos of one angle (compound and double angles, sec, cosec,
    cot), put over one fraction, then sin² + cos² = 1 (used five ways) and cancelling common factors; of all the
    routes, the shortest one where the two sides meet is shown, starting from the longer side, with the formulas
    used. A false identity gets a counterexample and the two different graphs
  - *Equations*: 2cos²x + 3 sin x = 3 → a quadratic in sin x, factorised; sin 2x = cos x → cos x(2 sin x − 1) = 0;
    3 tan²x − 2 sec x = 2 → a quadratic in cos x; 2 sin²x = sin x cos x → ÷ cos x for tan; sin(2x − 30°) = ½ by
    θ = 2x − 30° over the stretched interval; sin x + √3 cos x = 1 by the R-form — every solution in the interval,
    exact when possible, in degrees or radians, with values where a side has none thrown out, and numerically
    (and said so) when no identity helps
- **ε Analysis** — the definitions of real analysis, drawn and checked numerically
  - *Sequences ε–N*: aₙ against the band L ± ε; N is found automatically (checked up to n = 5000),
    terms turn green from N on — and (−1)ⁿ shows what "no N works" looks like
  - *Limits ε–δ*: the ε-band, the largest δ that works (x² → 4, sin x / x → 1, (x² − 1)/(x − 1) → 2,
    one-sided √x), the ε × δ box the curve must stay in, and sign(x) at 0 where no δ exists
  - *Derivative*: secant through (a, f(a)) and (a + h, f(a + h)) with Δy / h, the tangent f′(a),
    an optional f′(x) curve, and |x| at 0 flagged as not differentiable (left slope −1, right 1)
  - *Riemann sums*: left, right, midpoint, trapezoid, lower and upper sums with n up to 100,
    negative area in red, and the error against the integral
  - *Series*: terms aₙ and partial sums Sₙ side by side — geometric, harmonic (diverges),
    1/n² → π²/6, alternating → ln 2, 1/n! → e, Leibniz → π
  - *Taylor*: Tₙ from symbolic derivatives with exact coefficients (x − x³/6), and a green strip
    where |f − Tₙ| < 0.01 that widens with the order up to the radius of convergence (1/(1 − x))
- **f′ Derivatives** — a small symbolic engine opens every pending derivative (u)′ one rule at a time, names the rule,
  simplifies, and checks the answer against a numerical derivative
  - *First principles*: f(x + h) expanded, f(x) taken away, ÷ h, h → 0 — for polynomials — with the secants through x₀
    closing in on the tangent
  - *Rules*: sum, constant multiple, power, product, quotient and chain rules, eˣ, aˣ, ln, log_b, all six trig functions,
    arcsin / arccos / arctan, sinh / cosh / tanh and xˣ; f and f′ drawn together
  - *Chain rule*: the function split into layers y = f(u), u = g(v), …, each differentiated, multiplied along a drawn
    chain x → v → u → y, and x put back
  - *Tangent & normal*: f(a) and f′(a) exactly where possible (also at π/2), the tangent y − f(a) = f′(a)(x − a) and the
    normal with gradient −1/f′(a), on equal units so the right angle shows
  - *Stationary points*: f′(x) = 0 solved exactly (rational roots, then the formula with surds such as 1 ± √2),
    maximum / minimum / point of inflection by the second derivative (or the sign of f′ when f″ = 0), a sign chart
    with ↗ ↘, and where f is increasing or decreasing
- **∇ Several variables** — calculus in x and y, the derivatives taken by the same rule-by-rule engine with the other
  letter held constant (each pending one written ∂/∂x (u)), every value checked by small steps
  - *Partial derivatives*: ∂f/∂x and ∂f/∂y step by step, their values at a point, and the two slices of the surface
    through it, f(x, b) and f(a, y), each with its tangent: a partial derivative is the slope of a slice
  - *Gradient*: ∇f = (∂f/∂x, ∂f/∂y), its value and length at the point, on a contour map with equal units: the arrow
    points uphill at right angles to the contour through the point, with the field of gradients around it
  - *Chain rule*: f(x, y) with x(t) and y(t), df/dt = ∂f/∂x · dx/dt + ∂f/∂y · dy/dt, drawn as a computation graph
    t → x, y → f with each edge's local derivative; the two paths multiplied along and added, as backprop does
  - *Jacobian*: a map (x, y) ↦ (u, v), its matrix of partial derivatives and det J; a small square of grid lines and
    where the map sends it, beside where J sends it (a parallelogram |det J| times the area, flipped when det J < 0)
  - *Hessian*: the second partial derivatives (the mixed ones agree), H at the point, its eigenvalues as curvatures
    along their eigenvectors on a contour map, minimum / maximum / saddle / undecided, and at a minimum the largest
    rate gradient descent can use, η < 2/λ₁
  - *Convexity*: f is convex where H is positive semidefinite; the smaller curvature checked over the map, where it is
    negative shaded, every stationary point found and named (the global minimum, local minima, saddles, maxima), the
    dashed chord between two minima with how far f rises above it, and a note when f goes lower than its one minimum
  - *Lagrange multipliers*: f on a constraint g(x, y) = c; ∇f = λ∇g written out and solved (Newton's method on x, y
    and λ), the largest and smallest values with λ, and on the map the constraint, the level curves of f that just
    touch it, and ∇f beside ∇g; λ as how fast the best value grows with c
- **∫ Integrals** — integration techniques, every step shown and every answer checked
  (differentiating F must give back f; definite values are compared with Simpson's rule)
  - *Substitution*: ∫ c·x^(m−1)·g(a·xᵐ + b) dx with g = uⁿ, eᵘ, sin, cos or 1/u — du, the integral in u,
    back to x, new limits, and side-by-side pictures showing the x-area equals the u-area
  - *By parts*: the DI table for xⁿ·eᵃˣ, xⁿ·sin ax, xⁿ·cos ax (arrows with + − + signs), LIATE for xⁿ ln x,
    and the cyclic case eᵃˣ sin bx where I comes back and is solved for
  - *Partial fractions*: any numerator over a denominator that factors over ℚ (found by the rational root
    theorem): long division when improper, repeated factors, one irreducible quadratic (ln + arctan), exact fractions
  - *Trig substitution*: x = a sin θ, a tan θ, a sec θ for six standard forms, with the reference triangle
    that brings the answer back to x
- **∫⌒ Applied calculus** — exact for polynomials (surd limits included), standard antiderivatives otherwise, and every
  answer checked by Simpson's rule
  - *Area*: under a curve or between two — where they meet, which is on top, each piece integrated, pieces below the
    axis counted as positive (with the signed integral beside it), e.g. 8√2/3 between x² and 2; exact at π and e too
  - *Volumes of revolution*: discs, washers (two curves) and shells about the y-axis, the answer as a multiple of π,
    and the solid drawn with its cross-sections
  - *Motion*: s(t) → v and a, when it is at rest, positions, displacement against distance travelled, graphs of s, v
    and a, and the path drawn on a line
  - *Optimisation*: the open box from a sheet, the fence by a river, the can of least metal and the nearest point on a
    parabola — the function, its range, f′ = 0, the second-derivative test and a picture
  - *Related rates*: the sliding ladder, the balloon, the filling cone and the ripple — the linking equation,
    differentiated with respect to t, and the numbers put in
- **y′ Differential equations** — solved step by step and checked against the equation
  - *Slope field*: dy/dx = f(x, y) as a field of dashes, with RK4 solution curves through your starting points
  - *Euler's method*: the step table yₙ₊₁ = yₙ + h·f(xₙ, yₙ), the Euler polygon against an accurate solution,
    and the error (halve h, halve the error)
  - *First order*: growth/decay (doubling time, half-life), Newton's cooling (equilibrium), logistic growth
    (partial fractions, fastest growth at K/2) and y′ + py = b·eᶜᵗ with an integrating factor — resonant case included
  - *Second order*: a·y″ + b·y′ + c·y = F·cos(ωt) — characteristic equation, the three root cases, C₁ and C₂
    from the initial values, over/critical/under-damped with the decay envelope, forcing and resonance (amplitude ∝ t)
  - *Phase plane*: x′ = f(x, y), y′ = g(x, y) with direction arrows and trajectories; for linear systems the matrix,
    trace, determinant, eigenvalues, eigenvector lines and the type (saddle, node, spiral, centre); predator–prey
    and the damped pendulum as nonlinear examples
- **≈ Numerical methods** — every value in a table, every step drawn, and the ways each method can fail
  - *Change of sign*: f(a) and f(b), a decimal search one place at a time and the bounds check that proves a root
    to k d.p. (f(2.085) < 0 < f(2.095) ⇒ α = 2.09); with no interval, the whole numbers from −10 to 10 are tried; it
    warns when a sign change comes from a break (1/(x − 2)) or when the signs agree but there is a touching root or
    a hidden pair of roots
  - *Bisection*: the table of aₙ, bₙ, mₙ and f(mₙ), the shrinking intervals drawn, the error bound (b − a)/2ⁿ⁺¹, and
    stopping when both ends round alike; *false position* cuts where the chord crosses instead
  - *Newton–Raphson*: f′(x) found symbolically, the first step substituted, the table with the error |xₙ − α| (the
    digits double), the tangents drawn down to the axis; a flat tangent, a cycle (0 → 1 → 0) or running away
    (∛x) is recognised; the *secant method* with two starting values
  - *Iteration*: x = g(x) (or xₙ₊₁ = …) with the staircase or cobweb on y = x, g′(α) and the |g′(α)| < 1 test, and
    a check that the limit solves the original equation — so a rearrangement that diverges is explained
  - *Trapezium & Simpson*: the strip width, the ordinates, the rules with the numbers put in (mid-ordinate too),
    the exact integral when there is one, the error and its percentage, over- or underestimate from the sign of f″,
    and with n = 2, 4, 8, … the observed order of the error (h² and h⁴); also from a table of values
  - *Numerical f′(x)*: forward, backward and central differences against the exact derivative, the chords drawn
    around the tangent; several h show error ∝ h and ∝ h², and where round-off takes over
- **🤖 Math for AI** — the maths that machine learning is written in: tensors, what is done to them, gradient descent, backpropagation, softmax with cross-entropy, embeddings with cosine similarity, and SVD with PCA
  - *Tensors* as NumPy and PyTorch see them, a box of numbers with a shape: type a number, a list `[5, 3, 7]`, a
    nested list `[[1, 2], [3, 4]]` or a shape `2x3x4` (filled 1, 2, 3, … in memory order; `shape 5` for a vector).
    A scalar is drawn as one cell, a vector as a row, a matrix as a grid with its rows and columns as axis 0 and
    axis 1, an order-3 tensor as its slices T[0], T[1], … beside the box they stack into, and an order-4 one (a
    batch) as rows of slices. The header writes it as T ∈ ℝ²ˣ³ˣ⁴ with the number of entries; the captions give the
    order (how many indices pick out one number), the shape, the strides of row-major storage, and for a matrix its
    rank, kept apart from its order (both get called "rank"). A column vector written as a 3 × 1 matrix has order 2,
    the list has order 1. `; T[1, 2, 3]` picks out an entry and shows where it sits in memory (1·12 + 2·4 + 3·1 =
    23). A list that is not a full box (rows of different lengths) is refused with the reason
  - *Tensor operations*, each drawn before and after with its line of code: a tensor and, after `;`, one of
    `reshape 4x6` (`-1` for the length to work out), `flatten`, `T`, `transpose 0 1` (swap two axes), `permute 2 0 1`
    or `sum`, `mean`, `max`, `min` with an axis and `keepdims`; or two tensors joined by `+`, `−`, `*`, `/` or `@`.
    Reshape keeps every number where it is in memory and gives it new strides; permute moves the strides with the
    axes, and when they stop being row-major the result is shown not to be contiguous, with the places in memory a
    row-by-row read visits (an image HWC → CHW with `permute 2 0 1`). A reduction uses up its axis, and keepdims
    keeps it with length 1 to broadcast back. Broadcasting lines the shapes up from the right and draws each operand
    stretched to the result, the copies pale (really stride 0); shapes that cannot broadcast say which lengths clash.
    `@` multiplies rows by columns, takes a vector as a row on the left and a column on the right (two vectors give
    the dot product), and multiplies a batch matrix by matrix with the batch axes broadcast. One entry of the result
    is worked out (`; [1, 0]` picks which), with the entries that make it up picked out in the inputs
  - *Gradient descent* on a function of x, or of x and y: `(x - 3)^2; start 0; rate 0.1`, with up to three rates
    side by side (`rate 0.02, 0.4, 1.05`), `steps` and `momentum 0.9`. The gradient is found symbolically and the
    rule written out; in one variable the steps are drawn on the curve, in two across the level curves (equal scales,
    so −∇f crosses them at right angles), with a table of the first steps and the first one worked out. Each rate's
    path is judged: it settles (the gradient under 0.1 % of where it started), is still on its way, overshoots or
    zigzags, bounces at the edge, runs away, or stops on a maximum or a saddle point because the slope is flat there;
    a lower point is found when it settled in a local minimum. From the curvature where it settled (or anywhere, for
    a quadratic) the largest rate is given, η < 2 / f″, or 2 over the Hessian's largest eigenvalue, and a long
    valley's steep-to-gentle ratio explains the zigzag that momentum smooths out
  - *Backpropagation*: an expression in named inputs and their values, `(w x + b - y)^2; x = 2, w = 3, b = 1, y = 10`
    (names are a letter with an optional number, so `w1x1` is w1 times x1; `sigmoid`, `relu`, `tanh`, `exp`, `ln`,
    `sin`, `cos`, `sqrt`, `abs`), drawn as its computational graph left to right: each input once however often it
    is used, constants folded into their operation (`· + 3`), every node with its value worked out forwards and its
    gradient ∂L/∂node backwards, every edge with its local derivative. One input's chain rule is written out along
    each path from it to L and added up where it is used more than once (`; explain w`), with the path drawn in
    orange and checked by a central difference; a dead ReLU or a saturated sigmoid is pointed out; and
    `; learn w b; rate 0.01` takes one step of gradient descent with the new values and the new L
  - *Softmax & cross-entropy*: scores such as `[2, 1, 0.1]`, with `labels cat, dog, bird`, a `target` (a class by
    number or label, or a distribution such as `[0.8, 0.1, 0.1]`) and up to three temperatures
    (`temperature 0.5, 1, 5`). One row per class: its score, e^(z − max), its probability as a bar over the target's
    dashed one, and the gradient p − y as a signed bar. The captions say why the largest score is taken off first
    (and when e^z would overflow without it), that two classes are the sigmoid of the difference, how temperature
    sharpens or flattens, the cross-entropy worked out against a uniform guess (ln k), a confident mistake, and for a
    soft target the entropy H(y) it can never go below and the KL divergence above it
  - *Embeddings & cosine similarity*: named vectors such as `cat [0.9, 0.8, 0.1], dog [0.85, 0.75, 0.2]` (or the rows
    of a list, called a, b, …), up to 8 of up to 12 entries, drawn as rows of cells shaded by value with their lengths.
    One pair is worked out (`compare cat dog`, or the first two): the dot product term by term, cos θ = a · b / (|a| |b|)
    with the angle and what it means (alike, something in common, unrelated, apart), why scaling a vector leaves the
    cosine alone but not the distance, and that for unit vectors the cosine is the dot product and
    |â − b̂|² = 2 − 2 cos θ. `query cat` ranks the others by cosine and says when the plain dot product would rank a
    longer vector first; `analogy king - man + woman` finds the nearest vector to the sum, leaving the three out. With
    three or more vectors the matrix of cosines (E Eᵀ for unit rows) is drawn beside them, and vectors in a plane are
    drawn as arrows with the angle between the pair and the analogy's steps dashed
  - *SVD & PCA*: a matrix such as `[[3, 2, 2], [2, 3, -2]]` (up to 8 × 8) taken apart as A = UΣVᵀ, the four matrices
    drawn as shaded grids and the singular values as bars with their share of σ₁² + σ₂² + … (the sum of the squared
    entries). The captions give the rank (the number of σ that are not 0), A as a sum of rank-1 pieces σᵢuᵢvᵢᵀ, the
    eigenvalues of a symmetric matrix, and the condition number; for a 2 × 2 matrix the unit circle is drawn beside the
    ellipse A makes of it, v₁ and v₂ going to σ₁u₁ and σ₂u₂. `rank 1` keeps the first pieces, fades the rest, and draws
    A₁ beside what it misses, which is √(the dropped σ²) and no rank-1 matrix beats (Eckart–Young). With `pca`, the
    rows are points (up to 30, with 2 to 8 features, also written `(2.5, 2.4), (0.5, 0.7), …`): they are centred
    (and with `standardize` scaled), and the covariance matrix, the principal components as its eigenvectors (the
    right singular vectors of the centred data), the variance each explains and what keeping k loses are worked out.
    Two features are drawn as points with the components from the mean and each point's projection onto PC1; more
    are drawn by their scores on PC1 and PC2. A feature whose variance is over 100 times another's is pointed out,
    since PC1 then follows its units
  - *Gradient descent lab* (a live piece on the board, from the AI menu or the Shapes panel): a ball on a curve, dragged
    to where it starts, and a learning rate η on a slider (momentum β too, in the last puzzle and in free play). A
    dashed hop shows where the next step, −η · f′(x), would land before it is taken, so moving the slider shows what
    the rate does; Step takes one step and Run plays them until the try is judged. Nine puzzles: reach the bottom of
    (x − 3)² in 10 steps, in one step (η = 1/f″), jumping past it on the way, bouncing for ever (η = 2/f″); a steep
    and then a shallow valley, where the right rate is far smaller or far larger; a ball on a hilltop, where the slope
    is 0 and it cannot move until dragged off; the deeper of two valleys; and momentum to coast over the hump between
    them. A failed try says why (crept too slowly, flew off, still bouncing, settled in the other valley, no slope),
    stars go to a puzzle done at the first try, and six discoveries are kept. Free play takes any f(x)
  - *PCA lab* (a live piece on the board, from the AI menu or the Shapes panel): a cloud of points and a line through
    it, turned by dragging an end or with a slider. Each point's distance from the line is drawn with the square on
    it, the error being the mean of those squares, and the points' shadows on the line are marked; bars beside show
    the kept spread (the shadows') and the lost spread (the error) end to end against the whole spread, which they
    make up exactly when the line goes through the mean. Eight puzzles, each with a Check: the line with the least
    error (PC1), the line with the widest shadows (the same line, by Pythagoras), the line with the most error (PC2,
    at right angles), the best line when it can also be moved (through the mean), the best line for distances
    measured straight up (least squares, flatter than PC1), a point dragged until PC1 stands upright (an outlier's
    pull), the place of a point's shadow along PC1 (its score), and points dragged until PC1 keeps 95 % of the spread
    (one number per point is enough). A wrong check says by how much or why, stars go to a puzzle done at the first
    try, and eight discoveries are kept. Free play takes any points (click to add, drag, tap to take away), with PC1
    or the least-squares line shown on request
  - *Softmax lab* (a live piece on the board, from the AI menu or the Shapes panel): a score bar for each class, dragged
    up or down, and the probabilities softmax makes of them beside, with a strip showing they add up to 1; a
    temperature T on a slider, buttons that shift every score at once, and with a target the cross-entropy loss
    −ln p(target) and its gradient p − y as arrows on the scores. Eight puzzles, each with a Check: one class to at
    least 0.8 (raising one score takes from all the others), equal odds (equal scores), a score raised without changing
    any probability (only differences matter), one class twice as likely as another (a difference of ln 2), the scores
    locked and T turned down to sharpen and up to flatten, a loss below 0.1 by following the arrows, and two of five
    classes sharing the top (a soft arg max). A wrong check says why, stars go to a puzzle done at the first try, and
    eight discoveries are kept. Free play takes two to five classes, any temperature and any target
  - *Embeddings lab* (a live piece on the board, from the AI menu or the Shapes panel): words as arrows from the origin
    of a plane, their tips dragged about (snapping to 0.1), with the numbers each puzzle is about beside them as bars:
    a cosine and the angle, a length, the words nearest a query, how far an analogy lands from its word, dot products.
    Eight puzzles, each with a Check: two words alike (a cosine of 0.95), unrelated (about 0, at right angles) and
    opposite (−0.95), an arrow twice as long that is still as alike (cosine ignores length), a query placed so that its
    two nearest words are banana and cherry (embedding search), queen placed where king − man + woman lands (drawn as
    the arrow from man to woman laid again from king), woman placed so that one direction serves two analogies, and a
    query scoring at least 4 with one key and at most 0 with another by the dot product, as attention does. A wrong
    check says why, stars go to a puzzle done at the first try, and eight discoveries are kept. In free play any word
    can be dragged, and tapping words picks them: one shows its nearest words, two how alike they are, three where
    their analogy lands
  - *Backprop lab* (a live piece on the board, from the AI menu or the Shapes panel): a small computational graph, its
    inputs on the left and the loss L on the right, each node with its value from the forward pass and under it a box
    for its gradient ∂L/∂node, typed in by hand going back from L (−4, 0.25 and 1/4 all count). Eight puzzles, each
    with a Check: the boxes of a × gate (the inputs swap) and of a + gate (the gradient passes unchanged), one neuron's
    squared error (the local slopes multiply along the chain), a value used twice (the paths add), a sigmoid (its slope
    σ(1 − σ)), a ReLU that is off (nothing comes back), two layers (the later weight multiplies what reaches the first)
    and log loss on a sigmoid (σ − 1). The box being typed in shows the arrows out of its node with their local slopes;
    a wrong check points at the first box from L that is off and says why (the wrong sign, one path of two, the local
    slope without the gradient above). Stars go to a puzzle done at the first try, and eight discoveries are kept. Free
    play takes any of the seven graphs, inputs changed by halves with every gradient shown, and a nudge of 0.01 to the
    chosen input that changes L by about its gradient times 0.01
  - *Tensors lab* (a live piece on the board, from the AI menu or the Shapes panel): a tensor's entries drawn as slices,
    rows and columns, and under them the one line of memory they are kept in, row-major. Eight puzzles, each with a
    Check: tap T[1, 2] (indices count from 0), T[2, 1]'s place in memory (the rows one after another), T[1, 0, 2] in a
    2 × 3 × 4 (the first index picks the slice), T[1, 2, 3]'s place (strides 12, 4, 1), the entry at place 17 (whole
    slices, then rows, then what is left), the strides of a 4 × 3 × 2 typed in (each the product of the lengths after
    it), where T[1, 0, 2] lands in T.reshape(4, 6) (the same memory, new strides) and where Tᵀ[3, 1] sits (the strides
    swapped, so Tᵀ is not contiguous). A wrong check says why (counting from 1, the indices the wrong way round, a view
    read as if laid out on its own, column-major order, one place off). Stars go to a puzzle done at the first try, and
    eight discoveries are kept. Free play takes any of ten shapes and views (a transpose, reshapes, a permute): a tap on
    an entry or a place lights the other with the sum that links them, and Next entry walks the view in its own order
  - *Overfitting lab* (a live piece on the board, from the AI menu or the Shapes panel): noisy points from a hidden
    curve and a polynomial fitted to them by least squares, with a ridge penalty λ on its coefficients. The training
    points (black) are what the fit sees, each with its distance from the curve; the test points (orange) come from the
    same curve and are what it is judged on. A chart beside plots the errors on a log scale with a dot for each setting
    tried, and bars show the coefficients. Eight puzzles, each with a Check: a degree that goes through all ten
    training points (training error 0, a wild curve), the degree with the least test error (it falls and then climbs:
    overfitting), the simplest degree nearly as good on a straight line's data, the degree with the least bias² +
    variance (curves fitted to 20 fresh samples drawn faintly), enough points to tame degree 9 (more data), a penalty
    that tames it instead (ridge), the degree 5-fold cross-validation picks with the test points hidden (the same one
    they would), and a penalty that keeps every coefficient at most 3 while the training error stays low (small
    weights, smooth curve). A wrong check says why (too stiff or too wiggly, bias or variance, a simpler model as
    good, the penalty too strong), stars go to a puzzle done at the first try, and eight discoveries are kept. Free
    play takes any points (click to add, drag, tap to take away), three hidden curves, the degree, λ, the number of
    points and the noise, with the test points, fresh samples and the hidden curve on request
  - *Batch training lab* (a live piece on the board, from the AI menu or the Shapes panel): a line y = wx + b fitted to
    24 points by gradient descent on the mean squared error, a batch of the points at a time. Dials set the batch size
    (1, 2, 4, 8 or all 24), the learning rate η, its schedule over the epochs (constant, halved every 5, η/(1 + epoch))
    and the step (plain, momentum, Adam); Step, Epoch and Run play it. The path of (w, b) is drawn on the loss's
    contours, the line on the points beside the best one, and the loss above the best after every step on a log chart
    with the goal. Six puzzles, each with one dial: the rate for full-batch descent (0.2; 0.5 blows up), the rate for
    one point a step (noisy but 72 cheap steps beat 3), a schedule that lets single-point steps settle, the batch size
    between too few steps and too noisy ones, momentum and then Adam in the long, narrow valley of points spread from 0
    to 10. A miss says why (too slow, still jittering, blew up), stars go to a puzzle done at the first try, and six
    discoveries are kept. Free play turns every dial on either dataset, with new samples
  - *Threshold lab* (a live piece on the board, from the AI menu or the Shapes panel): examples with a model's score on
    a strip, positives above and negatives below, and a threshold dragged across it; at or above it is called
    positive. The confusion matrix, accuracy, precision, recall and F1 as bars, the ROC curve with its area (the AUC,
    the chance a positive outscores a negative) and the precision–recall curve, each with the threshold's point. Six
    puzzles with a Check: recall at least 0.9 (lower the threshold), precision at least 0.9 (raise it), the best F1, rare
    positives where calling nothing positive is 90 % accurate yet catches nothing, the most recall with a false
    positive rate at most 0.1, and high precision on rare positives read off the precision–recall curve. Free play
    takes either dataset, new samples and how far apart the classes' scores are
  - *Nearest neighbours lab* (a live piece on the board, from the AI menu or the Shapes panel): points of two classes
    on a plane and a new point dragged among them; its k nearest vote, with lines to them inside the neighbourhood
    (a circle, or a diamond for distance along the axes). The regions each point would be called can be shaded, test
    points kept out of the vote are framed red when called wrong, and a side panel shows distances among 100 random
    points in 1 to 1000 dimensions. Six puzzles with a Check: drag the point into the other class, a k that outvotes a
    mislabelled neighbour, the k that does best on the test points (k = 1 overfits), scaling features in different
    units, choosing the distance, and the dimensions where the nearest point is almost as far as the farthest. Free
    play takes two blobs, a disc in a ring or different units, and every control
  - *Decision-tree lab* (a live piece on the board, from the AI menu or the Shapes panel): points of two classes cut
    into boxes by straight cuts, each across one feature (x < t or y < t) inside one box; every box calls its points by
    their majority. Tap a box, pick the feature, slide the cut and see how much the Gini impurity (or entropy) falls
    before splitting; the tree is drawn small beside the plane. Six puzzles with a Check: one cut that makes both sides
    pure, the cut that lowers Gini most on overlapping classes, a corner in 3 boxes, crossed classes in 4 boxes (where
    the first cut barely helps), the depth of a greedily grown tree that does best on test points (deep trees
    overfit), and a forest of trees on resampled points voting better than one tree. Free play adds entropy, the best
    cut, every dataset and the forest
  - *k-means lab* (a live piece on the board, from the AI menu or the Shapes panel): points without labels and k
    centres. Assign every point to its nearest centre, move every centre to its points' mean, step by step or run to
    the end, with the error (the sum of squared distances to the centres) after every step and the lowest error for
    each k from 1 to 8 beside it. Five puzzles with a Check: step until nothing changes, drag the centres to within
    10 % of the lowest error, climb out of a bad start stuck in a local minimum (k-means++ or random starts), find the
    elbow at four blobs, and the smallest k that gives a disc inside a ring a cluster of its own. Free play adds no-group
    points, new samples and every control
  - *Network lab* (a live piece on the board, from the AI menu or the Shapes panel): a neural network trained on points
    of two classes. With no hidden units it is the perceptron, updated point by point: each update adds a point it
    calls wrong to its weights, turning its line; with a hidden layer (1 to 32 units; sigmoid, tanh or ReLU) it is
    trained by gradient descent on the log loss, 100 steps a press, the plane shaded by its chance of orange and the
    training and test loss drawn. Four puzzles with a Check: the perceptron until no point is wrong, XOR (which needs
    a hidden layer), a circle (enough hidden units), and noisy points where a big network overfits unless stopped
    early. Free play takes every dataset and setting
  - *Convolution lab* (a live piece on the board, from the AI menu or the Shapes panel): a kernel of weights slid over
    a signal or a small picture of pixels, the sums it makes drawn as the feature map; tap an output cell to see its
    window over the input and its sum written out, paint pixels, pick the kernel (identity, blur, vertical and
    horizontal edges, diagonal, sharpen), the stride and the padding, and 2 × 2 max pooling. Five puzzles with a
    Check: where a 1-D signal steps up, the kernel that finds a bar's sides, stride and padding for a 4 × 4 output,
    paint what a diagonal kernel looks for, and paint it twice (the same 9 weights find it anywhere)
  - *Attention lab* (a live piece on the board, from the AI menu or the Shapes panel): words as key arrows on a plane
    and a query dragged among them; each word's score is q · k divided by √d, softmax makes the weights, and the
    output is their weighted mix. Five puzzles with a Check: point the query so cat gets 60 % of the attention, divide
    by √d so d = 64 does not put all the weight on one word, read the self-attention matrix (what it attends to),
    add positions so "dog bites man" and "man bites dog" differ, and steer the last word's query so the next word is
    mat. Free play takes every view, d and the scaling
  - *Recurrent network lab* (a live piece on the board, from the AI menu or the Shapes panel): one unit whose state is
    carried from step to step, h_t = tanh(w·h_{t−1} + u·x_t), drawn unrolled with its state over the steps and the
    gradient back to each step on a log scale. Five puzzles with a Check: a w that keeps a pulse 12 steps, an input
    weight that overwrites the memory, keep the gradient between 0.1 and 10 (it vanishes for w below 1 or a
    saturated tanh), the same for a linear cell (it explodes for w above 1), and a gated cell whose forget gate keeps
    both the pulse and the gradient over 30 steps
  - *Reinforcement learning lab* (a live piece on the board, from the AI menu or the Shapes panel): a weather Markov
    chain stepped day by day, its shares and their history settling to the long run from any start; then a grid world
    with rewards that end the walk, solved by sweeps of value iteration (values, best moves and the walk from the
    start drawn) and learned by Q-learning episodes with exploration ε. Four puzzles with a Check: step until the
    shares settle, sweep until the policy reaches +10, a discount γ that prefers the far +10 to the near +1, and
    episodes that find +10 only when the learner explores
- **E[X] Random variables** — probability as a model, every step written out and kept exact as fractions where the
  numbers allow
  - *Discrete*: values and their probabilities (checked to add up to 1); E[X] term by term, E[X²], Var(X) = E[X²] −
    E[X]² and σ; the bars with the mean as their balance point and a band of ±σ, and the cdf as steps
  - *Continuous*: a density f(x) on an interval (∞ allowed), checked to have area 1; E[X], E[X²], Var(X) and σ by
    integrals, and the median where F reaches ½; the density shaded beside its cdf, and a note when a long tail pulls
    the mean away from the median
  - *aX + b*: every value moved, E[Y] from Y's own table and again by aE[X] + b, Var(Y) = a²Var(X) and σ scaled by
    |a|; X's and Y's bars on one scale
  - *Joint table*: P(X = x, Y = y) with its margins, the conditional row given X = x₀, independence checked cell by
    cell (the first cell that fails is shown), E[XY], covariance, correlation, E[X + Y] and Var(X + Y) with 2 Cov;
    the table tinted by probability beside Y given x₀ against Y on its own
  - *Covariance matrix*: points' means, spreads and Σ, the correlation, Σ's eigenvalues and PC1's share; the points
    with the 1σ and 2σ ellipses, whose long axis is the PCA lab's PC1
- **L(θ) Likelihood** — maximum likelihood, the step from probability to learning: the parameters that make the data
  most likely, each found by taking the log (a product becomes a sum) and setting the slope to 0
  - *A coin's p*: flips as 1s and 0s; L(p) = pᵏ(1 − p)ⁿ⁻ᵏ, ℓ(p), ℓ′(p) = 0 and p̂ = k/n, drawn as L(p) (in units of
    a power of ten when it is tiny, as it soon is) beside ℓ(p), both peaking at p̂; an all-1s run peaks at the end
  - *Normal μ, σ*: a sample; ℓ(μ, σ), the two slopes, μ̂ the mean and σ̂² dividing by n, set beside s² dividing by
    n − 1; ℓ(μ) as a parabola and the fitted bell over the sample
  - *Poisson λ*: counts; ℓ(λ) and λ̂ the mean count, with how often each count came up against what Poisson(λ̂) expects
  - *Least squares*: points; a line plus normal noise, whose log-likelihood depends on a and b only through the sum of
    squared errors, so the most likely line is the least-squares one and σ̂² the mean squared error; the line with its
    residuals beside the mean squared error as the slope changes
  - *Log loss*: 0/1 labels and a model's chances; L as a product of each label's chance, −ℓ, and the log loss −ℓ / n;
    each label's cost −ln P(y | q) beside the curves −ln q and −ln(1 − q), where a confident mistake costs most
- **H(p) Information** — surprise, entropy, cross-entropy and KL divergence, in bits
- **ŷ Regression** — several features by the normal equations (and gradient descent to the same weights), polynomial and one-hot features, logistic regression, and reading the weights
- **P(c|w) Naive Bayes** — Bayes' rule as a classifier counted by hand on short messages, add-α smoothing, what counting the same evidence again does, and Gaussian naive Bayes
  - *Entropy*: chances (and names) of outcomes; each surprise −log₂ p, H(p) as their average and log₂ n as its most;
    the chances beside the surprises with H marked
  - *A coin*: H(p) = −p log₂ p − (1 − p) log₂(1 − p) at the chosen p, on the curve from 0 to 1 with its peak of 1 bit
  - *Cross-entropy*: p and the q a code was built for; code lengths −log₂ q, H(p, q), H(p) and the bits wasted,
    D_KL = H(p, q) − H(p); p beside q, and each outcome's best code length beside the one used
  - *KL divergence*: both ways round, term by term (a term can be negative, the sum never is), to show it is not a
    distance
  - *Log loss*: a model's chances and the true class; the one-hot target leaves −ln q of the true class, the softmax
    lab's loss, in nats and in bits
- **📊 Statistics** — probability and statistics, with every number worked out
  - *Data*: dot plot or histogram plus a box plot on the same scale; mean (x̄ = Σx / n), median, mode,
    range, quartiles, IQR, σ and s, and outliers by the 1.5 · IQR rule
  - *Scatter*: least-squares line ŷ = a + bx through (x̄, ȳ), residuals, r and r², and the correlation in words
  - *Chance*: simulate a coin, a die or two dice up to 10 000 times — observed vs theoretical frequencies,
    and the relative frequency settling at p on a log scale (law of large numbers); seeded, so it re-renders the same
  - *Tree diagram*: two-stage trees with exact fractions (or decimals), products at the ends, total
    probability P(B) and Bayes P(A | B) — e.g. the medical test where a positive result means only 16 %
  - *Distributions*: binomial B(n, p), Poisson Po(λ) and normal N(μ, σ²) with a shaded P(a ≤ X ≤ b),
    E(X), σ and z-scores
  - *Sample means*: the central limit theorem — means of n dice, coins or a skewed population pile up
    into N(μ, σ²/n) as n grows
- **H₀ Inference** — confidence intervals and hypothesis tests, worked step by step with the distribution drawn
  - *Confidence interval*: for a mean (t when σ is unknown, z when it is known; from x̄, s, n or from the data)
    or a proportion — standard error, critical value, margin of error and the interval, with the middle C % shaded
  - *What 95 % means*: 40 intervals from simulated samples, the ones that miss μ in red, and the share over 2000 more
  - *Hypothesis test*: one-sample z, t or proportion test against ≠, < or > — H₀ and H₁, the statistic, the
    p-value shaded on the null distribution next to the rejection region, and the decision both ways (|t| > t*, p < α)
  - *Two samples*: Welch's t for two means, the paired t on the differences, two proportions with the pooled
    estimate — plus the interval for the difference and whether it contains 0
  - *χ² tests*: goodness of fit (equal or given proportions, e.g. Mendel's 9 : 3 : 3 : 1) and independence in a
    two-way table, with the expected counts, each (O − E)²/E and a warning when an expected count is below 5
  - *Errors and power*: the curves under H₀ and H₁ with α, β and the power shaded, and the n needed for 80 % power
  - The normal, t and χ² probabilities are computed (incomplete gamma and beta functions), not read from tables
- **🎯 Practice** — questions made fresh for 106 skills in five areas (number, algebra, geometry & trigonometry,
  calculus, probability & statistics), at three levels
  - Type the answer and press Enter: numbers (an amount of money with or without its $, ₾ or ₽), clock times (3:45,
    15:45), lengths of time (1 h 25 min, 85 min, 1:25) and measures (235 cm, 2 m 35 cm, 1 kg 200 g), fractions, mixed numbers, surds, sets of roots in any order, ratios (2 : 3, sent back when not in simplest form), points, intervals, matrices row by row (1, 2; 3, 4 or
    [[1, 2], [3, 4]]), eigenvectors (any non-zero multiple), and expressions in x that are checked for equivalence (any form of a derivative, any + C)
  - The form counts when the question asks for one: "lowest terms", "simplify the surd", "not fully factorised",
    "multiply out the brackets", "standard form" and "check your rounding" are said, not marked wrong
  - A wrong answer that a known mistake gives is named, with a way to see it: tops and bottoms of fractions added,
    (a + b)² as a² + b², a negative power taken as a negative number, × and ÷ worked from left to right after + and −,
    digits cut off instead of rounded, an inequality's sign not turned round, the right size with the wrong sign, more
    digits after the point taken for a bigger decimal, more pieces taken for a bigger fraction, a perimeter made for an area, the unshaded part counted, the top number of pieces shaded, the shapes on a balance's other pan left out, ten times
    the input taken for ten times the output, x · x taken for 2x, 360° taken for a straight line, a rectangle's
    diagonals taken for mirror lines, a point's numbers the wrong way round, a chart's lines counted instead of its
    scale read, a flat line taken for moving, along over up for a gradient, the route with the fewest roads taken for the shortest,
    the cheapest roads taken though they make a loop, an even number taken for a multiple of 4, 5 cents written as .5,
    the smaller digit taken from the larger in every column, the last digits of decimals lined up instead of the
    points, a ratio's terms added to instead of multiplied, m : n taken for the fraction m/n, a rate worked the wrong way
    round, one of two parts given for the number they make, a number used twice, a total of the wrong parity, only
    the neighbours out of order counted, the hour a clock's short hand is nearing read too soon, an hour counted as 100
    minutes, the afternoon's hours left without the 12, minutes taken for hours, the mean of two speeds taken for the
    average speed, the small marks of a scale counted as 1 each, the zero that holds a place lost (3 ℓ 40 ml as
    340 ml), the pictures of a picture graph counted as ones, the highest temperature given for the biggest rise, a
    pie chart's angle taken for a number of children and a number for an angle, a stem-and-leaf plot's leaf read
    without its stem, the largest mark given for the range, 90° + t taken for the obtuse angle with the sine of t,
    the minus sign of an obtuse angle's cosine dropped, the sine rule upside down, the angles shared out in the ratio
    of the sides, x² given for x, the area without its sine or its half, the acute angle of the ambiguous case, 360°
    taken from a bearing for the way back, the turn between two bearings taken for the angle inside, an angle of
    elevation measured from the vertical, the whole circle taken for a sector, an arc worked out as an area (or the
    other way), a sector's perimeter without its radii, degrees and radians converted the wrong way, radians taken for
    degrees, ½r²θ without its half, θ = r ÷ s, a segment's triangle not taken away, sin θ worked out in degree mode,
    an inverse proportion worked as direct (or the other way), y ∝ x² worked as y ∝ x, terms cancelled in an
    algebraic fraction instead of factors, the tops and the bottoms added, a formula's steps undone in the wrong order,
    a squared or rooted subject left with its power on, place values started at the base, the remainders read
    downwards, carrying at ten in another base, the exponents multiplied without their +1, a units digit one step off
    in its cycle, a repeating decimal put over 100 instead of 99, a remainder not reduced, and multiplying by a instead
    of its inverse in a congruence, two sides adding up to exactly the third taken for a triangle, the short end of a
    side's range left out, the isosceles triangle that can't close, the angle beside the longest side taken for the
    largest, chord parts added, a secant's inside part used for the whole (or the whole given for the part), and PT²
    given for PT, and more (152 in all, in
    [src/math/mistakes.ts](../src/math/mistakes.ts));
    it still counts as a miss
  - Comparing numbers with <, = and >: towers of blocks to count first, then place value, decimals, negative numbers
    and fractions; the sign is typed or picked from three buttons, and the worked solution lays two pencils across the
    towers to draw it
  - Closer to?: which benchmark a number is nearest, typed or picked from buttons — a whole number between two tens
    or against 0, 50 and 100, then a fraction or a decimal against 0, ½ and 1, then a sum, product or quotient to
    estimate against three round numbers; never a tie or a near one. The lower ten for a number whose next digit is 5
    or more is named as a cut rather than a rounding, and the steps give the distance to each benchmark
  - Divisible by?: which of a few divisors divide a number, listed in any order, typed or tapped from buttons — 2, 5
    and 10, then 3 and 9 as well, then 4, 6 and 8 too; every number divides by at least one. A divisor not offered is
    sent back; an even number taken for a multiple of 4, a multiple of 3 for one of 9, an odd multiple of 3 for one of
    6, and a multiple of 10 given without 2 and 5 are named; the worked solution is the Divisibility tab's table of
    tests for those divisors. Factors and multiples are picked beside them (#701): the factor pair that makes a
    number, a factor of it and a multiple of a number; then which way round "factor of" and "multiple of" go, the
    prime among odd numbers and the factor pairs of a number to 100; then the composite number with 1 and 2 offered,
    whether a number is prime or composite, and multiples of 12 to 18. A pair that adds up to the number, a multiple
    for a factor and a factor for a multiple, the relation turned round, an odd number taken for prime, and 1 or 2
    taken for composite are named
  - Kakooma: which of a few numbers is the sum of two others, typed or picked from buttons — four numbers to 10,
    five to 20, then five from the times tables and a product of two others. Exactly one number is made from two
    others, in one way; above easy most sets lay a trap and the answer is seldom the largest. One of the two parts
    given for the number they make, a number twice another (or its square) that would need the other twice, and on
    hard a sum given for a product are named
  - Money, decimals, ratio and rate, from the primary syllabus (Singapore's 2021 Primary Mathematics, P2 to P6),
    answered with a number or a ratio and worked in lines:
    - *Money*: dollars and cents in decimal notation and in cents only, then adding amounts, change from a note and
      what is left after spending (the smaller digit taken from the larger in each column named), then a few things
      bought and the change (paying for one of each named). Amounts are in dollars in English, lari and tetri in
      Georgian, roubles and kopecks in Russian
    - *Adding fractions and a fraction of a number* (grades 4 and 5; #638), the staged way in before *fractions*:
      the same bottoms added and taken away on bars, and a division written as a fraction (3 ÷ 4 = 3/4, shared on
      bars); then different bottoms, mixed numbers, and a fraction of a whole number on rows of counters (2/3 of 12);
      then a unit fraction divided by a whole number (1/3 ÷ 4, shared) and a whole number by a unit fraction (6 ÷ 1/2,
      how many fit), bare and as stories: a piece of cake shared among friends, servings of rice, pizzas shared. The
      answer is in lowest terms. Tops and bottoms added or taken away, the division read the wrong way round (4/3 for
      3 ÷ 4), the wholes left out, one part of the number given for all of them, and dividing done as multiplying are
      named. At P4 a fraction is broken into parts as well (#702): 5/8 = 2/8 + ☐/8 on a bar, and which sum makes a
      fraction; the parts added, and the bottom split along with the top, are named. Stories that add or take away
      fractions with the same bottom come at P4 and with mixed numbers at P5 (#703). At P5 a fraction is multiplied by
      a whole number: 3 × 2/5 over three bars of 2/5 or as three jumps of 2/5 on a number line, a unit fraction, a
      mixed number (3 × 2 1/4), which expression is the same (2/5 + 2/5 + 2/5), stories (laps of a track, sugar for
      cakes), and whether 2/3 × 18 is more or less than 18 without working it out. The hard level turns a division
      into a multiplication (1/2 ÷ 5 = 1/2 × ☐), asks what 4 ÷ 1/2 means, gives the area of a rectangle with fraction
      sides on a square metre cut into its parts, and a fraction of a fraction in a story. The bottom multiplied too,
      only the wholes multiplied, the two numbers added, "multiplying makes bigger", the divisor kept, the division
      read as "of", the sides added and the second fraction left out are named
    - *Decimals*: adding and subtracting with one or two places (the last digits lined up instead of the points
      named), then × and ÷ by 10, 100 or 1000 and by a one-digit number, then measurements from one unit to the other
      (km and m, m and cm, kg and g, ℓ and ml) and a whole number divided by a whole number as a decimal, exact or to 2
      places, with the long division as the worked solution (the digits moved the wrong way named). At P4 also
      (#704) adding and taking away on a hundredths grid (the second amount orange, or crossed out), the best estimate
      of a sum or difference with each number rounded to a whole, and stories: juice in a jug and a bottle, rope cut
      off, who jumped farther (2.4 m or 2.35 m), a pencil to the nearest tenth and apples to the nearest kilogram; the
      hard level adds thousandths, bare and as times on a stopwatch (two laps, how much faster). The decimals cut off
      instead of rounded and more digits taken for bigger are named
    - *Multiplying and dividing decimals* (grades 5 and 6; #637): tenths times tenths worked on the hundred grid and
      a decimal times a whole number; then a decimal times a decimal with the point placed by counting places or by
      an estimate (57 × 49 = 2793, so 5.7 × 4.9 = 27.93), and tenths past one on the grid; then dividing by a decimal
      by making both numbers whole (4.5 ÷ 0.25 = 450 ÷ 25), powers of ten (10⁴, 1.62 × 10², 0.72 ÷ 10³), a ribbon cut
      into pieces or a jug poured into glasses, and whether a product or quotient is more or less than the first
      number without working it out. The places of only one factor, the point left out, the point not checked by an
      estimate, only the divisor made whole, 10³ read as 10 × 3, zeros tacked on after the point, and "times makes
      bigger, dividing makes smaller" are named
    - *Ratio*: simplest form and the missing term of two equal ratios, then sharing a total and one part known, then
      three-term ratios and a part as a fraction of the whole; the Percentages & ratios tool's bar models are the
      worked solutions (a term added to instead of multiplied, and m : n taken for m/n, named). Also (#708) a ratio
      table with a gap, a tape diagram (one part taken for B named), and which necklace keeps the ratio (the same
      number added to both named); then a recipe or a paint mix scaled up; then, new at the hard level, a ratio of
      two amounts in different units (30 cm to 2 m; the units left mixed named) and a ratio on the coordinate plane
      (A and B the wrong way round named)
    - *Rate*: rice by the kilogram and a tap by the minute — the rate, the total or the number of units from the
      other two, then two steps through the rate for one (dividing the wrong way round, and adding the difference in
      units instead of scaling, named). Speed (P6) from medium on: distance, speed or time from the other two on the
      double number line, a car's distance in so many minutes (the minutes taken for hours named), a runner in metres
      a second; then, with a picture of the road, the average speed over two legs (the mean of the two speeds named),
      two vehicles meeting head on and one catching another up (the difference and the sum of the speeds swapped,
      named). The answer may carry its unit: 48 km, 60 km/h, 3 h. Also at the hard level (#708): a rate in other units
      (litres a minute into an hour, km/h into m/s; converting the wrong way named), the unit a formula gives (km/h,
      GEL/kg, l/min; the units the other way round named), and a rate with fractions, 3/4 km in 1/2 of an hour
      (multiplying by the time named)
    - *Scale drawings and maps* (grades 7 and 8; #645): a real distance from a map at 1 cm : 5 m or 1 cm : 3 km, and
      back; then a map at 1 : 50 000 with the change to kilometres, and the scale 1 : n found from a drawing; then a
      room's real floor area from a plan, the plan's area from the real one, and a drawing redrawn at another scale.
      Dividing where the scale multiplies, the wrong change of unit, metres and centimetres mixed, an area scaled by
      k instead of k² and the redrawing turned upside down are named. The piece *The plan and the floor* (Insert →
      Geometry → plane geometry, grades 6–8) puts a room on a squared plan beside the real floor: drag the room's
      corner and the scale, and the plan's shaded square centimetre is a k × k block of square metres on the floor.
      Also (#714), scale copies: which shape on squared paper is a scale copy of another, and the scale factor read off
      two shapes (grade 7); a side of a scale copy, and a side of the original from the copy and its scale factor
      (grade 7). The same amount added to each side, a shape stretched one way only, the factor upside down or taken
      as a difference, and the copy multiplied again for the original are named
    - *Bar-model word problems* (Singapore Math Challenge Word Problems; Visible Thinking 2A, 3A), one form per
      structure the bar model solves: easy is one amount less than another, posts along a straight fence, how much more
      one has when the total is known; medium a total and a difference, "k times as many" with a total, trees round a
      closed pond; hard before and after a gift that makes two amounts equal, leftover and shortage, three amounts
      compared. The steps before the answer are questions of their own, each with the bar model as it is built (units
      first, then the amounts found); posts and trees are drawn as a fence or a pond. Named slips: adding when one has
      "more", gaps counted for posts and a post too many round a loop, stopping at one person's amount, halving the
      total, too few units, a gift counted once, the shortage taken from the leftover
  - Measuring, from the primary syllabus (P2 and P3), answered with a measure in one unit or two:
    - *Easy*: a pencil along a ruler, a kitchen scale's dial and a measuring jug, whose small marks are worth 10, 20,
      25, 40 or 50 (counting each small mark as 1 named). Also (#705) three ribbons on squared paper that start in
      different places: the longest, the shortest, or all three in order (the one reaching farthest named); taller
      than through a third person; cm or m for a pencil or a bus (the same number in the other unit named); the same
      table counted in hands and in feet (more of the longer unit named); and a ribbon's length estimated from one
      beside it
    - *Medium*: a pencil that doesn't start at 0 (the end mark read named), 2 m 35 cm in centimetres and 1450 g in
      kilograms and grams (3 ℓ 40 ml as 340 ml named), and which is more, a measure in two units or one in the smaller.
      Also (#705) about how heavy an apple is, how much a bath holds, how long an ant or a marathon is, from mm to km
      (the same number in a unit far off named), and 6 cm in mm, 3 m in cm, 5 kg in g (another pair's factor named)
    - *Hard*: adding lengths, masses and volumes in two units with a new unit made (5 m 125 cm named), and taking away
      with one changed into the smaller unit (the smaller number taken from the larger named). Also (#705) stories
      with × and ÷: apples weighed, glasses of milk (the two numbers added named), a jug poured into glasses, a
      ribbon cut into pieces and rice put into bags, each worked by first writing both amounts in the smaller unit
  - Time, from the primary syllabus (P2 to P4), answered with a clock time or a length of time:
    - *Easy*: what a clock with hands shows, to the hour, the half hour or five minutes (the hour the short hand is
      nearing, and the hands read the wrong way round, named; 15:40 is sent back, a clock with hands goes up to 12)
    - *Medium*: when a film ends, when a bus ride started, how long a lesson is, always across an o'clock on the
      12-hour clock (the hour left as it was, 2:75 for an hour of 100 minutes, and 3:15 − 2:50 worked as 315 − 250,
      named); the worked solution is a time line hopping to the next o'clock, on by whole hours, then the minutes left.
      Also (#705) a clock read to the minute, a time read off a line marked every 5, 10 or 15 minutes (each mark taken
      for one minute named), and homework stories drawn on a line with the start marked
    - *Hard*: the 24-hour clock: a time said with its part of the day, back to a clock with hands, and train journeys
      across noon (12 not added to the afternoon's hours, and 10 taken from them instead of 12, named). Also (#705)
      hours, minutes, seconds and days written in the smaller unit, bare (4 h 55 min = 295 min) and as a film, a song
      or a school trip (an hour of 100 minutes named), and about how long it takes to blink, brush your teeth or sleep
      at night (the same number in another unit named)
  - Number bases (AoPS Introduction to Number Theory ch. 8–9): a base-b numeral in base 10 (place values started at b
    named), a number written in base b by dividing again and again (the remainders read downwards named), and adding,
    subtracting or multiplying in base b (carrying at ten named). The answer is typed as its digits, with or without
    its base (1011, 1011_2, 1011₂); the worked solution is the number theory tool's conversion or column working
  - Divisors, remainders and congruences (AoPS Introduction to Number Theory ch. 5, 10–14): how many divisors from
    the prime factorisation, and the units digit of a large power from its cycle; a repeating decimal as a fraction in
    lowest terms (0.(27), 0.(142), 0.1(6)), and the remainder of a big product from the remainders of its numbers;
    the remainder of a power from its cycle, a·x ≡ b (mod p), and the smallest number with two given remainders
  - Make the target: number cards and a target, answered with a sum of the cards, typed or tapped from buttons — three
    cards with + and −, then four with + − ×, then all four with + − × ÷ (like the 24 game). The sum is worked out
    exactly in fractions with × and ÷ first, and the preview shows what it makes as it is typed; a number not on the
    cards, a card twice, a sign the level doesn't allow or a card left out is sent back, and a sum that hits the
    target only when worked from left to right is named as that slip
  - Quick look: dots shown for a moment when Look is pressed, then hidden, and the number typed — a die or scattered
    dots up to 6, then ten frames, two dice or two groups up to 12, then two ten frames or three groups up to 20 (one
    more look after a wrong answer); the worked solution colours the groups and adds them (10 − 2 = 8, 4 + 3 + 5 = 12)
  - The first skills, each from the facts a class drills to automaticity:
    - Place value: what a digit is worth (the 9 in 197 is 90), a number put together from its parts (600 + 8) and a
      number as so many tens (340 = ☐ × 10); then four and five digits with × and ÷ by 10, 100 and 1000; then six
      digits and decimals. The digit given for its value and an empty place left out (68 for 608) are named. Each
      level also reads numbers in words (#698), in English, Georgian and Russian: three digits, then four and five
      with an empty place (seventy thousand four hundred and sixty-nine), then decimals to thousandths; makes the
      largest or smallest number from some digits (a 0 never first); writes a number from too many of one place (3
      thousands, 14 hundreds, 5 ones; then 2 ones, 13 tenths, 4 hundredths); multiplies and divides a decimal by a
      power of ten; and picks the larger of a number in figures and one in words. The parts written after each other
      (70 000 469), the opposite of the largest or smallest, a 0 put first, the counts set side by side and forms
      compared by their look are named. The hardest level also compares place values (#704): the 3 in 0.32 is how
      many times the 3 in 0.032; the ratio turned round is named
    - Addition and subtraction: the facts within 20 and the bonds to 10 and 20, worked with counters and a number
      bond; then two-digit sums and differences in the head and the bonds to 100; then three digits and a number
      missing from a subtraction. A carry left out, the smaller digit taken from the larger, 37 + 73 for a bond to
      100 and the sign in the question used instead of its inverse are named. Each level also tells stories (#697):
      put together, take away and fewer within 20, drawn as a number bond; more, how many more, the start missing, a
      bus that loses some passengers and gains others, and four classes' cans added within 100; a longer flight and
      two journeys compared in hundreds. The first level asks what the equal sign means (7 + 5 = ☐ + 4), the
      subtraction that goes with an addition and which sum makes a number; the second adds three or four numbers and
      picks the right rounding shortcut (48 + 29 = 48 + 30 − 1); the third picks it for hundreds and picks the
      equation a two-step story makes (612 − 245 + 180 = ☐). The other operation (with what the story does), the sum
      of the left side put in the box, all three added, the number added back, a shortcut adjusted the wrong way and
      both steps taken away are named
    - Written addition and subtraction (grades 3 and 4; #636): three-digit sums and differences set out in columns
      under the question, a ten carried or taken; then four and five digits and taking away across zeros (40 004 −
      14 827); then six digits to a million, a digit missing from a written sum (4☐58 + 1645 = 6403) and a number
      missing from one (☐ + 166 865 = 281 438). The worked solution is the sum in columns with every trade. A carry
      left out or written in its column (51412 for 367 + 285), the smaller digit taken from the larger, a ten taken
      and never paid for, a crossed zero left at 10, and the trade forgotten when a digit is missing are named. An
      answer typed in threes (248 915) is read as one number, in every skill
    - Long division by two digits (grades 5 and 6; #636): how many whole times 63 goes into 477, and three digits
      divided exactly; then four and five digits, a zero in the quotient (19 047 ÷ 21 = 907), the whole quotient and
      the remainder; then the remainder carried on as a decimal (1173 ÷ 12 = 97.75) or written as a fraction in
      lowest terms (70 1/4), and stories in which the remainder decides: one more coach, only the full boxes, the
      eggs left over. The worked solution is the long division under its bracket. The estimate from the rounded
      divisor taken unchecked (too big or too small), a zero left out of the quotient, the remainder written after
      the point (97.9), the people left behind and the box that is not full are named
    - Times tables: the tables of 2, 3, 4, 5 and 10, then 6 to 9 and a missing factor, then 11, 12 and multiples of
      ten (40 × 60); each fact is worked as its array of dots. The two numbers added and a zero lost are named.
      What multiplying means comes first (#699): equal groups of dots counted or written as a multiplication, an
      addition of equal numbers (the rows of an array) written as one, jumps on a number line, and bags of apples;
      then the factors swapped (and the other fact an array shows), a factor split over an array cut in two (7 × 8 =
      7 × 5 + 7 × ☐), three factors grouped either way and 18 × 5 = 9 × 10, with stories of eggs, rows in a garden
      and boxes of pencils; then one thing so many times as tall as another. The number added or the product put in
      the box, the marks counted instead of the jumps, a part's product put for its factor and the 2 taken from 18
      left out are named
    - Multiplication: two digits by one, then by two, then three digits by two, on the area model. The places split
      first (36 × 4 = 30 × 4 + ☐), then the four partial products of two two-digit numbers and those of a three- or
      four-digit number by one digit, one missing, on a drawn area model with that cell asked, and the best estimate
      of a product (each number rounded to its first digit); then stories of rows of seats and train carriages, the
      equation of a story in two steps and the smaller amount of a comparison (a tower 5 times as tall as a tree)
      (#700). The tens multiplied as ones, a partial product's zeros left off, only tens by tens and ones by ones, the
      numbers cut down for an estimate, a zero too many or too few and what is given away taken from each pack are
      named
    - Division: the same tables turned round, then a missing number (☐ ÷ 6 = 7), then remainders, quotients past the
      tables as long division (84 ÷ 6) and multiples of ten (2400 ÷ 60). The quotient given for the remainder is named.
      Strawberries shared onto plates (drawn) and teams made, the multiplication that answers a division (4 × ☐ =
      20, so 20 ÷ 4 = ☐) and the facts of one family come first; then which equation a sharing story makes and packs
      of pens; then rolls baked on trays and packed in bags, two steps, three and four digits divided by one with a
      remainder, a length found in parts on an area model (290 ÷ 5 = 50 + ☐) and a quotient estimated from a nearby
      number the divisor goes into (#700). The divisor taken away once, the numbers multiplied, the smaller divided by
      the larger, the first step given as the answer, a part's area put for its length and an estimate a zero out are
      named
    - Squares, cubes and roots (in "Factors and primes"): the squares to 10² and their roots, a square drawn as its
      array; then to 20² and the first cubes; then cube roots, multiples of ten, tenths (0.3² = 0.09) and fractions.
      Doubling for squaring, halving for a root and a tenth squared left in tenths are named
    - Fractions, decimals, percentages, each written as another and typed: halves, quarters, fifths, tenths and
      hundredths as decimals and back; then percentages as decimals and fractions and back; then eighths, mixed
      numbers and percentages over 100 or under 1. A decimal typed back for a fraction (or a fraction for a decimal)
      is sent back rather than marked right; the fraction's digits read as a decimal, the wrong power of ten on the
      bottom and the digits moved one place are named. At P4 (#704) a decimal or fraction is also read off a
      hundredths grid (past 1 too) or a number line in tenths or hundredths (from 0, from a whole, from a tenth), and
      two numbers are compared: decimals with different places, on grids now and then, or a decimal against a
      fraction (0.2 and 2/100) or a half, quarter or fifth. Hundredths read as tenths, a whole grid left out, a
      hundredths step read as a tenth, the line's start left out, more digits taken for bigger and the same digits
      taken for the same value are named
    - Area and perimeter (geometry) from the measurements on a drawn shape: a rectangle or square's perimeter and
      area; then a side from the area or the perimeter and a triangle's area; then a circle's circumference and area.
      A unit may follow the answer (24 cm²). The other measure given, two sides for four, the triangle's half left
      out, the diameter used as the radius and the other circle formula are named. Also (#709), at the easy level:
      which of two shapes of unit squares is bigger, a rectangle with only one row and one column of squares drawn,
      a rectangle split in two (the distributive property, picked as an expression or worked out), an L-shape, a
      polygon's perimeter and a missing side from it, a fence round a garden and a carpet on a floor, and two
      rectangles compared by area, or with the same area by perimeter; at the medium level, a fenced pen's width and
      a triangle with a sloping side marked beside its height; at the hard level, new settings: a parallelogram, a
      height from the area of a triangle or a parallelogram, a house with a triangle roof, half and quarter circles, a
      wheel turning, a circle's area from its circumference, a circle in a square and a path round a pool, shaded.
      The longer shape taken for the bigger, only the drawn squares counted, only the first part multiplied, the
      whole rectangle round an L-shape, a side left out, the known sides added, "the same" perimeter for the same
      area, the longer way round taken for more area, the sloping side used as the height, a parallelogram halved,
      a triangle's height not doubled and a parallelogram's doubled, the roof not halved, only the curved part of a
      half or quarter circle, the whole circle's area and the shaded shape left whole are named
    - Surface area and volume (geometry; #711 gave it a P5 level): at the easy level, a box of unit cubes counted
      (those at the back and inside too), two solids of cubes compared, a box's volume from its edges, a step-shaped
      solid of cubes or with its edges marked (worked out, or picked as a sum of two boxes), a fish tank, and a box's
      height from its volume and base; at the medium level (grade 7), prisms and cylinders as before, a box with half
      metres on its edges, a sandpit, which solid a net folds into, the surface area from a box's or a triangular
      prism's net, the expression for a box's surface area, an open box and a cube's surface area from its volume; at
      the hard level (grade 8), cones, pyramids and spheres and a length from the volume as before, a can, a ball and
      an ice-cream cone by their diameters, a cone or a ball against the cylinder round it, and the cups a tank fills.
      Only the visible cubes counted, the longest edge taken for the bigger, the edges added, the base only, the whole
      box round a step, one edge of the base, a prism for a pyramid, each face once, the volume for the surface, a
      lid counted, one face of a cube, the cylinder for the cone, the related volume the wrong way round, a cup that
      cannot be filled and the diameter for the radius are named
  - Stacked fractions (in "Fractions"; grade 7), a fraction with a fraction inside it worked out as one number. On one
    line 1/2/3 doesn't say which bar divides: 1/2 over 3 is 1/6, but 1 over 2/3 is 3/2. So the main bar is drawn the
    longest, and the working begins by reading it as ÷. A fraction over a whole number or a whole number over a
    fraction; then a fraction over a fraction; then a sum or a difference above or below the bar, 1 − 1/2 over
    1 − 1/6, and mixed numbers. Dividing at a short bar first, multiplying the top by the bottom as it stands and
    turning the top over instead of the bottom are named. The worked solution is the fraction tool's ÷ picture (how
    many of the bottom fit along the top) under the stacked fraction, or the lines of working when a sum comes first
  - Fraction word problems (in "Fractions"; grade 6), the stories a grade 6 textbook sets on the four operations with
    fractions and mixed numbers. One sum or difference: a boat's speed with the current and against it, and the part
    of a book left after two parts are read. One product or quotient: cloth for so many dresses, juice shared among
    jars, a walk's distance or speed, and two cans when one holds 1 1/2 times as much. Two steps: how far the boat
    goes with or against the current, how far apart two walkers started who met, and two diggers on one trench. The
    current taken the wrong way, the part read given for the part left, the two numbers added for a product, "times
    as much" added on and the two times of a job added are named; an answer may be typed as 45/4, 11 1/4 or 11.25
  - Calculating the easy way (in "Fractions"; grade 6), the properties of the operations used on fractions and mixed
    numbers so that a sum which looks long takes two lines. The order changed: 3 5/12 + (5 10/17 + 5 7/12), where two
    fraction parts make a whole, and 2 1/2 × 3 1/9 × 4, where two factors make a whole number. Brackets opened:
    9 5/7 × 21, (5/6 − 2/3) × 30 and (40 − 38 4/5) ÷ 1/5. A common factor taken out: 3 3/4 × 3 3/4 + 3 3/4 × 1/4 and
    5 1/2 × 5 3/8 − 5 1/2 × 3 3/8. The worked solution is the easy way in two lines; only the whole part multiplied
    and only the first number in the brackets multiplied are named
  - The largest sum from a table (in "Fractions, decimals and percentages"; grade 6): one number from each row of a
    table of fractions, improper fractions and mixed numbers, chosen so the sum is as large as it can be, that is the
    biggest in each row. Two rows of four; then two rows of five; then the largest difference, the number to subtract
    from in the left column and the one taken away in the right, so the smallest is taken away. Going by the biggest
    numerator and taking away the biggest number are named
  - Egyptian numerals (in "Arithmetic"; grades 5–6): a sign for each power of ten (stroke, heel bone, coil of rope,
    lotus, finger, tadpole) repeated as often as the digit says, with no sign for zero, drawn under a key. Read a
    number to 999; then to 99 999, often with an empty place; then how many signs a number takes, or the sum of two
    numbers drawn. Counting the signs for the number, closing up an empty place and counting the digits for the
    signs are named
  - Taps filling a pool (in "Fractions, decimals and percentages"; grade 6): a tap that fills the pool in a hours
    fills 1/a of it each hour, and the parts add. The part two taps fill in an hour; then how many hours they take
    together, 1 over that part; then a tap and a drain opened together, the drain's part taken away. Adding or
    taking away the times themselves and the drain counted as a second tap are named
  - Together again: lcm stories (in "Factors and primes"; grade 6): two buses or two lights that repeat meet again
    after the lowest common multiple of their times; then three runners on a track; then a pile shared among three
    groups with 1 left over each time, one more than the lcm. The working builds the lcm two numbers at a time as
    a · b over their hcf. Multiplying the times, a common multiple but not the first, and the 1 left over forgotten
    are named
  - Coprime numbers (in "Factors and primes"; grade 6): two numbers whose only common divisor is 1. Five numbers
    are offered and every one coprime with the given number is tapped: to 30, then two-digit numbers, then numbers to
    150 none of them prime, so each needs its divisors compared. The working lists each hcf. Taking every odd number
    for coprime with an even one, so only the divisor 2 was checked, is named
  - Leap years (in "Money, time and measures"; grade 6): a year is a leap year when its last two digits divide by 4,
    except a year ending in 00 that does not divide by 400. How many days a year had and whether it had a 29 February;
    then years ending in 00, and the weekday of 1 January a year later (365 = 52 · 7 + 1 moves it on by one, a leap
    year by two); then two years on, and February with five of one weekday, which only 29 days allow. The weekdays are
    the real calendar's. The rule of 4 used on a year ending in 00 and a leap year's extra day forgotten are named
  - How many divisors? (in "Factors and primes"; grade 6): numbers to 50 with their divisors found in pairs
    (1 · 40, 2 · 20, 4 · 10, 5 · 8); then to 100, and how many of the divisors are prime; then to 300 from the prime
    factors, 72 = 2³ · 3² having (3 + 1)(2 + 1) = 12. A square's root counted twice, the number itself left out, a
    prime counted each time it appears and the powers multiplied without adding 1 are named
  - A digit for a divisor (in "Factors and primes"; grade 6): every digit in the box that makes a number
    divisible, as in 142□ : 6. One divisor with a test of its own; then one tested as two that share no factor (6 as
    2 and 3, 18 as 2 and 9); then divisible by one number but not by others (34□ by 3, neither by 5 nor 9). The
    working lists the digits that pass each test. Checking only one of the two tests and forgetting the "not" are named
  - Egyptian fractions (in "Fractions, decimals and percentages"; grade 6): the Egyptians wrote every fraction as a sum
    of different unit fractions, 23/40 as 1/4 + 1/5 + 1/8, read as 23 loaves shared among 40 people. Two unit fractions
    as one fraction; then three, and the unit fraction missing from a sum of two; then the part missing from a sum of
    three, also as the loaves shared out. The working puts every part over the lowest common bottom. Adding tops and
    bottoms, and taking them from each other, are named
  - The painted cube (in "Shapes and angles"; grade 6): a big cube built of n × n × n small cubes, drawn, and painted
    on the outside. The 8 corners have three painted faces, the n − 2 between the corners on each of the 12 edges have
    two, the (n − 2)² in the middle of each face have one, and the (n − 2)³ inside none. How many small cubes and how
    many with three faces; then two faces and one face; then none, at least one, and back from the unpainted ones to
    the whole cube (not drawn, as the picture would give it away). The corners counted on the edges, the edge squares
    counted on the faces and one layer peeled off in place of two are named
  - Units of area (in "Money, time and measures"; grades 5 and 6): cm², dm², m², the hectare and km². A square metre
    is 10 dm by 10 dm, so 100 dm²; a hectare is a square 100 m on a side, so 10 000 m². Whole numbers from one unit
    to the next; then decimals and units two steps apart (86.7 dm², 0.06 ha, 2500 cm² in m²); then the textbook's
    stories through the hectare: a plot shared out, seed sown per square metre, a crowd on a square. The working
    squares the step between the lengths; using that step itself (100 for a hectare) is named
  - Fractions and decimals together (in "Fractions, decimals and percentages"; grade 6): a fraction and a decimal in
    one sum. When the fraction ends as a decimal it is written as one (0.75 + 3 1/4 = 0.75 + 3.25 = 4); when it never
    ends, the decimal is written as a fraction instead (2.5 − 1 1/6 = 2 1/2 − 1 1/6 = 1 1/3), and the answer is a
    fraction; then brackets and a division, as in (2 1/4 − 1.25) : 0.05 and 3.8 : (1.6 + 2/5). Rounding a fraction
    such as 1/6 to a decimal and carrying on is named
  - The missing digit (in "Fractions, decimals and percentages"; grades 5 and 6): every digit that can go in the box
    to make a decimal inequality true, as in 2.□1 > 2.81. Tapped or typed as a list. The box in the tenths of numbers
    with two decimals; then three decimals, the box on either side; then numbers of different lengths (0.7□5 < 0.72)
    and the box in the units. The working compares place by place and shows the digits at both ends of the answer and
    the first one past each end; counting the digit that makes the places equal when the rest then fails is named
  - On the river (in "Ratio and proportion"; grade 6): a boat and a current, the speeds in decimals. With the current
    the boat goes at its own speed plus the river's, against it at its own speed less the river's. One of those two
    speeds, or the boat's own speed got back from one of them; then how far it goes in so many hours, and its speed
    one way from its speed the other way; then a trip there and back, and the boat's own speed or the river's from
    the two speeds (their half sum and half difference). The current taken the wrong way, put back once where it goes
    twice, and the difference of the two speeds left unhalved are named
  - Is the money enough? (in "Money, time and measures"; grades 5 and 6): a shopping list with prices and how many of
    each, and a sum of money. To be sure the money is enough every price is rounded up, so the estimate can only be
    too high; if even the prices rounded down come to more, it is not enough. One thing, then two: the estimate with
    every price rounded up to a whole number, or whether the money is enough. Then three things, the cheap ones
    rounded to tenths, and lists where rounding down says yes though the exact cost is more. Prices rounded to the
    nearest whole number for the estimate, and trusting prices rounded down, are named
  - Fractions as decimals (in "Fractions"; grade 6): which fractions can be written as a decimal that ends. A fraction
    in lowest terms can exactly when its bottom is made of 2s and 5s only, the primes of every power of ten. Yes or no
    for fractions in lowest terms (7/40, 8/35); then fractions to cancel first, where 18/45 is 2/5 and can, and 10/45
    is 2/9 and cannot; then the one of three that cannot, and the decimal itself for a bottom such as 8, 40 or 125,
    also for a mixed number (the fraction typed back is sent back). Judging before cancelling and a prime other than 2
    and 5 overlooked are named; the working widens the bottom to a power of ten, or shows that ten is no multiple of
    the odd prime (10 = 3 × 3 + 1)
  - Divisibility of a product and a sum (in "Factors and primes"; grades 5 and 6), decided without working the product
    or the sum out. Products: is 69 × 25 a multiple of 3 (one factor that is one is enough; for a prime, none means
    no), and 55 × 19 divided by 5 through one factor. Sums: is 24 + 21 a multiple of 3 (every part has to be one), also
    as stories: books on shelves, apples on plates, classes in buses. Then 6 × 22 + 9 × 4 + 33, two numbers neither of
    which is a multiple though their sum may be, 4 × 15 as a multiple of 6, and a fraction of products cancelled before
    multiplying. One factor thought not enough, a product called a multiple with no factor that is, both factors
    divided, one part that is not a multiple overlooked, and "neither is, so no" are named
  - How the result changes (in "Arithmetic"; grades 4 and 6): in a + b or a − b each number is made bigger or smaller by
    a given amount, or left as it is, and the question is which way the result goes and by how much; the numbers
    themselves are never given. Whole numbers, then fractions and mixed numbers, then decimals. The answer is picked
    from "increases by …" and "decreases by …"; the two changes added whatever their direction, and b's change in a
    difference taken the same way as a's, are named. The working opens the brackets: (a + 1.6) − (b + 2.4) = a − b − 0.8
  - Ordinal numbers (Visible Thinking 1A ch. 6, Dimension Math KB): a row of coloured shapes; which shape is 4th from
    the left, then the position of the shape under an arrow counted from the left or the right (3, or 3rd), then the
    shape just before or after the 7th, counting from either side. Counting from the other end and the neighbour on the
    wrong side are named
  - Counting in steps (in "Counting"; grades 1 and 2; #635): a row of numbers going on or back by the same step, with
    one left out. In ones and in tens within 100 (27, 37, 47, □), and the tens and ones of a number; then in twos,
    fives and tens with the gap anywhere after the first, and which of four numbers is odd or even; then in threes,
    fours, twenties, twenty-fives, fifties and hundreds to 1000 with the gap anywhere, the step of a row asked for,
    whether a count from 3 in fives will say 48, and whether 48 + 37 is odd without adding. The second level also
    asks for the number just above or below on a hundred square, the third which of four numbers is in the 4, 6 or 8
    times table (#697). One on from the last number where the count goes further, the tens and the ones swapped or
    added, a number judged odd by its tens digit, the numbers in between given for the step, the number beside for
    the one below and an even number that is not in an even table are named. The hundred square is where the steps are seen:
    marked by hand, a count in tens runs down a column and a count in fives makes two columns
  - Number line estimation, answered by putting a pin on a line with only its ends labelled: 0 to 10 or 20, then 0 to
    100 or 1000, then fractions and decimals on 0 to 1 or negative numbers. Within 5 % of the line's length is right,
    within 10 % close, and a miss says which way the number is; the worked solution shows the number's place, how
    far along the line it is and which side of half way
  - Area on a grid, answered by making the shape: tap dots on a grid to put its corners (drag one to move it, tap it
    to take it off) — a rectangle with an area, then a triangle with an area (half squares come in), then a shape on
    the grid lines with an area and a perimeter. The shape is stored as its corners (`poly:1,1;5,1;5,4;1,4`) and
    marked in whole numbers, so the server marks it again like a typed answer; a shape whose sides cross, or the right
    area in the wrong shape, is sent back without counting, and a rectangle whose perimeter is the area asked for, or
    a triangle whose base × height is, is named as the mistake it is
  - Estimating angles: an angle drawn, and the nearest of a few sizes picked (30°, 90° or 150°; then four in 30s,
    turned any way; then reflex angles against sizes in 45s). The size a protractor's other scale gives (180° − the
    angle) and the angle on the inside (360° − the angle) are among the options, and named when picked. Also (#710):
    at the medium level, a protractor read (both scales printed, the arm along the base pointing either way), the arm
    that makes an angle picked from three on a protractor, a fraction of a whole turn in degrees and which of three
    angles is about a size; at the hard level, a reflex angle from the angle the protractor measures inside. The
    other scale, a fraction of 180° for a fraction of a turn and the angle inside are named
  - Missing angles: a figure drawn to size with all its angles but one marked — on a straight line or in a right
    angle, then around a point or in a triangle, then an isosceles triangle's base angle from its top one, or a
    quadrilateral's last angle. The wrong total (360° for a line, 180° for a whole turn) and an isosceles triangle's
    two base angles not shared out are named; the worked solution draws the figure with the angle filled in. At the
    hard level (#710) the angles can be written in x: the equation that gives x picked, x found on a straight line,
    in a right angle or from the whole angle, and two lines crossing with opposite angles in x (x, or the angle). The
    angle given for x, x given for the angle, the wrong total and opposite angles taken to add up to 180° are named
  - Angles on parallel lines (grade 7; #640): two lines crossing (vertically opposite, on a line), a right angle
    split in two and the complement or supplement of an angle; then two parallel lines and a transversal, an angle
    found at the other crossing (corresponding, alternate, co-interior) or the pair named; then a triangle's outside
    angle, two angles written with x that give an equation, and a line bent between two parallels, whose bend a
    parallel through the corner splits in two. Equal angles taken to make 180° (and the other way round), complement
    and supplement swapped, a pair misnamed, the inside angle given for the outside one and the bend taken for a
    triangle's corner are named. The piece *Parallel lines* (Insert → Geometry → plane geometry, grades 5–8) turns
    the transversal by its end: the eight angles stay two sizes in two colours, a tapped angle names its partners;
    its triangle view slides the top corner along the parallel, and the base angles reappear beside it, filling the
    straight line with the triangle's three angles
  - Pythagoras' theorem (grade 8; #641): the hypotenuse of a right triangle from two whole sides (the triples, the
    triangle turned any way); then a shorter side, a hypotenuse that is a surd (typed exactly or to 2 decimal places),
    and whether three lengths make a right angle, listed with the longest side anywhere; then two steps or a new
    setting: the diagonal of a box, a ladder against a wall, the height of an isosceles triangle. The sides added
    instead of their squares, the square root left out, a shorter side's square added to the longest one's, the
    longest side not checked alone, only the floor's diagonal and the whole base for its half are named. Why it holds
    is the *Pythagoras* discovery game in shape sense
  - Shapes and their properties (grades 1, 4 and 5; #639): flat shapes and solids named and the sides and corners
    of a polygon counted, the faces, edges and corners of a cube, cuboid, pyramid or prism; then angles (acute, right,
    obtuse), a line, a ray or a segment, two lines parallel, perpendicular or crossing, and triangles named by their
    sides (lengths written on them) and by their angles (written in the corners); then the family of quadrilaterals,
    turned any way and marked with what is true of them (ticks on equal sides, arrows on parallel ones, squares in
    right angles): the name that says the most, how many of quadrilateral, parallelogram, rectangle, rhombus and square
    fit, and whether a sentence such as "a square is a rectangle" is true always, sometimes or never. A solid called
    by its face, the faces at the back left out, acute and obtuse swapped, any crossing taken for perpendicular, two
    equal sides missed, a triangle named by one of its acute angles, the names taken to shut each other out, one
    example taken for always, a wider name for the most exact one and only one name for a shape are named. Also
    (#710): at the easy level, a shape cut along dashed lines and what it is made of; at the medium level, an angle
    named by three letters (the corner's in the middle), how many angles rays from one point make, a triangle named
    by its angles and its sides at once (a right isosceles triangle), the pairs of parallel sides, the right, acute or
    obtuse angles of a shape counted, and which of three lines is perpendicular or parallel to a blue one. A letter
    other than the corner's in the middle, only the angles side by side, sides counted for pairs, right angles
    counted as acute and a line leaning a little taken for parallel are named
  - Moving shapes (grades 8 and 9–10; #642): where a point lands under a translation by a vector or a reflection in an
    axis; then a quarter or half turn about the origin, a reflection in y = x, an enlargement from the origin, and which
    one move takes a shape onto another; then two moves in a row, a half turn or an enlargement about a centre off the
    origin, a negative or fractional scale factor, and what an enlargement does to an area. The vector's numbers
    swapped, the wrong axis, a quarter turn the wrong way or a bare swap, a scale factor added, a half turn taken for
    a flip, the moves in the other order, the centre ignored, the scale factor's minus dropped and an area scaled like
    a length are named. The piece *Move the shape* (Insert → Geometry → plane geometry, grades 7–10) gives a shape and
    the dashed outline of where one move took it: pick Slide, Flip, Turn or Enlarge and set it by hand (drag the copy;
    drag the mirror line and tap its end to turn it; drag the centre and the turning handle or the scale factor) until
    the copy covers the outline, which names the move and what stayed the same, congruent or similar. Also (#713),
    moves worked backwards and what they keep: the vector of a translation and the mirror of a reflection read off a
    picture, and a side or an angle after a rigid move (easy); the turn read off a picture, a side or an angle after
    an enlargement, the scale factor from two lengths, and rotational symmetry, its order or the smallest turn
    (medium); the centre of an enlargement, a mirror line x = c or y = c, the two moves that map one shape onto
    another, a photo and a print (similar or not) and what must be true after a reflection or a quarter turn (hard).
    The vector the wrong way, the turn added to the angle, the angle scaled with the lengths, the scale factor upside
    down or taken as a difference, the mirror lines for the order, the interior angle for the turn, the midpoint for
    the centre, the gap for the mirror, the same difference taken for similar and a reflection taken to keep sides
    parallel are named
  - Similar triangles (grades 8 and 10): a side of a similar triangle, a triangle cut by a line parallel to a side,
    and areas and volumes of similar shapes. Also (#714): the side that matches another when the second triangle is
    named in another order, and whether two triangles with two angles given are similar (easy); whether two triangles
    with three sides given are similar, and a tree's height from its shadow and a pole's (medium); the height to the
    hypotenuse of a right triangle, an angle bisector cutting the opposite side, a line parallel to a side, which test
    (AA, SAS, SSS or not enough) proves two triangles similar, and a tower's height seen in a mirror on the ground
    (hard). Letters matched in the alphabet's order, the third angle not worked out, one equal angle taken as enough,
    sides compared unsorted, two sides in ratio taken as enough, the same amount added instead of multiplied, the mean
    for the height, half the side for the bisector, the whole side for its part, two ratios taken for SSS and an
    angle not between the sides taken for SAS are named. The piece *Similar triangles: stretch the copy by hand*
    (Insert → Geometry → plane geometry, grades 7–10) puts a right triangle ABC beside a copy to stretch by its corner,
    by pressing where the corner goes, or by the arrow keys: at A′B′ = 6 from AB = 3 every side of the copy shows
    × 2, and only then does the right tile count, the side plus what A′B′ gained being named; the angle at A′ stays
    37° at three times the size; a dashed triangle DEF is covered by one stretch, or a side sticks out; and a stick's
    shadow is stretched to a tree's. Each rule is said only after the right tap
  - Congruent triangles (grades 8 and 10; #643): two triangles with the same parts written on them, congruent by SSS,
    SAS, ASA, AAS or RHS, or not necessarily, when the angle is not between the two sides (drawn as the two different
    triangles those parts allow) or only the angles are given (drawn in two sizes); then a side or an angle found by
    matching the corners in the order they are written; then a proof put in order with its reasons (the base angles of
    an isosceles triangle, the diagonals of a parallelogram, a point on a perpendicular bisector), one look-alike line
    left out. SSA or AAA taken for a test, corners matched by place and the look-alike line are named. The piece
    *Build the triangle* (Insert → Geometry → plane geometry, grades 8–10) draws the given parts as dashed circles and
    rays from the ends of a base: drag the top corner to where they all meet. SSS, SAS and ASA have one such place, SSA
    has two, and with AAA it fits at every length of base, which is why the first three are tests and the last two not
  - Ruler-and-compass constructions (grades 7, 8 and 10; #644): which construction a picture's compass arcs show
    (the perpendicular bisector, the angle bisector, the perpendicular from a point, the equilateral triangle, the
    hexagon in a circle); then what a construction gives in numbers; then why the bisectors work, a proof put in order
    from congruent triangles, the steps of a 30° angle, and an angle bisected again and again. One perpendicular taken
    for the other, half not taken, the diameter for the hexagon's side and halving once for every bisection are named.
    The piece *Construct* (Insert → Geometry → plane geometry, grades 7–10) has only a compass and a straight edge:
    drag from a point to a point for a circle or a line, and points appear wherever two marks cross. Five tasks in a
    ladder; when one is built, the congruent triangles that make it work are shaded and the reason is written
  - Slicing solids, and density (grades 7 and 10; #646): the shape of a level or upright slice through a cuboid,
    prism, pyramid, cylinder, cone or sphere, drawn cut open; then the solid a rectangle, a right-angled triangle, a
    semicircle or an isosceles triangle sweeps out when it turns, its volume, and a leaning stack of coins; then density
    from mass and volume, a mass from a cuboid's volume, and people per km². The base taken for an upright slice, the
    side for a level one, a turned triangle taken for a cylinder, the radius and height swapped, the cone's third left
    out and density turned upside down are named. The piece *Lean the stack* (Insert → Geometry → solids, grades 8–10)
    pushes a stack of coins over while a level slice cuts one coin in each stack: the same slices, the same volume
  - Real numbers (grades 8 and 10; #647): whether √49, √50, a recurring decimal, π or a fraction is rational, and the
    two whole numbers a square root lies between; then a recurring decimal as a fraction in lowest terms and the
    largest of a root, a fraction, decimals and π; then quotients and sums in standard form, and whether a sum or
    product of rationals and irrationals is always rational, always irrational or can be either. Every root taken for
    irrational, a recurring decimal for irrational, π for 22/7, √n for half of n or for n itself, a recurring decimal
    cut off, powers added in a division, front numbers added across different powers and two irrationals always
    irrational are named. The piece *Squeeze the root* (Insert → Number → calculating, grades 7–10) cuts the number
    line into ten pieces with each tick's square shown as a blue or red dot; tapping the piece where the colour
    changes zooms in ten times, one more decimal place. √2.25 stops at 1.5; √2 never stops
  - Absolute value (grades 7, 8 and 10; #648): |−7| and |p − q| worked out, and how far apart two points on a number
    line are; then |x − a| = b with both answers and |x − a| < b as an inequality; then the corner of
    y = m|x − h| + k, a piecewise function evaluated on the right piece, and |x − h| written without the bars below h.
    The sign kept, sizes subtracted across zero, one answer only, the centre read as −a, one side of the inequality,
    the corner at −h, the wrong piece and the pieces of |x − h| swapped are named. The piece *Both ways from a*
    (Insert → Number → calculating, grades 6–10): drag x along the number line while an arc shows its distance from
    a; let go where it is b away and it is kept, and there is always a second one (or only one when b is 0). Once
    both are found, the numbers between them are shaded: |x − a| < b
  - Everyday money (grades 7–8; #649): a sale price after a discount, a bill with a tip, a price with sales tax; then
    simple interest, two percentage changes in a row and a mark-up as a percentage of the cost; then income tax in
    bands on a year's pay, the cheaper of two loans when the lower rate carries a fee, and the better value of two
    packs. The amount off given as the price, the extra alone, the per cent taken as money, one year's interest,
    interest compounded, the two percentages added, the mark-up over the selling price, the top rate on all the pay,
    the lower rate taken for the cheaper loan and the bigger pack taken for better value are named. Also (#707) a
    salesperson's commission (the sales and the commission added named) and the expression for a price after a
    percent change, 1.15p or 0.8p (the percent part alone and the percent added as a number named). The piece *Two
    changes in a row* (Insert → Number → fractions, grades 6–8) draws the price as a bar: drag the first bar's end
    to take a percentage off (or put one on), then the second bar's, whose tenths are tenths of the new price; a
    dashed bar is the one change of the two percentages added, and the gap shows that 20 % off then 10 % off is 72,
    not 70
  - Spread (grades 7, 8 and 10; #650): a dot plot and a histogram read; then the quartiles and the interquartile
    range of a list, the IQR read off a box plot, and the mean absolute deviation; then the upper fence for outliers,
    Q3 + 1.5 × IQR, what one changed value does to the mean and to the median, and which of two box plots is more
    spread out in its middle half. Counting the value itself as "more than", the stack's height for the most common
    value, one bar of two, the middle of the unsorted list, the range for the IQR, the median kept in both halves,
    signed distances, the total distance not shared out, the fence from the median, the whole change for the mean, a
    median that moves and the range for the spread are named. The piece *Split the row* (Insert → Discrete & stats →
    Statistics, grades 7–10) lays the values out in order as cards: tap where the row splits into two halves (a card,
    or the gap between two); a miss says how many cards it leaves on each side, so the rule is found by counting. Then
    each half is split the same way, and under the row the box plot draws itself from the taps
  - Two-way tables (grades 8 and 10; #651): a missing count from its row's total, and everyone in a table without
    totals; then the percentage of a row, of a column and of everyone; then whether the year and playing a sport are
    associated, by the rows' shares, and, in a new setting, who is more likely to be late, walkers or bus riders, when
    the counts point the other way. The column's total used for the row's, one row taken for everyone, the wrong total
    for a share, and counts compared for shares are named. The piece *Out of what?* (Insert → Discrete & stats →
    Statistics, grades 8–10): tap a count in the table and three bars show it out of its row, its column and
    everyone; under the table each year is a bar split into who plays and who doesn't, and changing Year 8's numbers
    until the two splits line up shows no association though the counts differ
  - Scatter plots and lines of fit (grades 8 and 10; #652): the direction of an association and the point that does
    not follow the pattern; then a prediction from the line of fit and what its slope and intercept mean; then a
    residual, which of two lines fits better by the sum of the squared residuals, and, in a new setting (ice creams
    and swimmers, shoe size and reading, fire engines and damage), whether a strong association shows a cause. The
    direction read backwards, the far point taken for the odd one, the intercept left out, the slope and the
    intercept swapped or the slope read as hours per mark, the residual's sign, the fit judged by one point and
    cause read from association are named. The piece *Squares on the residuals* (Insert → Discrete & stats →
    Statistics, grades 8–12): drag the two ends of a line through the points while each residual is drawn as a red
    square; shrink the total to the least it can be, and that line is the line of best fit, its residuals balancing
    above and below. A third set has a point far off the pattern, which pulls the line
  - Samples and study design (grades 7, 8 and 10; #653): the population or the sample, a fair sample and a fair
    question; then an estimate for the population from a random sample and the name of a way of sampling (simple
    random, stratified, cluster, systematic); then an observational study or an experiment, the plan that can show a
    cause, and, in a new setting, which conclusion a study allows. Twelve slips are named, among them the sample's
    own count given for the estimate, cluster and stratified swapped, groups that choose themselves, a cause read
    from an observation and a sample stretched past the people it could reach. The piece *Fish in a pond* (Insert →
    Discrete & stats → Statistics, grades 7–10): tap ten fish for a sample or tap the die for ten at random; each
    sample's estimate of the red fish lands as a dot on a line, and after five samples the true 30 shows
  - t tests and a proportion (grades 12 and 13; #654): the z statistic of a one-proportion test and whether its
    normal model may be used; the t statistic of a mean and the margin of error of a t interval, read from a table
    that offers both n − 1 and n degrees of freedom; then, in before-and-after settings (runners' shoes, split
    fields), the paired t test. The spread taken from p̂, one count checked, s divided by n, 1.96 used for t*, n
    degrees of freedom and paired lists treated as two samples are named.
  - Two samples, errors and the slope (grades 12 and 13; #654): Type I and Type II errors and what raises power; the
    two-sample t statistic and the margin of an interval for μ₁ − μ₂; whether a slope is significant on n − 2
    degrees of freedom, and which test fits a study. The errors swapped, a smaller α taken to raise power, standard
    errors added, n − 1 degrees of freedom for a slope and paired and two-sample designs mixed up are named. The
    piece *Fat tails* (Insert → Discrete & stats → Statistics, grades 12–13): drag the sample size and watch t's
    tails thin and its cut close in on 1.96, with how often a 1.96 interval would really catch the mean
  - Reading a function (grades 8 and 10; #655): a function or not from an arrow diagram, and f(a) read from a graph
    or a table; then the domain or range of a graph, an intercept, and where the function is increasing; then the
    average rate of change, whether a table is linear (equal steps in y are not enough when the x gaps differ), and,
    in a new setting, two phone plans given by a rule and by a table. Twelve slips are named, among them the graph
    read backwards, the range read from the ends, positive taken for increasing and the start taken for the rate.
    The piece *Chords on a curve* (Insert → Algebra → Functions, grades 8–10): drag two points along a curve that
    rises, falls and rises; the chord shows its run and rise, and a flat chord has rate 0 though the curve moved
  - Inequalities in two variables (grades 8 and 10; #656): whether a point is a solution (some on the line itself)
    and whether the boundary is solid or dashed; then the inequality a picture shows, which side x − y > c shades
    once the sign turns, the slope of a line in standard form and the point-slope equation; then the point in a
    system's region, a corner of a region, and, in a new setting, a limit in words (eggs for cakes and pies, wood
    for chairs and shelves) as an inequality. Ten slips are named. The piece *Test the points* (Insert → Algebra →
    Functions, grades 8–10): tap grid points to test them in y < 2x + 1, x + y ≥ 3 or x − y > 2; green for true,
    red for false, and after eight tests with one on the line the region shades in, its line solid or dashed
  - Exponential growth and decay (grades 10 and 12; #657): the growth factor from a table, linear or exponential,
    and the value after n doublings or triplings; then b of a·bˣ from two points, a town or a car after years at
    r % up or down, and a dose after some half-lives; then the time to reach a value by logs, the monthly rate that
    matches a yearly one, and, in a new setting, money growing continuously with e. Ten slips are named, among them
    simple growth for compound, the hours used as half-lives and the yearly rate divided by 12. The piece *The
    growth race* (Insert → Algebra → Functions, grades 10–12): a plant adding 40 cm a day against one growing by
    10–50 % a day from 10 cm; drag the day and watch the multiplying plant's steps grow until it overtakes
  - Quadratic graphs (grades 8 and 10; #658): a root, the axis of symmetry and the y-intercept from the factorised
    form; then completing the square and where the least value is; then a from a graph, the number of roots by the
    discriminant and, in a new setting, the greatest height of a thrown ball. Ten slips are named, among them the
    root's sign kept, the square added instead of taken away and b not halved. The piece *Make it a square* (Insert →
    Algebra → Functions, grades 8–10): tap the x strips of x² + bx + c onto two sides of the x² square, fill the
    missing corner of (b/2)² small squares, and read (x + b/2)² + c − (b/2)² and the least value
  - Polynomial graphs (grades 10 and 12; #659): the zeros from the factorised form and the two ends from the degree
    and the leading sign; then cross or touch at a zero and the sign between zeros; then the equation of a drawn
    graph, the most turning points and, in a new setting, the cuts that make a real open box. Ten slips are named,
    among them a zero's sign kept, the ends by the leading sign alone and the sign changed at a squared zero. The
    piece *Zeros and ends* (Insert → Algebra → Functions, grades 10–12): tap the zeros at −3, 0 and 2 to raise their
    powers and the leading sign to turn the graph over; odd powers cross, even ones touch, and arrows show the ends
  - Rational functions (grades 10 and 12; #660): the vertical asymptote, the zero and a value left out of the
    domain; then the horizontal asymptote from the degrees and the y of a hole; then a slant asymptote, the sign
    between zeros and walls and, in a new setting, the cost per copy of a print run. Fourteen slips are named, among
    them the asymptote taken from the top, the constants compared instead of the leading terms and a hole read as
    y = 0. The piece *Walk to the wall* (Insert → Algebra → Functions, grades 10–12): drag x along three graphs
    and watch the top, the bottom and y; near the wall y shoots off, far out it settles on a flat or slanted line,
    and (x² − 4) ÷ (x − 2) has only a hole
  - Equations with roots and fractions (grades 10 and 12; #661): √(x + a) = b and a/x = b; then a root equation
    that squares to a quadratic with one answer that does not fit, and a fraction equation with an excluded value;
    then two roots, an equation solved where its graphs cross and, in a new setting, the height a stone falls from.
    Nine slips are named, among them the answer that does not fit kept and the excluded value kept. The piece
    *Square and check* (Insert → Algebra → Functions, grades 10–12): tap the equation to square it, see the dashed
    mirror curve squaring lets in, and tap each crossing to check it in the first equation
  - Transformations of functions (grades 10 and 12; #662): where a point goes under f(x − h), f(x + h) and
    f(x) + k; then under −f(x), f(−x), a·f(x) and f(bx), and h read from a picture; then several in order, even or
    odd and, in a new setting, when a heating schedule run later is warmest. Nine slips are named, among them a
    shift the wrong way, the two reflections swapped and f(bx) multiplied instead of divided. The piece *Move the
    graph* (Insert → Algebra → Functions, grades 10–12): drag x², |x| or √x by its key point and its stretch point,
    and the formula y = a·f(x − h) + k follows, with words on why right shows as a minus
  - Trigonometric graphs (grades 10 and 12; #663): the amplitude, the period and the midline from a formula, then
    from a graph, then b from a graph and, in a new setting, a harbour's tide. Six slips are named, among them b
    given for the period and the top for the midline. Trigonometric equations (grades 10 and 12): the larger
    solution of sin, cos or tan x = an exact value; how many solutions when the angle is doubled, and the inverse
    functions' ranges; a quadratic in sin x, a solution in radians and, in a new setting, when the tide reaches a
    depth the second time. Eight slips are named, among them a calculator's single angle and arccos treated as
    odd. The piece *From the wheel to the wave* (Insert → Geometry → Trigonometry, grades 10–12): a wheel's point
    traces a·sin(bx) + d as the angle is dragged, and a level dragged up and down marks every solution in a turn
  - Conic sections (grades 10 and 12; #664): a circle's radius and centre, also after completing two squares; then
    a parabola's focus and its equation from the focus, an ellipse's foci and major axis; then a hyperbola's
    asymptotes and foci, which conic an equation is and, in a new setting, how far apart the foci of a whispering
    gallery are. Twelve slips are named, among them the radius not square-rooted, the squares not added when
    completing them and the foci found by adding for an ellipse. The piece *Pins and a string* (Insert → Geometry →
    Coordinates, grades 10–12): drag a pencil round two pins on a string 10 long, the two lengths always adding to
    10, and push the pins together for a circle; or keep a pencil as far from a focus as from a line. Also (#715),
    equations from features and graphs: a circle's equation from its centre and radius or from its graph, the centre
    from the expanded equation, and whether a point is inside, on or outside a circle (grade 10); an ellipse's radii
    and centre from its equation, and its equation from its features or its graph (grade 12); which way a hyperbola
    opens, a vertex, and its equation from its vertices and foci (grade 12). The radius not squared, the centre not
    halved, the squared distance compared with the radius, the radii swapped, the bigger number taken for the
    direction, b taken for the vertex and c² written for b² are named
  - Circle theorems (grade 10; #715, alongside the angle at the centre, the semicircle, the same segment, cyclic
    quadrilaterals, tangents and chords worked by the geometry builder): the third arc round a circle, arcs given as
    expressions in x, the major arc from the angle at the centre, an angle at the circle from its arc and the arc
    from the angle (easy); a tangent's length or the radius from the right angle at T, two tangents from a point
    given as expressions in x, and the angle between two tangents (medium); an inscribed quadrilateral's angles as
    expressions in x, the circle round a right triangle and, in a new setting, how far the horizon is from a
    lighthouse or a plane (hard). Arcs taken to make 180°, the minor arc for the major, the arc for the angle at the
    circle and the angle for the arc, one length taken from the other, the squares added, x given for the length,
    the outside angle halved, opposite angles taken to make 360° and the diameter for the radius are named. The piece
    *Circle theorems: move the point by hand* (Insert → Geometry → plane geometry, grades 8–10): C is dragged round a
    circle (or pressed into place, or moved by the arrow keys) while ∠ACB stays half of ∠AOB; then ∠AOB is found from
    ∠ACB, the angle in a semicircle stays 90°, a quadrilateral's opposite angles keep making 180°, and two tangents
    from P stay equal however far P goes. A tile counts only once the point has been moved a few times, and each rule
    is said after the right tap
  - Parametric and polar curves (grades 12 and 13; #665): the point at t, the parameter removed and a polar point
    in x; then dy/dx from the two rates, speed and naming a polar curve; then arc length, a cardioid's area, an
    acceleration component and, in a new setting, where a thrown ball lands. Twelve slips are named, among them
    dy/dx upside down, the speed's parts added and the ½ forgotten in ½∫r² dθ. The piece *Trace the path* (Insert →
    Calculus, grades 12–13): drag t along a thrown ball, a circle or a cardioid; the velocity arrow gives the slope
    as its rise over its run and the speed as its length. Since #750 the medium level also asks d²y/dx² of a curve
    and a vector-valued function's velocity and acceleration, and the hard level a particle's position from its
    velocity, dx/dθ and a tangent's slope on a polar curve, the area inside one polar curve and outside another, and
    a polar arc length; thirteen more slips are named, among them d²y/dx² not divided by dx/dt, the start left out,
    dr/dθ given for the slope and the radii subtracted before squaring
  - Continuity and limits from graphs (grade 12; #666): a limit from a table, a one-sided limit of two pieces and
    whether a limit exists; then a hole, a jump, an asymptote or no break, and the k that joins two pieces; then
    whether the intermediate value theorem promises a root, a limit squeezed to 0 and, in a new setting, a car park's
    charge as the time comes down to a whole hour. Since #744 half the questions are read from a drawn graph (a limit
    at a hole, a one-sided limit at a jump, infinite limits at a vertical asymptote, limits at infinity at a
    horizontal one, continuity at a point and on an interval), with what a limit says, where roots and logarithms over
    a line are continuous, and a table that misses an oscillating function's behaviour. Thirteen slips are named, among them f(a) taken for the limit, a
    zero denominator always called an asymptote and the slopes matched instead of the values. The piece *Close in on
    the break* (Insert → Calculus, grades 12–13): walk two points towards x = 2 on a hole, a jump and an asymptote,
    and drag k until two pieces join
  - Derivatives in context (grade 12; #667): what f′(a) says in words, a velocity, speeding up or slowing down; then
    a tangent-line estimate and a local maximum or minimum read from f′; then the largest open box from a sheet,
    the largest pen against a wall and the greatest value on a closed interval. Ten slips are named, among them the
    rate read as the amount, the acceleration's sign taken alone and the ends of the interval forgotten. The piece
    *Fold the box* (Insert → Calculus, grades 12–13): drag the corner cut and watch the volume's tangent flatten at
    the largest box
  - Accumulation and the fundamental theorem (grade 12; #668): left and right sums from a table of rates, whether a
    sum is too much or too little, midpoint sums; then g′ for g(x) = ∫ f, also with x² as the upper limit, and a
    tank's water from its rate of flow; then an average value, distance against displacement and, in a new setting,
    where a braking cyclist stops. Twelve slips are named, among them the width forgotten, the start forgotten and
    net change given for distance. The piece *Fill under the curve* (Insert → Calculus, grades 12–13): left, right
    and middle rectangles under a rising curve, against the true area, as their number grows
  - Definite integrals read other ways (grades 10–12; #748, in the definite integrals skill): the area under a drawn
    line as a trapezoid, the value of a Σ sum and a net area from the triangles above and below the axis; then the
    integral's algebraic properties, adjacent intervals and a function with a jump; then which Σ is the right Riemann
    sum for an integral and which integral a limit of sums is. Since #748 the accumulation skill also reads
    g(x) = ∫ f from a drawn f: where g turns, rises or falls, and bends. Fourteen slips are named for the definite
    integral, among them the area below the axis added, the limits swapped without the sign, the constant of a Σ added
    once and the strips started at 0; six for g, among them g's turn put at f's peak and g's bending read from f's sign
  - Slope fields, exponential and logistic models (grade 12; #669): the slope at a point and which equation a field
    fits; then y(t) for dy/dt = ky, a constant solution and checking a solution; then a logistic model's carrying
    capacity and where it grows fastest and, in a new setting, how fast the fish in a lake multiply. Nine slips are
    named, among them growth taken as linear, a constant added freely and the logistic brake left out. The piece
    *Drop a point* (Insert → Calculus, grades 12–13): tap a slope field of growth, logistic growth or y′ = x − y,
    and the dropped point traces the solution through it
  - The shape of a graph from f′ and f″ (grade 10; #746, in the stationary points skill): where f increases from f′
    factored, the relative extremes from a sign chart of f′, concave up or down at a point of a drawn graph, and the
    reason for a relative extreme; then the absolute extremes over all x, where f is concave up or down, points of
    inflection, the second derivative test and the reason for concavity; then counting f's turns on a drawn graph of f′,
    telling f, f′ and f″ apart and, in a new setting, when sales of a phone or a rumour spread fastest. Nineteen slips
    are named, among them a zero of f′ without a change of sign taken for a turn, f′ = 0 alone given as the reason,
    rising read as bending, and the turn of N taken for its fastest growth. The piece *f, f′ and f″: read the shape of
    a graph* (Insert → Calculus, grades 10–13): f, f′ and f″ one above the other with f′ and f″ shaded green above
    zero and orange below; drag the line to where f stops rising, to the bottom of a dip and to where the bending
    changes, each place named by f′'s or f″'s sign until it is right, then find a minimum and an inflection with f
    hidden, from f′ alone
  - Lines of symmetry: how many a shape has — rectangles, squares, triangles and a kite standing straight, then a
    rhombus, parallelogram, trapezium and regular pentagons and hexagons turned, then an octagon, a star and shapes of
    squares. Counting the diagonals of a rectangle, parallelogram, kite or trapezium as well is named; the worked
    solution draws the lines. Also (#713): letters drawn in squares at the medium level (S, N and Z fit themselves
    after a half turn but have no mirror line), and at the hard level a pattern of squares to finish so that a dashed
    line is a mirror. A half turn taken for a fold, only one side mirrored and squares that already have a partner
    counted are named. Rotational symmetry is asked in Moving shapes (grade 8), not here (grade 4)
  - Nets of a cube: which of four shapes of six squares folds into a cube (a net with four in a row against shapes
    with a 2 × 2 block and a look-alike, then a net without four in a row against look-alikes), or which face of a net
    is opposite ★, typed or picked as a letter. A look-alike picked, or a face next to ★ in the net, is named; the
    worked solution colours the net's opposite faces alike
  - Coordinates: a point drawn on a grid and its coordinates typed — in the first quadrant, then in all four, then the
    fourth corner of a rectangle whose other three are drawn. The numbers the wrong way round, (y, x), are named; the
    worked solution draws dashed lines from the axes to the point. Also (#712): in the first quadrant, the distance
    between two points on a grid line, bare or on a town or park map, and the best name for the shape some points
    make; in all four quadrants, the distance across an axis (bare, a road on a map, a diver under a boat) and a
    rectangle's perimeter or area drawn on the grid; at the hard level, a rectangle's corner from its area and a
    robot's walk. One point's coordinate for the distance, the numbers taken from each other across an axis, the
    sides not compared, a slanted shape taken for a rectangle and the height taken for the coordinate are named. The
    distance skill gained the point dividing a segment in a ratio (with the midpoint), parallel, perpendicular or
    neither from a graph or from two equations (with the distance), and at the hard level a quadrilateral named
    from its corners, the line through a point parallel or perpendicular to another, a triangle's perimeter, a
    garden bed's area and a field's fence. The ratio's parts not added, the ratio from the other end, the slope's
    sign turned but not inverted (or inverted but not turned), the old intercept kept, the right angles or the sides
    not checked, the grid steps counted for a sloping side and the triangle not halved are named
  - Gradient of a line: a line drawn through P and Q on a grid, a few steps apart, and its gradient typed — 1 to 3,
    then −3 to 3, then a fraction in lowest terms. Along over up is named (a line going the wrong way is the sign
    slip); the worked solution draws the step from P to Q as a triangle
  - Reading bar charts: a chart of fruit against a scale in ones, then twos or fives, then tens or twenties, with bars
    ending half-way between lines — how many, how many more, or how many altogether. The lines counted instead of the
    scale read, and the bigger number given for "how many more", are named; the worked solution marks the bars
  - The other data diagrams, from the primary syllabus and the books (P2, P4, P6): a picture graph whose smiling face
    stands for 2, 5 or 10 (half a face for half of it); a line graph of the temperature hour by hour, read at an hour,
    at half past (half-way between two points), or for the biggest rise from one hour to the next; a pie chart of
    favourite fruit, a slice's children from its angle or its angle from its children; a stem-and-leaf plot of test
    marks, their median or their range. The worked solution marks what was read
  - Trigonometry beyond the right angle, from the secondary 3 books (Think Mathematics 3B ch. 6–7): the sine and
    cosine of an obtuse angle on the unit circle (the same sine at 180° − θ, the cosine the other sign); the sine rule
    for a side or an angle, the cosine rule for a side or an angle, the area ½ab sin C; the ambiguous case of the sine
    rule, a back bearing, a ship's two legs on bearings, and angles of elevation and depression from a tower or a
    cliff. Every figure is drawn to scale, and the worked solution marks the mirror angle, the back bearing or the
    angle inside the triangle
  - Triangle trigonometry (#716, alongside the exact values, double angles and a sin x + b cos x already there):
    without a calculator, a side from a ratio given as a fraction (grade 8), sin θ = cos a for the complement and
    sin A = cos B for the two sharp angles of one right triangle, and the 45°-45°-90° and 30°-60°-90° triangles given
    exactly; the Pythagorean identity with the quadrant's sign, the reciprocal ratios csc, sec and cot, sin and cos
    of 180° − θ, 180° + θ, −θ and 90° − θ, sin and cos of A ± B from two ratios and, in new settings, the peak of
    two notes sounding together and the tangent of a ski run's two slopes (grade 10); a side from two angles and the
    side between them, a side from two sides and the angle between them, two ships' distance apart from their
    bearings and a boat's distance from two lighthouses. The ratio upside down, the supplement for the complement,
    the same angle's other ratio, the special triangles' sides swapped or doubled, the quadrant's sign lost, 1 − sin θ
    unsquared, the wrong ratio turned over, a reflection's sign lost, sin and cos mixed, sin or cos taken inside the
    sum, the middle sign swapped, the peaks added, 1 + tan A tan B below and the cosine rule without its 2bc cos A
    are named. The piece *Trig rules: find them by moving a point* (Insert → Geometry → trigonometry, grades 10–12):
    P is dragged round the unit circle (or pressed into place, or moved by the arrow keys) while sin²θ and cos²θ
    keep adding to 1; then P′, its mirror, stays just as high, the three ratios a ÷ sin A, b ÷ sin B, c ÷ sin C stay
    equal as C moves round the circle, and c² meets a² + b² only when the angle at C is 90°, missing by exactly
    2ab cos C otherwise. Each rule is said only after the point has been moved and the right tile tapped
  - Vectors, lines and planes (#717, alongside a written-out pa + qb, the length of AB and the perpendicular k
    already there): the components of AB from its ends, the components from a length and a direction, the
    direction from the components (0° to 360°), the length of a 2D vector, the unit vector, |a + b| and a + b from
    two lengths and directions, and a plane's speed over the ground in a wind (grades 10 and 12); the point at t on
    the line r = A + t(B − A) and the t of a point on it (grade 12). A new skill, *Cross product, lines and planes*
    (geometry area, after the angle between vectors, grade 12): a × b, a triangle's area from its corners, d in
    n · r = d through a point, a normal read off a plane's equation, a point's distance from a plane and the
    distance between parallel planes. A − B for AB, sin and cos swapped, tan⁻¹(y ÷ x) left in the wrong quadrant,
    the components added for the length, a unit vector divided by the sum, the lengths added, B for the direction,
    t found without taking A away, the cross product's middle sign, b × a, the parallelogram for the triangle, d's
    sign, a normal's lost minus signs, a distance not divided by |n|, d left out and a plane's equation not
    rescaled are named. The piece *Vectors: find the rules by moving the tip* (Insert → Geometry → coordinates,
    grades 10–12): the tip is dragged about a grid (or pressed into place, or moved by the arrow keys) while |v|
    meets √(x² + y²), tan θ meets y ÷ x, a + b is added part by part with |a + b| beside |a| + |b|, and v ÷ |v|
    stays 1 long; each rule is said only after the tip has been moved and the right tile tapped
  - Triangle inequality (AoPS Introduction to Geometry ch. 10): which of four sets of lengths makes a triangle (one
    lies flat, a + b = c, named); the third side's range as an inequality (the ends included, or the short end left
    out, named) or how many whole lengths it can be; an isosceles triangle's perimeter when only one way closes, and
    the largest angle, opposite the longest side (an angle beside it named)
  - Power of a point (AoPS Introduction to Geometry ch. 13): two crossing chords, two secants from a point, and a
    tangent with a secant, each a missing length on a figure from the circle theorems tool (chord parts added, a
    secant's inside part used for the whole, the whole secant given for its part, and PT² for PT, named)
  - Arcs, sectors and radians (Think Mathematics 3B ch. 8, AoPS Introduction to Geometry ch. 11): the arc length,
    area and perimeter of a sector with its angle in degrees; degrees to radians and back, s = rθ and A = ½r²θ; the
    angle at the centre from an arc, the radius from a sector's area, and the area of a segment. The sector's angle is
    drawn to scale, and the worked solution of a segment marks the triangle taken away
  - Direct and inverse proportion (Think Mathematics workbook 2A ch. 7, AoPS Prealgebra ch. 7): word problems
    (books and the stack's height, workers and days, speed and time) through the amount for one or the product that
    stays the same; y = kx and y = k/x from a pair of values, from a table that shows which it is, or from a graph
    through the origin or a curve; y in proportion to x², x³, √x or 1/x², x back from y, and y's factor when x is scaled
    Also (#708): whether a table is proportional (each y the same amount more than x named) and which proportion gives
    a cost (the second ratio upside down named); whether a graph is (a straight line that misses (0, 0) named), k from
    an equation such as 3y = 12x (the number with x named) or from a table (x ÷ y named), what a point on a cost graph
    means and which point lies on y = kx (the point read backwards named); then, a new setting, two phone plans, one
    as an equation and one as a table, compared by their k, and what k means in y = 3.5x (how many kg one lari buys
    named)
  - Algebraic fractions (Think Mathematics workbook 2A ch. 6): simplify by factorising; add, subtract, multiply and
    divide over linear bottoms, then over quadratic ones factorised first. The answer is typed as one fraction and
    checked by value; one not cut down, or still two fractions, is sent back
  - Formulae: substitute into v = u + at, s = ut + ½at², A = ½(a + b)h or F = 9C/5 + 32; make a letter the subject in
    one step, in two (undone in reverse order), or when it is squared, under a root, or appears twice (hx = kx + c).
    The answer is an expression in the formula's other letters, checked at many values of them
  - Graph stories: a walk from home told in parts (walks away slowly, runs away, stops, walks or runs back) and four
    graphs of the distance from home against the time to pick from, by letter — walking only, then walking and running,
    then four parts. A graph with a stop and a walk mixed up, or with walking and running the wrong way round, is
    named; the worked solution numbers the parts on the right graph
  - One stroke (Euler): how many vertices of a graph have an odd degree, on six vertices then nine, then which of four
    graphs can be drawn in one stroke, picked by letter. The even vertices counted, and a graph with more than two odd
    vertices picked, are named; the worked solution fills in the odd vertices, or numbers the stroke edge by edge
  - Colouring graphs: the fewest colours for the vertices so no edge joins two alike — a grid's graph (two), then
    graphs with triangles (three), then three or four. The edges at the busiest vertex plus one, and two colours for a
    graph with an odd loop, are named; the worked solution colours the graph
  - Shortest route: places joined by roads of different lengths and the length of the shortest route between two of
    them, on six, nine (where a detour always pays) and twelve places. The route with the fewest roads, and the one that
    takes the shortest road from each place in turn, are named; the worked solution draws the route and adds it up
  - Connecting towns: the least total cost of roads joining every town (a minimum spanning tree), on six, nine and
    twelve towns, every cost different. The n − 1 cheapest roads taken though they make a loop is named; the worked
    solution draws the cheapest network and adds it up
  - Plus or minus (parity): which of four totals can ±1 ±2 … ±n make, for n up to 5, 9 and 14 (negative totals on
    hard)? A total of the wrong parity, and one of the right parity but beyond 1 + … + n, are named; the working
    shows the sum, the even difference and the signs that do it
  - Swaps to sort (a monovariant): how many swaps of neighbours that are out of order put 4, 5 or 7 numbers in order?
    Exactly the pairs out of order. Counting only the neighbours out of order at the start, or the numbers out of
    place, is named; the working counts, for each number, the smaller ones after it
  - Probability and statistics, past school (H2 Mathematics, grades 11–12): the expected value and variance of a small
    distribution and Var(aX + b); conditional probability from a table of counts, the total probability of a positive
    test and Bayes' rule for P(D | +); binomial probabilities, P(X = k) and P(X ≤ k), and normal ones; the covariance
    and the correlation coefficient of a few pairs, and the covariance from a joint table (university); and a
    hypothesis test, the decision from a p-value (picked: reject H₀ or not), the z statistic and the p-value. Half the questions are Khan's: what a P-value suggests, writing H₀ and H₁, a P-value from simulations, the conditions for a t test, P-values of z and t tests and conclusions in context; χ² tests add expected counts, their conditions, P-values and conclusions. Confidence intervals add their conditions, z* and t*, sample sizes for a margin of error and whether an interval supports a claim; sampling distributions add statistics and parameters, unbiased estimators and the spread and shape of p̂ and of differences; two-sample inference adds the conditions, the interval and the pooled z test for two proportions. Worked by
    the Random variables, Statistics (tree, distributions) and Inference tools
  - Linear algebra, past school (university, except where noted): projections (the scalar and vector projection of
    a on b, and the foot of the perpendicular from a point to a line in 3D, as in H2 Mathematics), matrix products (2 × 2
    by 2 × 2, as in O-Level; AᵀB; a and b with A² = aA + bI), determinants (2 × 2, 3 × 3) and the inverse of a 2 × 2,
    systems and rank (three equations in three unknowns, the rank of a 3 × 4 matrix, the k at which a system stops
    having exactly one solution) and eigenvalues (of a 2 × 2, an eigenvector for a given eigenvalue, and the other two
    eigenvalues of a 3 × 3 from its trace and determinant). Matrices are built so every answer is a whole number or a
    small fraction; the worked solution is the Matrices tool's (elimination, cofactors, the eigenspaces) or the Vectors
    tool's
  - Machine learning (university): gradient descent (one step and two steps on a quadratic, and what a learning
    rate does on ax², picked: close in steadily, zig-zag in or zig-zag away), backpropagation (one node of a graph,
    the squared error (wx + b − y)², and a ReLU that can be off), softmax (a class's probability, the cross-entropy
    loss and its gradient p − y), overfitting (which of three models over- or underfits, the polynomial degree to
    choose, when early stopping stops), precision and recall (from a confusion matrix, F1, and at a threshold) and
    clustering (a k-nearest-neighbours vote and a k-means step and its sum of squares, on a drawn grid). Stepping up
    the slope, the missing 2 of u², a gradient through an off ReLU, p for p − 1, the degree with the lowest training
    error, the best epoch for the stopping one and precision for recall are named
  - Proofs (Velleman, *How to Prove It*; Hammack, *Book of Proof*), with answer kinds any skill can use to check
    reasoning: put a short proof's lines in order by tapping their letters (one line looks right but doesn't follow,
    named if used) or pick the reason for a marked line (the definition of even, algebra, supposing the opposite …);
    then the same with a proof by contradiction (√2) or the contrapositive, or the first wrong line of a faulty proof
    (2 = 1 by dividing by zero, −2 = 2 by a square root, examples taken for a proof, an inequality divided by a
    negative; the later line that is wrong only because of it named); then a counterexample to a claim, typed as a
    whole number, a pair, a number or a 2 × 2 matrix and tested by the claim's own rule, so any counterexample is
    right (n² + n + 41 at 40 or 41, 2ᵖ − 1 at 11, A² = 0 with A ≠ 0), or a claim decided true, or false with its
    counterexample ("false: 40"). An example the claim fits, offered as a counterexample, is named; one it isn't
    about is sent back
  - Logic and proof, the first course of a maths degree (Velleman; Hammack; Halmos, *Naive Set Theory*), seven
    skills: logic (a statement's value at one row, its whole truth-table column typed as 1s and 0s, the statement
    that means the same: contrapositive not converse, De Morgan, the negation of "if … then"), quantifiers ("for
    all" and "there is" checked on a small set, the negation of ∀x ∃y, a statement whose quantifier order matters,
    the negation of the ε–N and ε–δ definitions), sets (a Venn diagram read, |A ∪ B|, |A × B|, |P(A)|, three sets),
    functions (injective, surjective, bijective from arrows or a rule such as eˣ on ℝ, then (f ∘ g)(k) and f⁻¹(y)),
    relations (reflexive, symmetric or transitive from arrows, an equivalence class mod m, the minimal or maximal
    elements of a Hasse diagram under divides), proof by induction (the lines of a sum, divisibility or inequality
    proof in order, a line's reason, the first wrong line of all horses one colour, no base case, a wrong base case)
    and countable or not (the uncountable set among countable ones, places in the listings of ℤ and of the pairs,
    the first digits of Cantor's diagonal sequence). Each has its named slips: an "if … then" with a false first
    part taken as false, "or" taken as one but not both, the converse, a kept quantifier, union and intersection
    swapped, the overlap counted twice, 2n subsets, (g ∘ f) for (f ∘ g), 1/f for f⁻¹, the smallest for every
    minimal element, ℚ taken for uncountable, the diagonal left unchanged
  - Single-variable calculus, the second course of a maths degree (Stewart; Spivak; Apostol), eight skills:
    limits (0/0 cancelled by factorising, ratios of polynomials at infinity, the limits that give e, L'Hôpital, a
    limit whose two sides disagree; since #744 also sums, products and compositions of limits, trigonometric limits, a
    table chosen to estimate a limit, conjugates, trigonometric identities, infinite limits, roots and sine at infinity,
    the next step after 0/0, L'Hôpital for ∞/∞ and, in a new setting, salt water in a tank and a medicine in the
    blood in the long run), implicit differentiation (dy/dx at a point of a circle or of a curve with an
    xy term, a related rate: a sliding ladder or a spreading ripple; since #745 also the derivative of an inverse
    function from values of f, the derivatives of arcsin, arccos and arctan of kx, and the second derivative of a circle;
    since #747 related rates: a rectangle's area with two rates, an equation differentiated in t, the tangent line to
    an implicit curve, two cars from a crossroads, which expression is dQ/dt and which equation links the quantities,
    a filling cone, a child's shadow under a lamp and a balloon, with twenty slips named, among them one product-rule
    term only, a rate dropped, the normal for the tangent, the distance growing at the sum of the speeds and the
    cone's top radius for the water's. The piece *Sliding ladder: how fast does the top fall?* (Insert → Calculus,
    grades 12–13): drag the foot of a ladder to where its top slides down at 3/4 or 4/3 of the foot's speed, with
    faint ladders at equal steps showing the drops grow; then the speed is hidden and x and y must do, and the end
    states dy/dt = −(x/y)·dx/dt), techniques of integration (a substitution, by parts, partial fractions or a squared
    sine, typed as an antiderivative and judged up to its constant; since #748 also which u a substitution needs, a
    definite integral by substitution, also of an exponential, with the limits left in x named, dividing first, a
    definite integral by parts, completing the square for an arctangent and which trigonometric substitution fits),
    improper integrals (∫ 1/xᵖ converges or not at infinity and at 0, their values, ∫ 1/(1 + x²) to π), area, volume
    and arc length (between a parabola and a line, a solid of revolution as a multiple of π, curves whose length is an
    integral done by hand; since #749 also an area integrated in y, a region whose top edge changes from a parabola to
    a line, two curves that cross three times, solids of square, semicircle or triangle cross-sections, a washer about
    the x-axis, a disc or washer about another line, and in new settings what an integral of a rate means and how much
    leaks from a tank; the right minus the left curve swapped, the loops cancelled, π for squares and a washer's radii
    subtracted before squaring among the 21 slips named), Taylor series
    (four Maclaurin coefficients, a value approximated to 3 places, a coefficient about a ≠ 0), power series (a
    radius, an interval with each end tried) and convergence tests (geometric and p-series, which test settles a
    series, absolute or conditional; since #751 also a term from its partial sums, the sum from S_n, what the
    integral test and a comparison settle, the error after N terms of an alternating series, coefficients of
    geometric series and of their derivatives and integrals, and f⁽ᵏ⁾(0) read from a series, with Σ notation and a
    bouncing ball in series; partial sums close in on a line the learner drags in the partial-sums piece, until the
    sum a/(1 − r) is found with only three bars drawn). Every integral is made from its answer, so each is right by construction.
    The named slips: 0/0 read as 0, the constant terms used at infinity, 1^∞ taken as 1, the chain factor left out of L'Hôpital, one side taken for both, the product
    rule dropped on xy, both ends of a ladder at one speed, dr/dt left out, the inner factor of a substitution not divided out, the sign of by parts, the cover-up values
    swapped, the p-test backwards or used at 0, the area under one curve, π left out, the integral squared, the
    1 + left out of an arc, k! left out, the series about 0, the radius inverted, the ends guessed, terms tending
    to 0 taken as enough, the ratio test at 1, conditional taken as absolute
  - Multivariable and vector calculus (OpenStax Calculus Volume 3; Marsden and Tromba; Colley), seven skills in
    calculus: partial derivatives (a gradient at a point, a directional derivative towards a vector that is not of
    length 1, a tangent plane z = ax + by + c), the chain rule (dz/dt, the Jacobian matrix at a point, ∂z/∂s),
    extrema (the critical point of a quadratic, min, max, saddle or undecided by D = fₓₓf_yy − fₓᵧ², the largest value
    under a constraint by Lagrange multipliers), double integrals (over a rectangle, over a triangle, one that needs
    its order reversed), polar, cylindrical and spherical coordinates (a disc, the volume under a paraboloid, a
    ball), line integrals (conservative or not, the work of a gradient field, ∫ F · dr along (t, tᵐ)) and the
    theorems of Green, Gauss and Stokes. The named slips: a term in the other letter taken as 0, the gradient's parts
    swapped, ∇f · v not divided by |v|, c taken as f(a, b), a term of the chain rule left out, the Jacobian
    transposed, the t-derivatives for the s-derivatives, the sign of fₓₓ read before D, max and min swapped, λ for the
    value, the smallest value, the other width left out, the inner limit taken as constant, the r of dA, the sin φ or
    ρ² of dV, the wrong partials compared, only φ at the end, r′(t) left out, Green's order swapped, the surface area
    for the volume, a sign in the curl. Since #753 also the arrow along ∇f picked from a picture of level lines, a
    mixed second partial, the Hessian matrix and the Jacobian determinant at a point, a triple integral over a box,
    the bounds of the region between a parabola and a line, the area of a plane above a rectangle, the area element
    of a linear change of variables, an integral over a parallelogram that becomes a rectangle in u and v, the
    integral of a function along a segment by arc length, the normal (flux) form of Green's theorem, Green's theorem
    round a clockwise boundary, and a curve to call simple and closed, closed but not simple, or not closed; and an
    eighth skill, divergence and curl: the sign of the divergence and the turn of a paddle wheel read off a picture of
    a plane field, ∇ · F as an expression, the curl in 2D and 3D at a point and the Laplacian at a point
  - Ordinary differential equations (Boyce and DiPrima; Lebl, Notes on Diffy Qs; Trench; Strogatz), five skills in
    calculus: first-order equations (a separable y′ = kxⁿy with an initial value, a linear y′ + ay = g(x) by an
    integrating factor, the potential ψ of an exact equation), second-order equations with constant coefficients
    (two whole roots, a repeated root or complex roots fitted to y(0) and y′(0), a particular solution by
    undetermined coefficients), linear systems x′ = Ax (the eigenvalues, node, saddle, spiral or centre from the
    trace and determinant, x₁(t) of an initial value problem), the Laplace transform (a transform, an inverse by
    partial fractions, an initial value problem through Y(s)) and equilibria (every equilibrium of y′ = f(y), stable,
    unstable or semi-stable, the Jacobian of a competition system). Since #752 also the equation a story says
    (growth, cooling, a rumour), which equation separates, an implicit solution y² = x² + C, where a solution blows
    up, the wrong line in a worked solution, homogeneous equations by y = vx, Newton's law of cooling for a cup of
    tea, forcing by sines and cosines, a quadratic or a sum, a forced spring's steady motion, the e^(at) shift, the
    unit step and the Dirac delta, convolution and its transform, and equations with a step, an impulse or the
    convolution theorem. Answers are typed in x, t or s and compared by
    value. The named slips: the constant added after taking e^, e^(−ax) as the integrating factor, the shared terms
    of ψ counted twice, the roots with the wrong sign, the x·e^(rx) solution or the e^(αx) left out, only the qy term
    matched, the diagonal taken for the eigenvalues, stability the wrong way round, a saddle or a spiral called a
    node, x(0) used as the coefficients, 1/(s + b) for e^(bt), the n! of tⁿ, sine and cosine swapped, the initial
    values left out of ℒ{y′}, the roots' signs flipped, y = 0 lost by dividing, a double root not called
    semi-stable, the Jacobian transposed or taken at the origin
  - Real analysis (Abbott; Lebl, Basic Analysis; Bartle and Sherbert; Rudin), six skills in calculus: suprema and
    infima (sup and inf of a set given by a rule, whether they are a max and a min, the first element within ε of
    the sup), limits of sequences (the N of the ε–N definition, the limit of a monotone recursive sequence from its
    fixed point, every subsequential limit), continuity by ε and δ (the largest δ for a line, the δ of the proof that
    x² is continuous, uniformly continuous or not), the mean value theorem (the c it promises, the largest or
    smallest f(b) from bounds on f′, Lagrange's bound on a Maclaurin remainder), the Riemann integral (an upper or
    lower Darboux sum, how many parts bring U − L below ε, integrable or not) and uniform convergence (a pointwise
    limit, the sup norm ‖fₙ‖, uniform or only pointwise). The named slips: sup and inf swapped, the first term taken
    for both bounds, a bound taken as attained, the limit taken for a bound, the N where the distance only equals
    ε, the square root or the shift forgotten, the negative fixed point, L on the wrong side, the average taken as
    a limit, the zero subsequence missed, ε times the slope, |x + a| bounded by 2|a|, the 1 left out of the minimum,
    continuous taken for uniformly continuous and an open domain taken to rule it out, the slope or the midpoint
    taken for c, the other bound on f′, the interval's length forgotten, the factorial or the power of the
    remainder, the other Darboux sum, the width left out, a jump taken to rule out the integral, bounded taken to
    be enough, an improper integral for a Riemann one, the value across the jump, the sup at the endpoint,
    pointwise or a continuous limit taken for uniform, the sup not worked out
  - Group theory (Pinter, A Book of Abstract Algebra; Judson, Abstract Algebra: Theory and Applications; Gallian),
    five skills in algebra: groups (an inverse in ℤₙ or U(n), the order of a dihedral group, the identity and inverses
    of a made-up operation, whether a set with an operation is a group and which axiom fails first), orders of
    elements (in ℤₙ and in U(n), the number of generators of ℤₙ, the order of a pair in ℤₘ × ℤₙ), subgroups and
    cosets (the index by Lagrange, the orders a subgroup may have, a cyclic subgroup ⟨a⟩, a coset a + H, the number of
    cosets), permutations (the order from cycles or two-line notation, στ written as where 1, 2, …, n go, even or odd,
    how many k-cycles Sₙ has) and homomorphisms (|ker φ| or |φ(G)| by the first isomorphism theorem, φ(a) and the
    kernel of a map ℤₘ → ℤₙ, the order of a coset in ℤₙ/H, normal or not). Sets of elements are typed with ;. The
    named slips: a number left unreduced mod n, the inverse of the other operation, 1/a in U(n), the rotations only,
    the usual identity or inverse, an unchecked axiom, the element, the group's size or the gcd taken for the order,
    the additive order in U(n), every non-zero element or the primes as generators, the product for the lcm,
    |G| − |H|, 1 and |G| left out, 0 left out, the multiples without going round, H for its coset, the size of ⟨a⟩ for
    the number of cosets, the sum of the cycle lengths, σ applied first, a k-cycle counted as k transpositions, every
    starting point of a cycle counted, a subtraction for the isomorphism theorem, the image for the kernel, the order
    in ℤₙ for the order in the quotient, a subgroup taken to be normal or a normal one missed
  - Rings and fields (Pinter, A Book of Abstract Algebra; Judson; Gallian; Stewart, Galois Theory), five skills in
    algebra after homomorphisms: rings (the units or zero divisors of ℤₙ, field, integral domain or neither, the
    generator of a sum, intersection or product of ideals of ℤ, the size of ℤₚ[x]/(f)), polynomial rings (the
    remainder on division by x − a in ℤₚ[x], the prime for Eisenstein's criterion, irreducible over ℤₚ or not),
    field extensions (a degree by the tower law, the minimal polynomial of c + √d, √a + √b or ∛a + c, the inverse of
    a + b√d), finite fields (an inverse or a power in GF(p), the order of GF(pⁿ)'s multiplicative group, its
    generators, its subfields, a product in ℤₚ[x]/(f)) and Galois groups (the order for a splitting field, which
    group, the discriminant of x³ + px + q and the cubic's group from it). Polynomials are typed as x^2 + 8x + 9,
    surds as 3sqrt(2), groups as Z4 or Z2 x Z2. The named slips: units and zero divisors swapped, 0 counted as a zero
    divisor, a domain called a field, a field's inverses or a zero divisor missed, gcd and lcm swapped, intersection
    and product mixed, generators added, p times the degree, f(−a), the square of the prime ignored, a root missed, a
    quartic with no root called irreducible, degrees added, a dependent root counted, the minimal polynomial's sign or
    constant, the cross term dropped, the norm not divided, no conjugate, −a for a⁻¹, the exponent mod p, the field's
    size for its group, every element a generator, every m ≤ n a subfield, xⁿ or the coefficients not reduced, the
    polynomial's degree or p for the group's order, the Klein group or the Frobenius group called the other one, the
    complex roots ignored, every permutation assumed, the discriminant's sign or 4 and 27 swapped, a square
    discriminant ignored, three real roots taken to make the group cyclic.
  - Number theory (Burton, Elementary Number Theory; Stein, Elementary Number Theory: Primes, Congruences, and
    Secrets; Niven, Zuckerman & Montgomery), six skills in number, taught after De Moivre beside group theory: the
    extended Euclidean algorithm (the gcd by Euclid, whether ax + by = c has integer solutions, the Bézout pair, the
    number of positive solutions), linear congruences (an inverse mod n, every solution of ax ≡ b (mod n), how many
    there are, the modulus left after cancelling), the Chinese remainder theorem (two or three coprime moduli, then
    moduli with a common factor, answered as x ≡ r (mod m)), Fermat, Euler and Wilson (φ(n), a huge power mod n, the
    number of primitive roots, (p − 1)! and (p − 2)! mod p), RSA (φ(n), a valid public exponent, the private key d,
    encrypting and decrypting with small primes) and quadratic residues (the residues mod p, the Legendre symbol by
    Euler's criterion and by quadratic reciprocity). The named slips: the last quotient for the gcd, a and b thought
    to need to be coprime, the gcd test left out, a sign slipped substituting back, x = 0 or y = 0 counted, the step
    b for b/d, one solution for d, the modulus not divided, the CRT without the inverses or with two congruences only,
    the product for the lcm, n − 1 or the powers left out in φ, the exponent reduced mod n or n − 1, φ(p) for
    φ(p − 1), every non-residue a primitive root, Wilson's sign, an e sharing a factor with φ(n), d mod n, m · e for
    mᵉ, the other key, the squares not reduced, 0 counted, a^(p − 1) for Euler's criterion, only perfect squares as
    residues, the reciprocity sign left out or put in.
  - Cryptography, an elective of the degree (Hoffstein, Pipher & Silverman, An Introduction to Mathematical
    Cryptography; Washington, Elliptic Curves: Number Theory and Cryptography), three skills in number taught after
    quadratic residues beside group theory: discrete logarithms (the order of g mod a prime, the discrete log of h to
    a primitive root, the Diffie–Hellman shared key), ElGamal (the public key, encrypting a message, decrypting a
    ciphertext or signing a message) and elliptic curves over ℤₚ (the number of points with O, P + Q by the chord,
    2P by the tangent, also as the shared point of an elliptic Diffie–Hellman). The named slips: p − 1 for the order,
    stopping at −1, the log the other way round or counted from 0, the two public keys multiplied or Alice's own,
    g·x or xᵍ for gˣ, the mask gᵏ or added, the mask not inverted or subtracted, the signature worked mod p or with k
    not inverted, O forgotten, one point for each x, the slope upside down, the third meet not reflected, a left out
    of the tangent.
  - Probability theory, the degree course after school statistics (Ross, A First Course in Probability; Grimmett &
    Welsh, Probability: An Introduction; Blitzstein & Hwang), five skills in probability & statistics: densities
    (the constant k that makes f a density, a probability from a uniform, power or exponential density, the mean),
    joint distributions (a marginal and a conditional from a joint table, the covariance, independent or not), moment
    generating functions (E(X) and Var(X) from M(t) of a binomial, Poisson, exponential or normal, the variance of
    aX ± bY, the parameter of a sum), the limit theorems (Var(X̄) and SD(X̄), the central limit theorem for a mean and
    for a sum, the normal approximation to a binomial with continuity correction, to three decimals) and Markov chains
    (a two-step transition probability, the distribution after one step, the stationary distribution, the mean return
    time; after the matrices). The named slips: k making the highest point 1 or not inverted, the interval's length
    alone, f(c) for F(c), 1 − e^(−λt) for e^(−λt), the density's value for a probability, the midpoint for the mean,
    ∫ f for ∫ x f, λ for 1/λ, one cell for a marginal, the joint probability undivided or divided by the other
    marginal, E(XY) alone or the subtraction turned round, independence from one cell, M(0) for M′(0), E(X²) for the
    variance, the variances subtracted or a and b not squared, the parameters multiplied, one value's spread for the
    mean's, n and √n swapped, σ for σ/√n, nσ for σ√n, the other tail, the continuity correction left out, pᵢⱼ squared,
    the column for the row, P times π₀ as a column, the stationary parts swapped or the stay-probabilities normalised,
    πᵢ for 1/πᵢ.
  - Stochastic processes, the first elective of the degree (Ross, Introduction to Probability Models; Grimmett &
    Stirzaker, Probability and Random Processes), three skills in probability & statistics after the Markov chains:
    random walks (P(Sₙ = k) as an exact fraction, the mean and variance of the position, the gambler's ruin with
    fair and biased bets, its chance of winning or going broke and the expected number of bets), the Poisson process
    (P(N(t) = k), the exponential gaps and their lack of memory, the time of the n-th event, a thinned process, which
    of two processes comes first and when) and Brownian motion (covariances and variances of B(s), B(t) and their
    combinations, a probability for a motion with drift, the reflection principle for the maximum or minimum). The
    named slips: the paths not counted, every step taken as up, n steps for C(n, k), the variance not times four, the
    win and ruin swapped, the distance to the nearer end for the length, the fair formula for biased bets, r = p/q,
    λ for λt, the factorial left out, the CDF for the tail, λ taken as the mean, the time already waited counted,
    λ/n for n/λ, the process not thinned, the rates' ratio for the share, the means added, the covariance multiplied
    or the larger time, the covariance dropped, t for √t, the drift ignored, the other tail, the reflection not
    doubled.
  - Financial mathematics, an elective of the degree (Shreve, Stochastic Calculus for Finance I: The Binomial Asset
    Pricing Model), three skills in probability & statistics after Brownian motion: interest and annuities (the
    amount compounded n times a year or continuously, a present value, the payment that repays a loan and the present
    value of an annuity, to the cent), the binomial model (the risk-neutral probability p̃ = (1 + r − d)/(u − d), the
    price of a one-period call or put with a real-world p that plays no part, the shares Δ₀ of the replicating
    portfolio, and whether a model has an arbitrage and which) and option pricing (two-period European calls and puts
    by backward induction, a put from a call by put–call parity, a two-period American put with early exercise, all
    exact fractions). The named slips: simple interest for compound, the rate not divided by n, the years not
    multiplied by n, yearly compounding for continuous, discounting forward, a simple discount, a loan with no
    interest, the sinking-fund payment, the payments undiscounted, the future value for the present, p̃ without the
    rate, the down chance, the price undiscounted, the real-world p, Δ₀ inverted or over S₀, the arbitrage the wrong
    way round or missed at a boundary, discounting once for two periods, the payoff of the average price, the strike
    undiscounted in parity, the sign of S₀ swapped, the European price for the American, the payoff now.
  - Loan amortisation (#455), after interest and annuities, on the finance and banking roadmaps: how much of this
    month's payment is interest and how much repays the loan, the balance after k payments, the total interest over
    a loan, and the payments it takes to clear a balance. The named slips: the yearly rate charged for a month, the
    whole payment taken as principal, the payments subtracted with no interest, the first month's interest charged
    every month, simple interest on the whole loan, the total paid taken for the interest, the interest left out of
    the count of payments, the count rounded down.
  - Net present value and IRR (#456), after interest and annuities, on the finance and banking roadmaps: what one
    payment years away is worth today, a project's NPV, whether to take it on by the sign of its NPV, and the
    internal rate of return of a two-year project. The named slips: growing the payment forward, discounting for
    one year only, adding the flows undiscounted, discounting every flow a year too many, the total return, and the
    total return spread over the two years.
  - Bonds and yield (#457), after interest and annuities, on the finance and banking roadmaps: a bond's coupon and
    current yield, its price at the market yield, whether it sells above, at or below its face value, and the yield
    to maturity of a one- or two-year bond. The named slips: the coupon taken on the price, the coupon rate given as
    the current yield, the face value left undiscounted, the coupon rate used to discount, premium and discount
    swapped, and the current yield or the coupon rate given as the yield to maturity.
  - Inflation and real rates (#458), in the number area after percentages and rates, on the finance and banking
    roadmaps: a price after a year of inflation, inflation as a percentage change, the exact real rate
    (1 + i)/(1 + π) − 1, what a later amount is worth in today's prices, and the inflation that wipes out a taxed
    deposit's interest. The named slips: the increase alone, the change divided by the new price, the change in money,
    the real rate the wrong way round, the rough i − π, inflation taken off simply, the amount grown instead of
    shrunk, and the tax forgotten.
  - Currency conversion (#459), in the number area after money and rates, on the banking roadmap: changing an amount
    at a rate in lari, a bank's buying and selling rates, a cross rate of the euro in dollars, the lari lost on a
    round trip through the bank, and the rate without a fee that matches one with a fee. The named slips:
    multiplying where it should divide and the other way round, the bank's other rate, the cross rate upside down,
    the spread taken on the amount, and the fee added.
  - Discrete mathematics past the school counting puzzles (Rosen, Discrete Mathematics and Its Applications; Levin,
    Discrete Mathematics: An Open Introduction; Wilf, generatingfunctionology; Wilson, Introduction to Graph Theory),
    five skills in probability & statistics after the logic course: linear recurrences (a term of aₙ = p aₙ₋₁ +
    q aₙ₋₂, the roots of the characteristic equation, A and B in the closed form A r₁ⁿ + B r₂ⁿ), generating functions
    (choices with repeats as a coefficient of 1/(1 − x)ᵐ, bounded solutions of x₁ + x₂ + x₃ = n, the coefficient of xⁿ
    in 1/((1 − ax)(1 − bx))), inclusion–exclusion (|A ∪ B ∪ C|, the numbers up to N divisible by one or none of two or
    three divisors, derangements and permutations with exactly k fixed points), the pigeonhole principle (socks and
    birth months, the fullest box ⌈N/m⌉, pairs summing to 2n + 1 and differences divisible by k) and graph theory (edges
    from a degree sequence, the edges of a tree or Kₙ, Euler circuits in Kₙ and Kₘ,ₙ, faces by Euler's formula, the
    perfect matchings of K₂ₙ). The named slips: the term before, the roots' signs flipped, A and B swapped, the
    binomial one place off or repeats ignored, the upper bounds left out, the two series added, the triple overlap left
    out or no overlaps subtracted, the complement not taken, n!/2 for Dₙ, the others not deranged, the + 1 left out,
    the floor for the ceiling, the degree sum not halved, n edges in a tree, n(n − 1) for Kₙ, odd degrees ignored, the
    outer face forgotten, the pairs ordered.
  - Growth rates and big-O (#460), after logarithms and linear recurrences, on the software engineer roadmap's
    algorithms stage and the algorithms and interviews roadmap's search stage: the fastest-growing of four functions,
    the steps of two nested loops, the order of a loop (two in a row, a halving loop, a halving loop inside a loop),
    the order of T(n) = aT(n/b) + nᵈ by comparing a with bᵈ, and the seconds nᵏ steps take at 10ᴿ a second. The
    named slips: a big power over an exponential, a constant kept, the triangle counted as the square, nested loops
    added, loops in a row multiplied, log n taken as n, the log factor dropped or added, only the top level's work,
    and the powers added instead of multiplied.
  - Logic and set theory, an elective of the degree (Enderton, A Mathematical Introduction to Logic; Elements of Set
    Theory), three skills in probability & statistics after graph theory: normal forms (the rows of P, Q, R that make a
    statement true; the terms of its full DNF or the clauses of its full CNF; tautology, satisfiable or unsatisfiable,
    and the resolvent of two clauses), structures (the x in {1, …, n} for which ∀y R(x, y) or ∃y R(x, y) holds for a
    relation given by a rule; the free variables of a formula; the relations on an n-element set that satisfy
    reflexivity, irreflexivity or symmetry) and ordinal arithmetic (α + β and α · β below ω^ω, picked from four; a
    cardinal among ℵ₀, 𝔠 and 2^𝔠; the axiom of ZFC that gives a set). The named slips: a false first part making
    “if … then” false, “or” read as one but not both, the DNF and CNF swapped, the resolvent joined with “and”, the
    variable resolved on kept, satisfiable called a tautology, ∀ for ∃, R's arguments swapped, a variable bound once
    taken as bound everywhere, every quantified variable counted free, all 2^(n²) relations counted, the off-diagonal
    pairs taken in order, the diagonal forgotten, the sum or the product the other way round, a product taken for a
    power, ℵ₀^ℵ₀ kept countable, 𝔠^ℵ₀ taken past 𝔠, Replacement for Separation and the other way round.
  - Complex analysis (Needham, Visual Complex Analysis; Brown & Churchill, Complex Variables and Applications; Stein &
    Shakarchi, Complex Analysis), four skills in calculus after uniform convergence: analytic functions (the k that
    makes u + iv satisfy the Cauchy–Riemann equations, f′(z₀) = uₓ − i u_y from u alone, a harmonic conjugate at a
    point), contour integrals (a polynomial between two points by its antiderivative, Cauchy's theorem round a circle
    with poles inside and out, Cauchy's integral formula for f(z)/(z − a)ⁿ⁺¹), Laurent series (removable, a pole of
    which order or essential, the coefficient of z⁻¹ of e^{az}/zᵐ, sin(az)/z⁴ or cos(az)/zᵐ, a coefficient of
    1/((z − a)(z − b)) on the annulus between its poles) and the residue theorem (residues at simple and double
    poles, real integrals over the line or round the unit circle). Answers with π are typed as pi: 2πi is 2pi i. The
    named slips: the second Cauchy–Riemann sign lost, + i u_y, −v, the ends swapped, the power not divided, the pole
    outside counted, 2πi left off, f(a) for the derivative, n! left out, the numerator's zero ignored, an essential
    singularity called a pole, the next term, n! dropped, 1/(z − a) expanded in powers of z, the partial fractions'
    sign, 1/(b − a), the numerator dropped, no derivative at a double pole, πi for 2πi, every pole counted.
  - Metric spaces and topology (Sutherland, Introduction to Metric and Topological Spaces; Munkres, Topology; Abbott,
    Understanding Analysis), five skills in geometry after projections, on the calculus stage since they build on
    limits and ε–δ: metric spaces (a distance in d₁, d₂ or d∞, whether a rule is a metric and which axiom fails, the
    shape or area of a ball), open and closed sets (open, closed, both or neither; the interior or closure typed as an
    interval such as (1, 3] or [−2, 4); the boundary points), compactness (by Heine–Borel, the limits of a sequence's
    convergent subsequences, the smallest subcover of [a, b], where a nested open cover first covers a set, the
    maximum on a closed interval), connectedness (connected or not, the number of components of a subset of ℝ or the
    plane, path-connected, connected only or not connected) and topological spaces (whether a collection on {a, b, c}
    is a topology and which axiom fails, the size of the topology a subbasis generates, whether a map between finite
    spaces is continuous, whether two spaces are homeomorphic). The named slips: another metric's distance, a metric
    rejected, the identity, symmetry or triangle inequality not checked, the d₁ and d∞ balls swapped, the discrete
    ball's radius, not open taken to mean closed, ℝ and ∅ not seen to be both, a limit point missed, an unbounded set
    called not closed, the end points kept in the interior, limit points left out of the closure, a gap or isolated
    point left off the boundary, bounded or closed taken to be enough, the fencepost in a subcover, a subsequence
    limit missed, an open end taken to be covered, the ends alone tried for a maximum, a missing point ignored, a
    union of touching pieces called disconnected, a dense set called connected, the plane split by points, touching
    pieces counted apart, n points removed giving n pieces, the topologist's sine curve called path-connected, tangent
    open discs joined, a countable set taken to cut the plane, ∅ or X missing, unions or intersections not checked, a
    subbasis taken as the topology, intersections skipped, images checked for preimages, boundedness taken as
    topological, a cut point ignored.
  - Geometry (Pressley, Elementary Differential Geometry; do Carmo, Differential Geometry of Curves and Surfaces;
    Greenberg, Euclidean and Non-Euclidean Geometries; Coxeter, Projective Geometry), four skills in geometry after
    topological spaces: curves and surfaces sit on the calculus stage, since they need derivatives and integrals.
    Curves (the speed of a plane curve, the length of a helix, the curvature of y = ax², the curvature and torsion of
    a helix and of the twisted cubic (at, bt², ct³)), surfaces (the tangent plane of a quadric graph, E, F or G of
    its first fundamental form, the area element, the Gaussian curvature at the origin), non-Euclidean geometry (how
    a triangle's angle sum compares with π on a sphere, in the plane and in the hyperbolic plane, how many parallels
    there are, Girard's theorem, the area of a hyperbolic triangle or a regular spherical polygon, where a regular
    tiling {p, q} lives, the area of a hyperbolic tile) and projective geometry (a point from homogeneous
    coordinates, where two lines meet by the cross product, the cross-ratio, the harmonic conjugate, the image under
    a projective map of the line). The named slips: the speed not rooted or taken from the position, the helix's
    climb dropped, y″ taken as the curvature or (1 + y′²) not raised to 3/2, the helix's curvature taken as 1/a,
    curvature and torsion swapped, |r′ × r″| not divided by |r′|³ or by its square, the torsion's denominator not
    squared, the tangent plane's constant not shifted or its sign slipped, f_y for f_x, the 1 left out of E or put
    into F, the area element not rooted or without its 1, the Gaussian denominator not squared, f_xy² added, the
    Hessian read off the coefficients, the sphere and the hyperbolic plane swapped, π not subtracted, R² left out,
    the defect's sign flipped, a polygon treated as a triangle, a tile's angle taken as π/q, homogeneous coordinates
    not divided or divided the wrong way, a cross-product sign slip, the cross-ratio upside down or its pairs swapped,
    the midpoint or C's reflection for the harmonic conjugate, a projective map extrapolated as if linear.
  - Optimisation (Vanderbei, Linear Programming: Foundations and Extensions; Hillier & Lieberman, Introduction to
    Operations Research; Boyd & Vandenberghe, Convex Optimization), three skills in algebra taught on the
    optimisation stage before gradient descent: linear programming (is a point feasible, z where two constraint
    lines meet, the largest profit of a workshop or a programme in two variables by its corners, the least cost
    over an unbounded region), the simplex method (which variable enters, which leaves by the ratio test, z or a
    row's right-hand side after a pivot, a shadow price from the dual) and convex optimisation (is a function convex,
    concave or neither, is a set convex, the Hessian test for ax² + bxy + cy², the largest b that keeps it convex,
    the KKT multiplier and the least squared distance to a half-plane). The named slips: a point on a line called
    infeasible, one constraint checked, x and y swapped, the meet of the lines missed, an intercept outside the
    region, 0 at the infeasible origin, the largest corner for a minimum, the smallest gain entering, the largest
    ratio or a negative entry in the ratio test, b not divided by the pivot, the wrong row, the pivot row not scaled
    or added, the dual not transposed, z_max for a shadow price, convex and concave swapped, a corner taken to spoil
    convexity, an inflection ignored, a circle or ring taken for a disc, a union taken to be convex, the regions
    above and below a graph swapped, the diagonal alone, the Hessian not doubled, the bound not rooted, the
    multiplier halved, complementary slackness ignored, the constraint ignored, λ² not halved.
  - Game theory, an elective of the degree (Osborne, An Introduction to Game Theory; Luce & Raiffa, Games and
    Decisions), three skills in algebra taught on the optimisation stage after convex optimisation: games in normal
    form (a best response, the one pure Nash equilibrium of a 2 × 3 game, the cell left by iterated removal of
    strictly dominated strategies), mixed equilibria and zero-sum games (the value at a saddle point, the optimal
    mix and the value of a 2 × 2 zero-sum game, a player's mixing probability in a 2 × 2 game with no pure
    equilibrium) and backward induction (a player's payoff in the subgame-perfect equilibrium of a two- or three-move
    game tree, the leader's and follower's outputs and the price in the Stackelberg duopoly). The named slips: the
    other player's payoffs read, the largest payoff anywhere, the cell with the largest total, only one player best
    responding, Row's own best cell, the smallest row maximum or largest column minimum, the mix from one's own
    payoffs, p and 1 − p swapped, a half-and-half mix, the pure maximin for the value, the opponent taken to help or
    to hurt, the Cournot output for Stackelberg, the follower's reaction not halved.
  - Mathematical statistics (Wackerly, Mendenhall & Scheaffer, Mathematical Statistics with Applications; OpenIntro
    Statistics; Wasserman, All of Statistics; Casella & Berger, Statistical Inference), six skills in data after the
    limit theorems: estimators (the bias of a scaled sum or of the variance with divisor n, the mean squared error of
    a weighted sum of two draws, consistent or not), maximum likelihood (a Bernoulli p, a Poisson λ, an exponential
    rate, a geometric p, a normal variance, a uniform end point), least-squares regression (the slope and intercept
    from summary statistics or a table of points, a residual, R² and the adjusted R²), χ² tests (an expected count
    under independence, the degrees of freedom, the goodness-of-fit and independence statistics), one-way ANOVA (the
    between- and within-groups degrees of freedom, the between-groups sum of squares, the F statistic) and Bayesian
    inference (which coin after some tosses, the beta–binomial posterior mean, normal–normal and gamma–Poisson
    updating). The named slips: the bias's sign flipped, E(θ̂) for the bias, the divisor-n variance called unbiased,
    the weights or the bias not squared, unbiased taken for consistent and biased for inconsistent, the failures
    counted, the sum not divided, the rate inverted, n − 1 for n, the method of moments for the uniform, s_x and s_y
    swapped, the intercept's sign, ŷ − y, SSE/SST for R², R² for the adjusted R², N spread evenly over the cells, k
    for k − 1, rc − 1 for (r − 1)(c − 1), divided by O or not divided, the degrees of freedom swapped or N − 1, the
    group sizes left out, the unweighted grand mean, sums of squares for mean squares, F upside down, the posterior
    not normalised, the prior ignored, successes and failures swapped, the means not weighted by their precisions, the
    rate not updated.
  - Numerical analysis (Burden & Faires, Numerical Analysis; Süli & Mayers, An Introduction to Numerical Analysis),
    five skills: rounding error and conditioning (the absolute and relative error of a rounding, the relative
    condition number |x f′/f| of x − a, x² − a² and 1/(a − x) near a, the condition number κ∞ of a 2 × 2 matrix),
    polynomial interpolation (a Lagrange basis polynomial or the interpolating quadratic at a point, the second divided
    difference, the error bound M·|Π(x − xᵢ)|/(n + 1)!), numerical methods for ODEs (one Euler, Heun or classical RK4
    step, how the global error of a method of order p shrinks when the step is cut), orders of convergence (bisection
    steps for 10⁻ᵏ, Newton's linear rate (m − 1)/m at a root of multiplicity m, the rate of a fixed-point iteration and
    whether it converges) in calculus after topological spaces, and LU and iterative solvers (an entry of a Doolittle
    factorisation, one Jacobi or Gauss–Seidel sweep, the Gauss–Seidel spectral radius of a 2 × 2 system, Jacobi
    convergence without diagonal dominance) on the linear stage after the SVD. The named slips: the error's sign kept,
    divided by p* or not divided, |f′| for the relative condition number or the ratio upside down, the inverse not
    divided by det A or ‖A‖ squared, the basis numerator only, the chord through the nearest two points, the divided
    difference not divided or divided by x₂ − x₁, (n + 1)! missing or n!, the Euler slope not scaled by h or given as
    the answer, Heun stopped at Euler's predictor or not halved, RK4 weighted equally, the global error scaled as h or
    as hᵖ⁺¹, a sign slip in u₂₂, l₃₂ without l₃₁u₁₂ or inverted, Jacobi and Gauss–Seidel swapped, the Jacobi radius
    for Gauss–Seidel, dominance taken as necessary or one dominant row as enough, bisection one step short or one step
    per digit, Newton's rate 1/m or quadratic at a multiple root, the sign of g′(r) kept, a negative g′(r) taken to
    diverge, every fixed point taken to attract.
  - PDEs and Fourier series (Strauss, Partial Differential Equations: An Introduction; Haberman, Applied Partial
    Differential Equations; Lebl, Notes on Diffy Qs), three skills in calculus after orders of convergence: Fourier
    series (a₀ or a₂ₖ of p + q cos²(kx) or p + q sin²(kx), which terms an even, odd or neither function can have, bₙ of
    a square wave or of cx, the value the series converges to at a jump, (1/π)∫f² by Parseval), classifying PDEs (the
    order, linear homogeneous, linear inhomogeneous or nonlinear, elliptic, parabolic or hyperbolic by b² − 4ac, also
    at a point for variable coefficients, the larger slope of straight characteristics) and separation of variables
    (the decay rate k(nπ/L)² of a heat mode, the frequency cnπ/L of a wave mode, a plucked string Σ aₙ sin(nx) cos(nt)
    at a point, the steady state of a rod, the harmonic function in the unit disc with given boundary values). The
    named slips: the double-angle half missed, a₀ not doubled, the sign of sin² kept, even and odd swapped, the parity
    missed or assumed, half the period integrated, cos nπ taken as 1, the alternating sign dropped, one side's value at
    a jump, the constant's weight in Parseval or the coefficients not squared, the order from a power or from the
    number of variables, variable coefficients taken as nonlinear, a source term missed, a product of u missed, the
    discriminant's sign read backwards or without the 4, the characteristic sign flipped or the slope inverted, nπ/L
    not squared or k left out, ω squared or c left out, the time factor dropped, every mode at frequency 1, the
    average of the ends or decay to 0, r for every power of r, the boundary value taken inside.
  - Measure theory, an elective of the degree (Axler, Measure, Integration & Real Analysis), three skills in calculus
    after separation of variables: Lebesgue measure (a set made of two intervals, the rationals in an interval and a
    few points; what is left of, or removed from, [0, L] after n steps of a Cantor-type construction; countable
    additivity on ⋃ (n, n + c·rⁿ); continuity of measure on nested intervals), Lebesgue integrals (a simple function
    a·χ_A + b·χ_B whose sets may overlap, a function that is a polynomial off the rationals, a polynomial against
    λ + c·δₚ) and convergence theorems (a bump n·χ_(0, 1/n) or a box sliding to infinity, lim ∫ against ∫ lim; monotone
    convergence on min(n, x⁻ᵃ); dominated convergence on n sin(c xᵏ/n); the 1-, 2- or ∞-norm of a step function).
    The named slips: the rationals given their length, an overlap counted twice, one gap a step, left for removed,
    the series summed from n = 0, the first set's measure, heights added, the overlap counted once, the rationals'
    value used or added, the point mass ignored or its weight dropped, the limit and the integral swapped, the box's
    length dropped, 1 + a for 1 − a, the small sine taken to 0, the 2-norm without its root, the sign kept, the
    supremum times a length.
  - Functional analysis, an elective of the degree (Kreyszig, Introductory Functional Analysis with Applications),
    three skills in calculus after the convergence theorems, taught on the linear stage: norms (the 1-, 2- or ∞-norm of
    a vector; the 1-, 2- or ∞-norm of c·xᵏ on [0, 1] or the 1-norm of a line that crosses 0; the best constant C in
    ‖x‖ₚ ≤ C‖x‖_q on ℝⁿ), operator norms (the 1- or ∞-norm of a matrix; the 2-norm of a symmetric or a rotation-scaling
    2×2 matrix; the norm of an integral operator with kernel c·xᵃyᵇ on C[0, 1] or of multiplication by a + bx on
    L²[0, 1]) and Hilbert spaces (the coefficient of the projection of v onto the line through u; ‖f‖² of
    a + b cos mx + c sin nx by Parseval; the closest constant to c·xᵏ in L²[0, 1] and the squared distance to it). The
    named slips: the signs kept, the root left off, the largest signed entry, the supremum for the integral and the
    other way round, the absolute value dropped, a root where there is none or none where there is one, the constant
    of the other direction, rows for columns, the largest signed eigenvalue, the largest entry, the kernel's supremum,
    the integral in x, the signed supremum, ⟨v, u⟩ not divided by ⟨u, u⟩ or divided by ⟨v, v⟩, the constant weighted π,
    π left out, the value at the midpoint, the average of the ends, ‖f‖² without the projection taken off.
  - Dynamical systems, an elective of the degree (Strogatz, Nonlinear Dynamics and Chaos), three skills in calculus
    after the stability of equilibria: bifurcations (the critical r of a saddle-node bifurcation, where f = 0 and
    f′ = 0 meet; saddle-node, transcritical or pitchfork, super- or subcritical, from a normal form; the stable fixed
    points for a given r), iterated maps (the nonzero fixed point of the logistic map and two iterates from x₀; the
    multiplier f′(x*) = 2 − r and whether x* is stable by |f′(x*)| < 1; the 2-cycle past r = 3, exact fractions) and
    Lyapunov exponents (three steps of x ↦ m x mod 1; λ of the shift, tent and skew tent maps; the next period
    doubling from Feigenbaum's δ, or δ from three doublings). The named slips: the discriminant's 4 kept, the meeting
    x given for r, a transcritical bifurcation called saddle-node, the pitchforks swapped, the origin kept stable,
    the root left off, the sign read the wrong way, 1/r for the fixed point, one step only, f′(0) for f′(x*), f′ < 1
    without the absolute value, the fixed points left in the cycle or given as it, mod 1 dropped, m for ln m, log₁₀
    for ln, the log of the average slope, δ multiplied, equal spacing, the ratio inverted.
  - Linear algebra, the third course of a maths degree (Axler; Strang), seven skills on the linear stage after
    eigenvalues: subspaces and spans (is a set a subspace, w as a·v₁ + b·v₂ or not in the span, the dimension of a
    span), bases (independent or not, coordinates in a basis, the dimension of a space of polynomials or matrices),
    rank and nullity (a rank, a nullity by rank–nullity, a vector of the null space, any multiple), linear maps
    (linear or not, the matrix from T(e₁) and T(e₂), the matrix in another basis, P⁻¹AP), inner products (k for
    orthogonality or a weighted inner product, the second Gram–Schmidt vector, the least-squares line),
    diagonalisation (diagonalisable or not, D for A = PDP⁻¹, Aⁿ through PDⁿP⁻¹) and the SVD (singular values, the
    error of the best rank-k approximation, the best rank-1 approximation). Every matrix is made from whole-number
    shears, so answers are whole or small fractions. The named slips: a set without 0, a set not closed, the
    coefficients swapped, two rows checked of three, the vectors counted, pairwise independence taken for
    independence, coordinates in the standard basis, the degree for the dimension, a constraint ignored, non-zero
    rows counted before reducing, the rows taken for the columns, a row of A for a null vector, an affine map
    called linear, the images as rows, PAP⁻¹, the plain dot product, divided by the length, the line through two
    points, a repeated eigenvalue taken as not diagonalisable, eigenvalues counted, D in the wrong order, the
    entries powered, the square root forgotten, only the next singular value, v₁u₁ᵀ for u₁v₁ᵀ. Since #754 also
    whether b lies in the column space, the rank of Aᵀ and the dimensions of the row space and the left null space,
    which columns of A make a basis of C(A) given its reduced form, the coordinates of x in an orthonormal basis, the
    vector that spans the orthogonal complement of a plane, the projection onto a plane with an orthogonal basis, the
    matrix of the projection onto a line and onto the column space of a 3 × 2 matrix, the inverse of an orthogonal
    matrix, the dimension of the eigenspace of a double eigenvalue and an eigenvector of a 3 × 3 matrix
  - Complex numbers (H2 Mathematics 9758; OpenStax Precalculus; Needham), three skills in algebra: arithmetic (a
    product, a quotient through the conjugate, a modulus, both roots of a real quadratic with Δ < 0), the polar form
    (re^{iθ} as a + bi, a product or quotient in polar form, a + bi of the second or third quadrant as re^{iθ}) and De
    Moivre (a power of 1 ± i or 1 ± √3i, every root of zⁿ = w, a locus |z − a| = r or arg(z − a) = θ). A new answer
    kind reads a complex number in any form (3 − 4i, −1/2 + (√3/2)i, 2e^(2pi i/3), 2cis(pi/3), 2∠60°), roots in any
    order; when re^{iθ} is asked for, a right number typed as a + bi is sent back, not marked wrong, and any argument
    of it is right. Keys i, π, √ and e^(i under the answer. The named slips: i² taken as +1, only the like parts
    multiplied, the bottom not multiplied by the conjugate, r² for r, the sign of −b/2 lost, √Δ not halved, cos and
    sin swapped, the angles multiplied, the lengths added, the angles added in a quotient, tan⁻¹(b/a) in the wrong
    quadrant, r not powered, θ not multiplied, the modulus not rooted, the angle not divided by n, the centre's sign
    flipped, the whole line for a half-line
  - A sound for a right answer and a miss (🔊 turns them off, remembered in the browser) and a burst of confetti at
    3, 5, 10, 15 and 20 right in a row, still for anyone who has asked for less motion
  - 🌙 Calm, a switch beside it and in every game (remembered in the browser): no sounds, no confetti, no shake on
    a miss and no clock to race, for a student who finds them too much; the questions and the stars are the same
  - Sessions of 5 or 10 questions (chosen before the first answer, remembered in the browser), shown as a ring that
    fills beside the question, a segment per question; a full ring brings the summary, and the next session starts
    only on a tap. After about 25 minutes of answering without a five-minute gap, a word that it is a good moment for
    a break, which the student can wave away
  - After each question of a topic or Mixed, "How was that?": 😌 too easy moves the next questions up a level, 😓 too
    hard down one (the easy/medium/hard switch moves with it); class practice asks too but only records the answer
    with the attempt (`rated` in attempts.csv), since the study chooses the questions there
  - After a session, the idea map of each skill practised that is made of ideas (fractions has 16): tiles in rows
    below the ideas they rest on, lit once the student's answers show the idea (the model's chance reaches 0.95), and
    marked new when they lit this session. A lit tile never goes dark, though the estimate the policy reads can fall
  - In class practice the same map opens under the question ("Your idea map"), lit from the student's estimates in
    the class plan; what was lit stays lit in that browser, kept under the student's code
  - Shade the fraction, answered by tapping the pieces of a bar, a grid, a circle or a set of counters: as many
    pieces as the bottom, then two to four times as many (¾ of 12 is 9), then counters too, up to 30. Any pieces will
    do; shading the top number of pieces (3 for ¾ of 12) is named. First, too, which of three circles or rectangles
    is cut into 2, 3 or 4 equal parts (#702); the one cut into as many parts of different sizes is named
  - Fractions in order: four or five fractions written smallest first, typed (commas or <, mixed numbers and decimals
    read too) or tapped in turn — unit fractions or the same bottom, then any bottoms, then five on 0 to 2 with some
    past 1 and some nearly 1. Biggest first is sent back; unit fractions put in the order of their bottoms is named
  - Equal fractions: which of four is equal — the fraction of a bar that is shaded, a fraction with bigger numbers, or
    a fraction's decimal or percentage — typed or picked. The wrong options are the slips people make, each named when
    picked: the unshaded part, shaded against unshaded, the same number added to top and bottom, the fraction's digits
    read as a decimal (3/4 as 0.34). At the middle level (P3) fractions are numbers on a line as well (#702): the
    fraction a point shows, between 0 and 1 or past 1; which lettered point is at 1 from 0 and the first mark; which
    point a shaded bar the length of one whole matches; a whole number as a fraction (3 = ☐/4); a fraction against
    1; the same point on a line cut finer (1/3 = ☐/6); and the pieces shaded over two bars of one whole each. The
    marks counted for the parts, the parts after a whole counted alone, the last mark before 1 taken for 1, the parts
    not shaded, the whole number left as it is, a fraction past 1 taken for less, the top kept and every piece of both
    bars taken as the bottom are named
  - Make a whole: a bar with unit-fraction tiles in it (½ + ⅓ + ? = 1), the missing fraction typed in lowest terms —
    halves, quarters and eighths, then thirds, sixths and twelfths or fifths and tenths, then targets of ¾, ⅚ or 1½.
    Tops and bottoms added (½ + ⅓ as 2/5) is named; the worked solution fills the gap with the fewest tiles
  - Comparing fractions: the same bottom or one piece each with the bars drawn, then the same top, either side of a
    half and one piece short of a whole, then a common bottom; the worked solution shows the bars, the pencils across
    their shaded parts and, over a common bottom, the bars cut into the same pieces. The hardest level adds stories
    (#702): two teams paint parts of one fence, and the same fraction of a small and of a large pizza. The bigger
    bottom or the bigger top taken for more, and the same fraction of different wholes taken for the same amount, are
    named
  - Balance puzzles: scales that balance with squares and weights on them, drawn, and what one square weighs typed —
    one shape on one pan (■ ■ ■ + 2 = 14), then the same shape on both (■ ■ ■ + 2 = ■ + 10), then two shapes on two
    scales. Leaving the squares on the other pan out (■ ■ ■ + 2 = 10 for the second) is named, and the worked solution
    takes the same off both pans a line at a time
  - Find the rule: four pairs a machine makes (1 ↦ 5, 2 ↦ 8, 3 ↦ 11, 5 ↦ 17) and what it makes of a bigger number, or
    at hard what went in to make one — n + 7 or 4n, then 3n + 2 for up to 100, then backwards. Ten times as much in
    taken for ten times as much out (10 ↦ 2 × 17) and the steps undone in the wrong order are named
  - Growing patterns: figures 1, 2 and 3 of a pattern of squares (an L, a T, a plus, a frame, a square), and how many
    squares figure 5, 10 to 20 or 12 has (n² and n(n + 1) at hard), or which figure has so many. Figure 10 taken for
    ten figure 1s is named; the worked solution colours the part that stays and the part that grows
  - Repeating patterns (Visible Thinking 1A ch. 5, 2B ch. 14): a row of shapes, or of coloured circles, repeating a
    unit (AB, ABB, AABB, ABCD …); what comes next, then how many shapes the repeating part has or which is the 13th,
    then which is the 20th to the 60th, worked by the remainder (25 = 8 × 3 + 1). The last shape shown repeated, the
    different shapes counted for the unit's length and the remainder counted one along are named
  - Equal expressions: which of four is equal to x + 1 + x, 3(x − 2) or x · 2x for every x, typed or picked. The
    wrong options are the slips people make, each named when picked: unlike terms joined (3x for 2x + 1), only the
    first term in the bracket multiplied, x · x taken for 2x. #718 added writing, reading and evaluating expressions
    beside it: the coefficient or constant term of an expression, an + b for a number, "k less than n" and its kin,
    and a word problem's total (grade 6); several letters with one negative, a squared letter, fractions in xy − z,
    which of n², n, 2n and 1 ÷ n is largest or smallest for a small n, what the numbers in a taxi fare or a gym's
    price stand for, brackets from words, and a ticket's change (grade 7); and filling the brackets of a factored
    expression, like terms with fraction or decimal coefficients, and a thrown ball's height from vt − 5t². A lost
    minus sign, 3n read as the digits 3 and n, subtraction or division the wrong way round, the loose ones multiplied
    too, a negative's sign dropped, the coefficient squared, xy read as x + y, a square taken as bigger, the rate
    mixed with the fixed charge, brackets left out, only the first term divided, nothing left for a term that was all
    the factor, and unlike terms combined are named
  - Random variables in use (#739): in expected value, a distribution built from coins or from a table of homes'
    cars, which list is a distribution, a bar chart read, and what an expected value means; the standard deviation, a
    game's expected gain, which way of choosing is fair, and an expected value from survey results; then a new
    setting, phone insurance judged by expected cost, with a variable transformed and two independent ones combined.
    In distributions, which variables are binomial, binomial or geometric, a geometric probability; a binomial's
    standard deviation, a cumulative geometric probability and the mean wait for a first success; and a binomial
    probability estimated from simulations and a bus trip's two normal times added. The slips (outcomes counted as
    equally likely, counts for probabilities, a list not adding to 1 or with a negative, the bar at k left out or
    alone, an expected value as every result or the likeliest, the variance for the SD, the mean's square not taken
    away, the cost ignored or the chance not weighed, unequal sides, the values' mean or count used, the loss not
    weighed or overweighed, a shift dropped or added to the SD, a² for |a|, SDs added, variances subtracted,
    geometric and binomial swapped, dependent trials, the power off by one, success and failure swapped, p left out,
    one attempt for "within k", the complement left, p or the failures for the mean wait, k left out, a count for a
    share, normal SDs added or a variance as SD) are named. A new piece, "Expected value: find the fair price", sets
    a spinner's prizes as weights on a beam: the learner taps prices until it balances, a tally shows winnings
    against pay over many games, and only in the last round is the rule said: the fair price is the expected value
  - The normal model (#740), a new data skill after spread: a percentile from a list of scores, a z-score worked
    out, two scores compared by their z-scores, and the standard deviation after every value is shifted or scaled;
    what is true of every density curve, an area under a flat and under a falling density, and the empirical rule
    between, above and up to a band; then normal probabilities, the score that marks a top percent, and a new
    setting, the share of a factory's bolts rejected at both ends. The slips (her own score counted, the rank for the
    percent, the sign of z flipped, the mean not taken away or divided by, raw scores compared, a shift that changes
    the spread, a scale that does not or squares it, a density's peak at 1 or any area, the width for the area or the
    lower cut left out, a falling density shared by width, the wrong band, both tails counted or the part below, the
    band not halved, the tail swapped, the reverse look-up on the wrong side or z given as the score, one end only
    and the bolts kept for those rejected) are named. A new piece, "Normal curve: cut it and find the 68–95–99.7
    rule", lets the learner drag cuts on a bell curve of heights, bottles and marks until the shaded share reads
    about 68%, 95%, 99.7%, then one tail of 16% and of 2.5%; too small and too large a share and the wrong tail are
    named, and only the last round states the rule
  - Study design (#741): in samples, which question is statistical, which survey is a census and the population
    or the variable of an investigative question; which claim a random survey supports, the kind of bias in a
    survey and the way of sampling that fits a goal; and two counters drawn with or without replacement, the design
    of an experiment, what is wrong with one, and how far a random sample's result reaches. A question with one
    answer taken as statistical, a sample taken as a census, the population and variable swapped or the summary
    given for either, the sample's count claimed for the school, the kinds of bias mixed or missed, a simple random
    sample chosen against the goal, the draws taken as replaced or not, the designs mixed, the wrong flaw or none
    and a result kept to those asked are named
  - Probability rules, sample spaces and counting (#738): in probability, an experiment's result, two bags compared,
    a prediction from a chance, a model's missing chance, which claim about a few coin flips is valid, and a chance
    estimated from a simulation's digits (grade 7); a sample space counted, the numbers in A ∩ B, A ∪ B or A′, the
    addition rule with its overlap, a Venn diagram read, two independent events, a complement and "at least one six"
    (grade 8); two cards or bulbs taken without putting the first back, and the general multiplication rule (grade
    10). In counting, meals, outfits and lock codes by the counting principle (grade 7), handshakes and a captain and
    vice-captain (grade 8), and a lottery and a committee's chance by combinations (grade 10). The slips (odds for a
    probability, theory for an experiment, more counted instead of more likely, a prediction short by a part or the
    complement, a missing chance taken as the sum or a quarter, a small sample or a coin's memory trusted, union and
    intersection swapped, the overlap dropped or counted twice, chances added for "and", "at least one" added up or
    taken as "all", the first draw put back, a conditional share taken for the joint chance, choices added, digits
    multiplied by places, order counted or ignored, a committee chosen with replacement) are named. A new piece,
    "Counting: grow a tree of outfits", has the learner tap shirts and trousers to grow every branch of an outfit
    tree, then say how many outfits there are with no tree drawn; only after a right count is the rule said: multiply
    the numbers of choices
  - Scatter plots by hand and regression output (#737): in scatter plots, a car placed from its age and value, which
    data suits a scatter plot, which variable goes across, and a plot described as strong, weak or curved (grade 8);
    the slope of a drawn line of fit from two of its points and its equation picked (grade 8); r matched to a plot,
    a residual plot read, what removing a far point does to the slope, interpolation or extrapolation, and a
    prediction from a computer's least-squares output (grade 10); the slips (across and up swapped, a category or a
    single number plotted, the explained variable across, strength judged by steepness, a curve called linear, run
    over rise, the slope measured from the origin, its sign flipped, the intercept read at the first point, r's sign
    or size misjudged, residuals expected to be 0, a pattern ignored, a far point's pull ignored or reversed,
    interpolation and extrapolation swapped, the constant and the slope swapped, the standard error used as the
    slope) are named
  - Centre, spread and shape (#736): in averages, which questions are statistical, the mean read off a dot plot or a
    table of counts, a missing value from the mean (grade 6), the median of a table of counts or a histogram's bar,
    a range puzzle, what a shift does to the mean and the range, the mean after one more value (grade 7), the variance,
    σ against s, and which dot plot has the larger standard deviation by eye (grade 10); in spread, a distribution's
    shape (skewed right, left or symmetric), where its gap is, which pair describes the centre and spread, and two
    classes compared by their medians; the slips (one answer taken as statistical, the different values averaged,
    the total shared among the rows, the mean taken for the missing value, the middle of the counts, the tallest bar,
    a shift ignored or multiplied, the sample and population swapped, a low stack as a gap, the mean for skewed data,
    the largest values compared) are named. Line plots and frequency tables are #735's; box plots are built from the
    existing quartile and IQR questions. The piece "Mean: find where the dots balance": tap the line to set a
    balance point under a beam of dots; it tips towards the side whose distances add up to more, the middle dot and
    halfway between the ends are named when they don't balance, and once level the rule is said: the distances
    below the mean add up to those above it, and it is the total shared equally
  - Building and reading displays (#735): in bar charts, a bar graph built from a table of counts (how many lines of a
    scale in 2s, 5s or 10s a bar reaches) and two-step questions of a bar graph or a picture graph, two together
    against a third (grade 3); in diagrams, line plots of fractions of a litre (how many above a value, the most less
    the least, all of one amount together) and a line plot built from eighths where a half is also written 1/2
    (grade 4), then whether a variable is categorical or quantitative, discrete or continuous, a relative frequency
    from twenty answers, the bar of a histogram built from ages, and the tallest stack of a dot plot built from a list
    (grade 6); in two-way tables, a table built from what is told, the marginal share of a row, whether two shares are
    a marginal or a conditional distribution, a share read off a mosaic plot, and whether a share went up or down while
    its count went the other way. Nineteen new slips are named, among them the count taken for the lines, stopping
    after the first step, 4/8 missed as a half, a number code taken for a quantity, a count called continuous, a bar's
    right end counted in, everyone taken for a row, and a mosaic column's width read for its height
  - Matrices as data, maps of the plane, systems and determinants (#734): in matrices, a matrix times a number, a
    difference, an entry of a data matrix, a shop's takings from its sales and the prices, a point moved by a matrix
    and the matrix equation of a system (grade 10), a 3 × 3 or 4 × 4 matrix times a vector, the k that leaves a
    matrix without an inverse, and a system solved with the inverse; in linear maps, the matrix of a reflection, a
    stretch or a turn, a quarter turn about the x-axis in ℝ³, a projection onto a line, a matrix read from a picture
    of where (1, 0) and (0, 1) land, a composition, the kernel and the image of a rank-one matrix and whether a map is
    onto; in determinants, a triangular 3 × 3 or 4 × 4 matrix, the determinant after a row operation, the area of a
    parallelogram and the area of a shape after a map. Twenty-seven slips are named, among them the number added
    instead of multiplied, the matrix turned, ad + bc, the determinant not divided out, the turn the wrong way, the
    composition in the wrong order, a row taken for the kernel, the swap's sign kept and a negative area. The piece
    *Matrices: find where the plane goes by tapping points* (Insert → Algebra → matrices & complex numbers, grades
    10–13): for a stretch, a quarter turn, a reflection, a shear and a matrix with determinant 3, the learner taps
    where M sends (1, 0), then (0, 1), worked out from M(x, y); a row read across or the point left where it was is
    named, and once both are found the square's image is drawn, M's columns take the colours of the two images, and
    the rule is said: the columns are where (1, 0) and (0, 1) land, and the determinant is how much area is scaled
  - Sinusoids with a phase shift (#733): in trigonometric graphs, where y = a·sin(bx) + d first peaks or
    a·cos(bx) + d first dips after 0°, and the highest value a wave reaches (grade 10); then how a·sin(bx − k) + d is
    moved from a·sin(bx) + d, where a shifted sine first peaks, the equation of a shifted wave read from its graph or
    built from its amplitude, midline, period and the point where it rises through the midline, a harbour's depth
    from the time of high water, and the warmest month of T = m + a·sin(30(t − c)) (grade 12). The peak not scaled
    by b, the top taken as the amplitude alone, the shift taken the wrong way, k not divided by b, the shift left
    outside the bracket, a sine's peak put at its shift, sine and cosine swapped and the amplitude and midline
    swapped are named
  - Complex numbers and the complex plane (#732): the root of a negative number, a power of i, the real or imaginary
    part of a number, and whether it is real, purely imaginary or neither; a difference, the distance and the midpoint
    of two numbers on the plane, a conjugate and z times its conjugate; then x² + k² and x⁴ − k⁴ factorised over the
    complex numbers and i times a number. The root left real, the powers of i taken two at a time, the parts swapped,
    a minus dropped, a zero part misread, the second bracket's sign kept on the i part, the midpoint not halved, the
    real part's sign changed, a² − b² for z times its conjugate, real brackets for a sum of squares, one bracket
    squared, a sum of squares left whole and the quarter turn taken clockwise are named. The piece *Complex plane:
    find the rules by tapping points* (Insert → Algebra → matrices & complex numbers, grades 12–13): a point of the
    plane is tapped (or reached with Tab and Enter) for 3 + 2i, for z + w, for i · z and for a conjugate; a wrong
    point is said back as a number with what it got wrong, and the right one draws what it shows (the parts across and
    up, the arrows end to end, the quarter turn, the mirror in the real axis) before the rule is said
  - Models in words: several variables, combined rates (#731): in formulae, what a number in a taxi's or a gym's
    formula stands for, which letter goes on which axis of a tank's, a ball's or a ticket's graph, a year at a gym
    written in three letters, and a bakery's profit written as R(x) − C(x); in algebraic fractions, someone's working
    checked, terms cancelled in (x + a)/(x + b) or a division not turned over, two pipes filling a tank together, in
    hours and as one fraction in x, and the litres of a strong juice that make a mix. Periodic models are asked in
    trigonometric graphs (the tide), end behaviour in rational functions (the average cost) and inequality word
    problems in inequalities (the budget). The two numbers' meanings swapped, the axes swapped, the sessions not
    scaled to a year, the cost's sign kept, terms cancelled, the division not turned over, the times added or
    averaged and the juices mixed half and half are named
  - Exponential and logarithmic models (#730): the start and the yearly rate read from a town's P(t) = a · bᵗ or a
    car's V(t) = a · bᵗ; the hours for a medicine's (1/2)^(t/h) to halve, the yearly factor of a · b^(kt), a car's
    decay function picked, and the first year exponential savings pass linear ones; c·eˣ = d and bˣ = d solved with
    ln, log or the change of base; and, in logarithms, bᵏ = v written as a log and back, the change of base rule
    picked and used to 2 decimal places, decibels, the Richter scale and e^(kx) = v. The factor taken for the start,
    the factor as the rate, the time scale inverted, k ignored, growth for decay, the log taken before dividing, the
    power divided out, the base and the exponent swapped, the result swapped with the input, the rule upside down,
    log(x/b) for the rule, decibels without the 10, the magnitudes' difference times ten and v divided by k inside
    the log are named
  - Sequences: recursive and explicit rules (#729): a recursive rule worked forward to a(k), including
    a(n) = 2a(n − 1) + c; the explicit and recursive rules of an arithmetic or geometric sequence picked from its
    terms; a recursive rule written out explicitly as a formula in n; the next term of a geometric sequence whose
    ratio is ±1/2 or ±1/3; the seats in a theatre's row n, a video's views on day n, and the domain of a row count
    picked; and, in series, a post's shares added over n days. A step too many, the start and the difference (or
    ratio) swapped, adding taken for multiplying, a geometric sequence read as arithmetic, the ratio's sign dropped,
    a domain of all numbers or from 0, one day's shares for the total and a day too many are named
  - Polynomials: division, the remainder theorem, factoring by structure (#728): a polynomial divided by x or 2x, a
    quadratic divided by x with its remainder over x and by x + p, a cubic divided by a factor x − a, and k found so
    that x − a is a factor; a sum or difference of cubes and (x + k)³ picked, x⁴ − (p² + q²)x² + p²q² and x⁴ − p⁴
    factorised completely, and a quadratic in (x + a) factorised by putting u = x + a; and, in factorising, whether a
    quadratic is a difference of squares, a perfect square or neither. Substitution, structure and higher-degree
    factoring sit in polynomials (grade 10) rather than factorising (grade 8), as Khan asks them in Algebra 2. The
    powers kept, the numbers not divided, the remainder dropped, the divisor's sign kept, f(−a) for f(a), the
    cube's middle sign wrong, the cube of a bracket taken for a sum of cubes, the middle terms dropped, stopping
    before the factors are fully factorised, the substitution not undone, a sum of squares taken for a difference and
    a middle term that is not double taken for a perfect square are named
  - Quadratics by square roots and in stories (#727): x² = n² (also 3x² = 75 and x² + 9 = 58), √x = n, x³ = n³ and
    ∛x = n; a(x − h)² = k by taking square roots, which equation square roots solve straight away, and the other
    solution someone missed; and, in new settings, when a stone thrown from a cliff reaches the sea, a scarf's best
    price and greatest profit from vertex form, and a garden's width from its area. y = a(x − h)² + k picked from its
    graph, a fountain's jet read off its graph (when it lands, how high, when highest), and which of f, written, and
    g, drawn, peaks higher. One root only, the square halved, the root not squared, the cube root taken as a third or
    the cube as three times, a negative cube root's sign dropped, the bracket's sign kept, the root taken before
    dividing, an x term ignored, the other root just negated, a negative root kept, the vertex's two numbers swapped,
    the other side given, the parabola opening the wrong way, the top taken for the landing and vertices compared by x
    are named
  - Graph families: step, piecewise, absolute value, roots, logs, even and odd (#726): the equation of a square or
    cube root graph and of an exponential graph through (0, a) and (1, ab), even, odd or neither from a table or a
    graph, and h read off the graph of y = log₂(x − h) beside its dashed asymptote. A parking fee read off its step
    graph, open dots on the left of each step, a two-piece graph read at its jump, y = ±|x − h| + k picked from its V,
    and a in y = a|x|. The shift the wrong way, the two shifts swapped, the square and cube root confused, the start
    and the base swapped, growth taken for decay, parity misread, the x-intercept taken for the asymptote, the step's
    open end read, the wrong piece used, the V opening the wrong way and the stretch read upside down are named
  - Functions: notation, domain, extrema, composite and inverse (#725): k·f(a) worked out and a tank's depth h(t)
    read at a time or for a depth; which x is in a graph's domain (an open end left out) and what C(5) = 18 means in a
    story; the domain of √(x − a) and of 1/(x − a), a relative maximum or the absolute minimum read off a graph, where
    f is positive or negative, and the domain of a function that counts trays or passengers. Composite functions from
    tables and as formulas, f⁻¹ read from a table and from a graph, the inverse of px + q and of (px + q)/(x + s)
    picked, whether g undoes f, whether a table's function is invertible, the domain that makes a parabola invertible,
    and the cost of the fuel for a drive as c(l(d)). The input scaled for the output, input and output swapped, the
    notation read as a product, the open end taken in, the domain's sign flipped, √0 left out, the extremum's x given,
    a relative extremum for an absolute one, climbing taken for positive, a count's domain taken as all numbers, the
    order of a composite swapped, the functions multiplied, f⁻¹ read forwards, the inner constant not scaled, the
    steps undone in the wrong order, the inverse taken as 1/f, a repeated output taken as invertible and the wrong
    turning point are named
  - Systems of equations (#724): whether a point solves a system, the solution read where two graphed lines cross,
    and how many solutions two graphed lines give; how many solutions from the equations themselves, the number the
    second equation is multiplied by so that adding removes y, and ticket and age stories; then the system a shop's
    story makes, which of two lines a point is on, two gyms' costs that meet once, never or every month, and the k
    that gives infinitely many solutions. Equations with roots also gain a linear equation solved where its two
    sides' graphs cross, how many points a parabola and a line meet at (from b² − 4ac), a quadratic system's larger
    x read off its graph, and when a thrown ball first reaches a drone's height. One equation checked only, the
    count misread, the elimination factor's sign, the other unknown given, the story's prices swapped, the right
    side not scaled, the meeting count misread and the later time given are named
  - Inequalities on a number line (#723): a number tested against x < t (the end point itself a slip when < or >
    leaves it out), the inequality a number line shows and the line an inequality has (the dot and the side),
    one-step inequalities (x + b, x − b, ax, x/a, and −ax turning the sign round), and "at least", "at most",
    "more than" and "no less than" written as inequalities; values tested in a two-step inequality, and two-step
    stories asking at most how many tickets or at least how many games; then a compound inequality read off a line,
    numbers tested against an "or", and the "or" a line shows. The end point taken in by < or >, the line read the
    wrong way, the operation done again instead of undone, "at least" read as more than, a count rounded the wrong
    way and "or" read as "and" are named. The piece *Inequalities: find the set by testing points* (Insert →
    Algebra → functions & graphs, grades 6–10): numbers on the line are tapped (or reached with Tab and Enter) and
    turn green where the inequality holds, red where it does not, with the working written out; the set (x < 3,
    x ≥ 3, then −2x < 6 and 3 − x ≤ 1, where the sign turns round) counts only once both sides and the end have been
    tested, and is then drawn on the line with its rule
  - Slope, lines and functions, the whole unit (#722): the slope of a line from a table, from two points and of a
    level or an upright line, then read from an equation in any form (y = mx + c with the number first, 5y = x + 2,
    4x − y = 6), and in a story, a draining tank's rate as a negative slope and what a taxi's or a candle's slope and
    y-intercept stand for. A line's equation read off its graph, its intercepts from ax + by = c, the point that lies
    on it, the level or upright line through two points and the next point of a graph drawn from (0, c); point-slope
    form, standard form both ways and any form made y = mx + c; and linear models in words: an equation from a
    plumber's or a phone plan's charges, savings read on from a table, an empty tank read off its graph and what the
    numbers of a plant's height stand for. A function or not from a table or a graph, the independent and the
    dependent variable, y from an equation; whether a point solves a two-variable equation, the missing number of a
    solution, intercepts from a table; and a function written from a pool or a candle story. Find the rule gained,
    at its medium and hard levels, a rule in words, two patterns compared, two patterns as points of a graph and the
    y that goes with a given x. One row's y over x, the flat and upright lines swapped, the intercept taken for the
    slope, the slope read before y stands alone, the sign of −a/b lost, a falling rate given as positive, the slope
    and the intercept swapped, x and y swapped, the line's letter swapped, a sign lost in point-slope or standard
    form, the rate and the start swapped, a model taken as proportional, two outputs for one input missed, the
    variables swapped, adding before multiplying, the gap of two patterns taken for their ratio and the value of x
    taken for the number of steps are named
  - Linear equations, the whole unit (#721, grade 7): one-step equations with negatives, fractions and decimals,
    which value is a solution, the first wrong line of a worked one-step equation, a sentence or a story made into an
    equation and a tape diagram read as one; two-step equations, letters on both sides and brackets with decimals and
    fractions, the first wrong line of a two-step solution, and taxi and gym stories read (what each number stands
    for) and solved; then how many solutions an equation has, the k that gives infinitely many, an equation solved
    for x with letters for its numbers, and three consecutive integers (or even numbers) from their sum. The
    operation used instead of undone, a lost sign, the number in front of x left out, a later line taken for the
    first wrong one, the story's operation swapped, a tape misread, a number moved across with its sign, the x terms
    added across the sides, a bracket multiplied on its first term only, the story's two numbers swapped, no
    solution and infinitely many confused, and the middle number given for the smallest are named
  - Polynomials, adding and multiplying (#719, grade 8): a negative number times a bracket, one bracket taken from
    another, like terms with negative coefficients picked from four, and two monomials multiplied; polynomials added
    and taken away, and the degree or leading coefficient of a polynomial written out of order; a monomial times a
    polynomial, and a rectangle's area from an area model drawn in two parts. The bracket's second sign kept, −3x − 7x
    taken as a difference, the powers multiplied, only the first term taken away, the first term taken as the leading
    one, the powers not raised and one part of the area left out are named. Factorising gained at its easy level the
    greatest common factor of two monomials, a monomial divided by a factor given, 36 + 48 written as 12(3 + 4), and
    −6x² + 9x = −3x( … ); the higher powers taken, the power kept, a common factor that is not the greatest and the
    signs inside unchanged are named
  - Powers and their laws (#720, grades 7–8): a power worked out, the product a power stands for picked, and a
    fraction squared then added or multiplied; the exponent of a product, a quotient or a power of a power, and a
    monomial raised to a power; then negative exponents multiplied, divided and raised, a computer's memory in
    bytes and bacteria that double. The exponent multiplied, a power read as a product of base and exponent, only
    the top squared, the exponents multiplied in a product, divided in a quotient or added in a power of a power,
    the coefficient left unraised and a negative exponent read as positive are named. Squares and roots gained at
    its hard level x² = k (both roots, the minus one named when left out), x³ = k (the root not taken as a third)
    and the root of a small decimal (its places not halved); real numbers gained a fraction picked as a repeating
    decimal (cut off or rounded named); surds gained roots of powers of x and y, (a√b)², a fractional exponent read
    as a root, and exponential equations with one base or a common base (the exponent left unsolved and the bases
    divided named). The piece *Powers: find the laws by building the rows* (Insert → Algebra → expressions,
    grades 7–10): two rows of 2s are lengthened by dragging their ends or by the arrow keys; joined they count
    2ᵐ⁺ⁿ, cancelled top against bottom 2ᵐ⁻ⁿ (down to 1 = 2⁰ and below to 2⁻ᵏ), copied n times 2ᵐⁿ, and each law is
    said only after the rows have changed and the right tile is tapped
  - Negative numbers (with temperatures), order of operations, rounding, significant figures, standard form, estimation
    and bounds, and inequalities (typed as x >= 4, 4 ≤ x, −1 < x ≤ 3 or [4, ∞)) are among the skills
  - Negative numbers also (#706) ask the sign of a sum without working it out, the missing number in −1 + □ = 8, the
    sum a jump on a number line shows, and which of four has the same value as 11 − 7 + 6; then negative fractions
    and decimals added and taken away, where the minus of −3/4 may go, a value put in for a letter, and stories of a
    gull and a fish, a submarine and a bank balance; then signed fractions multiplied and divided, the sign of a long
    product with a power in it, powers of negative numbers and fractions, and rates (a diver going down, a debt shared,
    a tank emptying). The sign of the larger size not taken, the sign left behind when numbers are moved, the sum
    undone by adding, the jump read the wrong way, a rise taken as going down, the negative factors not counted, the
    minus left out of a power and the sign rules for like and unlike signs are named, each blamed on its idea of the
    signed-numbers graph. Comparing's hardest level also orders and compares negative fractions and decimals, reads a
    point off a line cut into quarters, fifths or tenths below zero, and writes an inequality from words (the dot
    counted from the wrong end and the inequality facing the wrong way named); absolute value compares |−7| with |5|
    and asks whether a cave floor or a hill top, or a debt or savings, is farther from 0; order of operations' hardest
    level puts negative numbers in for the letters and works signed fractions with powers, a fraction bar holding its
    numbers together. Ordering fractions stays at grades 2–4 with no negatives, and the fractions skill is unchanged:
    its questions are the thesis's world of ideas
  - Percentages (grades 5–6) also (#707) read the percent a hundred grid or a bar cut into parts has shaded, take
    the benchmark percents 1 % and 125 %, 150 % or 200 % of a number, and pick the calculation that gives 30 % of 60;
    then find what percent one number is of another and the whole from a part, bare or as pupils walking, seeds
    growing and a team's wins; then the price before a discount, and progress bars, a new setting: a download, a
    phone's battery and its memory. The shaded parts counted as the percent, the white part given, 1 % taken as a
    tenth, only the part over 100 %, the percent used as a whole number or divided by, the count taken as the percent,
    the two numbers the wrong way round, the percent taken of the part and the discount taken of the sale price are
    named
  - Rounding also estimates sums and differences by rounding each number first (#698), each number drawn on its line
    to the nearer ten, hundred or thousand, and in stories (seats in a stadium, a school's pencils and pens); a space
    probe's signal time and a pile of grains are worked in standard form, the numbers together and the powers
    together; a number is rounded to one digit times a power of ten. The exact answer given for an estimate, the
    powers added when dividing and a power one out are named
  - A live preview shows how the answer was read; two misses show the answer, and the worked solution comes from
    the tool that covers the topic (Algebra, Powers & logs, Derivatives, Coordinate geometry, Inference, …)
  - Progress per skill is kept in the browser, and a missed question comes back three questions later
  - *Learning stages* (#576): each skill goes through four, in order, each in its own colour. Blue, comprehension
    ("I get it"): a level made secure. Green, encoding ("I keep it"): its spaced review a day or more later answered
    right. Gold, automaticity ("it's fast"): then three right first answers in a row on level 3, each at or under the
    learner's own usual time there. Purple, problem-solving ("I can use it on something new"): right on a question
    that mixes the skill with another or hides it in words (reached once such questions exist). A missed review sends
    the skill back to blue until it is secure and kept again. *My progress* explains the four at the top and, under
    each topic, lists its skills with four small squares filled to the stage reached and the stage's number and name;
    on a roadmap a skill's tick takes its stage's colour with the number beside it
  - *Idea cards* (#579): every idea of the skills made of ideas (times, hcf, fractions, negative numbers, order of
    operations, rounding, powers, brackets and, since #755, linear equations, expressions, decimals, percentages, ratio
    and proportion) has a card of four corners: its sign (a glyph no other idea or symbol in
    Zeno has, and that never changes), what it is in one line, what it is easily taken for with the one test that
    tells the two apart, and how it goes wrong (the named mistake practice blames on it, where there is one). A topic's
    page shows its ideas' cards under the intro, one at a time by its sign. A spaced review on such a skill opens with
    the card of the learner's weakest idea there, one corner covered: they pick what goes there from three choices,
    see the corner, and go on to the review. The pick counts for nothing. In a class study it is on trial: only the arm
    of a class testing it gets it
  - *Your grade*: every level of every skill belongs to a grade, 1 to 12 or university, by the grade in which
    Singapore's syllabuses teach it (primary, Secondary 1–4 with Additional Mathematics, H2 Mathematics; they teach
    grades 9–10 and 11–12 as blocks, so those are one rung each). *Find my grade* asks questions from the middle of
    the grades still possible: two right at the first try rule out the grades below, one wrong those from it up, so at
    most 8 questions place a learner. The page then shows the ladder with their grade marked and practises that grade's
    levels until 80 % of them are secure (3 right in a row at the first try), when the next grade begins; the front page
    says which grade they are working on
  - *Claim, then prove* (#823): on the grade being worked on, *I know some of these* lists the grade's skills not yet
    secure. The learner ticks the ones they claim, and each is asked at its hardest level in the grade, the claimed
    skills taking turns: two right at the first try prove a skill, one miss ends its proof and leaves it to practise.
    A proved skill's levels up to the one asked become secure, marked as proved by a claim, and come back for a spaced
    review a day later, so a claim is checked again rather than trusted for good. The card then lists each claim as
    proved or not yet, and the grade's practice goes on with what is left (free practice only; class practice belongs
    to the study)
  - *Course map* (`#/course`): the way from counting to machine learning in eight stages (number; algebra and
    geometry; calculus; linear algebra; probability and statistics; optimisation; classical machine learning; deep
    learning), each with its skills, every level marked secure, behind the learner's grade or still to do, and a bar
    that fills as they are secured. *Next for you* is the lowest-grade level whose prerequisites are met, one click from
    practice; each stage also has a board tool to explore and a live lab to try, opened on that stage's own board
  - Screen readers hear each question: its words, and its maths as MathML (the picture is hidden from them)
  - *Accounts*: an email, a name and a password at `#/account`. Signed in, free practice, every game's stars, the
    roadmap goal and the learner's boards follow them to any device; signing out takes them off a shared one
  - *Class study*: a student signs in and joins a class with its code; the teacher sees them by name, and the
    study's exports never hold the name or the email. Each question they work on is then saved on the server for research — see [Class study](self-hosting.md#class-study) and [docs/study.md](study.md)
  - *Payments* (teacher's page, Payments tab): the class's lesson price, a register with one column per lesson and
    a tick for each student who came, and the payments the teacher records. Each student owes the price of every lesson
    they attended (a lesson keeps the price it had when it was added); per student and for the whole class the tab
    shows the month's lessons, due and paid, and the balance over all months. Each student's site says whether they
    have paid or what is still to pay. A student who hasn't signed in yet can be added by name: the tab gives their
    personal join link (#/join/<class>/<student code>), and once they register or sign in through it the record and
    its payments are theirs. Until then the teacher can take the student out again (a typo), or merge
    them into the student who joined on their own: the lessons and payments move to that record. No money passes through
    Zeno — see [Payments](api.md#payments)
  - *Parent report* (teacher's page, Progress tab, the 📄 beside a student in the mastery table): one printable A4
    page for a parent after a free check. It names the child, the grade their placement found (when they placed while
    signed in) and the two or three weakest skills they have answered on, by the chance of a right first answer at
    medium level; each with a sentence on the first level that doesn't go well yet and the practice address that opens
    that skill and level. When the child repeats a mistake the checker knows on one of these skills (on two or more of
    their last ten questions, since they last had three right in a row), the report shows the latest question with it,
    the child's own answer and what Zeno tells the child about it. No percentages, no colours. A child with no answers gets "do a placement first"
    instead. Only the teacher page reaches it: no link to share, nothing sent
  - *Demo class* (teacher's page, *Try a demo class*, also before signing in): a made-up Year 4 class of twelve
    students with four weeks of answers, to see what the teacher page gives before making a class. It shows the mastery
    by skill with its ✓ ★ ↺ marks, the tests card with pre- and post-test scores, and a parent report for every
    student. Different students are stuck on different skills, and some skills are harder for everyone. A banner says
    it is sample data. It is made in the browser from a fixed seed, so it is the same every time; nothing is saved or
    sent, and it can't be changed
  - *Site usage*: the teacher's page links to anonymous counts of the last 7, 30 or 90 days: visits per day, the
    steps from arriving to practising, and the pages, board tools, practice skills, referring sites, screens,
    languages and script errors seen most. Only names and numbers are kept: no cookie, no visitor id, no address —
    see [Usage counts](self-hosting.md#usage-counts)
  - *Worksheet*: 4–20 questions on one skill, two skills (the second half on the second) or mixed, with an answer
    key, put on the board in one click (and re-opened to change them)
- **Vector spaces** (in *[ ] Matrices*) — exact fractions, pictures for ℝ² and ℝ³
  - *Span & independence*: row reduction to the pivots, rank = dim span, a basis from the pivot columns,
    the dependency relation (2v₁ + 3v₂ − v₃ = 0), and the span drawn as a line or plane
  - *Four fundamental subspaces*: C(A), R(A), N(A), N(Aᵀ) with bases and dimensions, and rank–nullity
  - *Coordinates*: [w]_B by solving B·c = w, drawn on the skewed grid of the basis
  - *Gram–Schmidt*: projections subtracted step by step, orthonormal vectors with simplified radicals (√10/4)
  - *Eigenvalues*: det(λI − A) exactly (Faddeev–LeVerrier), rational roots with multiplicity, eigenspaces as
    null spaces of A − λI, A = PDP⁻¹ when diagonalisable, non-diagonalisable and complex cases, and a
    picture of v and A·v on the eigenvector lines
- **♟ Problem-solving tactics** (after Zeitz, *The Art and Craft of Problem Solving*)
  - *Symmetry*: 1 + 2 + … + n as a staircase and its turned copy filling an n × (n + 1) rectangle, with Gauss's pairing
  - *Extreme principle*: everyone squirts their nearest neighbour with a water pistol — the closest pair is forced to
    squirt each other, so an odd crowd always leaves someone dry; arrows to each nearest person, the dry ones in green
  - *Pigeonhole*: p pigeons in h holes, or numbers sorted into boxes by remainder — two in one box differ by a multiple of n
  - *Parity*: can ±1 ±2 … ±n make t? Turning a + into a − changes the total by an even number, so the parity of
    1 + … + n decides; when it can be done, the signs that do it
  - *Mod 3 invariant*: red, green and blue chameleons, two of different colours meet and both take the third colour —
    the remainders mod 3 shift together, so all one colour is possible exactly when two of them agree; the fewest
    meetings drawn when it is
  - *Colouring*: can dominoes tile a board with squares removed? The chessboard colouring rules it out when the
    colours do not balance; otherwise a search draws a tiling or shows that none exists
  - *Monovariant*: swap neighbours that are out of order until the list is sorted — each swap removes exactly one
    inversion, so it stops after exactly that many swaps, whichever pair you pick
- **♞ Problem-solving strategies** — how to start, before you know which tactic a problem needs
  - *Pólya's four phases* (*How to Solve It*): understand, devise a plan, carry it out, look back — a card for your
    own problem with your notes in each phase, and Pólya's own questions in any phase you leave empty
  - *Start-up strategies* (Zeitz): get your hands dirty, make it easier, the penultimate step and wishful thinking,
    each worked on a sample problem for the n you type — the sum of the first n odd numbers (L-shapes round a
    square), handshakes (every pair joined round a circle), the locker problem (the open lockers are the squares) and
    a take-1-to-3 stones game (the lost piles are the multiples of 4)
- **⇅ Algorithms** — algorithms and data structures, traced step by step with every count shown
  - A step slider on every trace: rows, table rows, graph and tree states, calls and board positions appear one
    step at a time (the newest one highlighted), and the answer is only stated on the last step
  - *Sorting*: bubble, insertion, selection, Shell, merge, quicksort (Lomuto), heap and counting sort — one row
    per pass, split, merge or partition, with arrows showing where every value moved, the partition being worked
    on bracketed, comparisons and swaps counted, and the complexity explained; as cells, as bars, or as **Code**
  - *Searching*: binary search with lo / mid / hi on every step (sorting the input first if needed) and linear search;
    as cells or as **Code**
  - The **Code** view (sorting and searching) runs the algorithm as a short Python-like program, one line per step of
    the slider, like a debugger: the array in plain cells under their indices, each index variable pointing at its
    cell (↑ i, ↑ j, ↑ lo, ↑ mid, ↑ hi …), the line about to run marked ▶ in highlighted code, every variable with its
    value (the call stack too, for quicksort and merge sort), and each test written out with the numbers in
    (`a[j] > a[j + 1] → 7 > 1 → True`). Colour only repeats the names: each variable has one colour for its arrow,
    the cell it points at and its name in the code. **Names** gives the variables aliases (`i = left, j = scan`, any
    alphabet, up to 10 characters): the code, the pointers, the variables and the tests all use the new names, in
    the old colours, and the code shrinks to fit its box if they make it longer. Whole names only, so `min` and `in`
    stay, and a keyword argument such as `key=` is left alone
  - *Patterns*: two pointers (a pair with a given sum, the two lines that hold the most water, the rain trapped
    between bars, removing duplicates in place with a slow and a fast pointer, the Dutch national flag's three-way
    partition), Floyd's fast and slow pointers (meeting in the loop, then at its entrance — the repeated number),
    sliding windows (k neighbours, the longest run without a repeated character, the shortest run whose sum
    reaches S), prefix sums with a map (subarrays that add up to k, negatives allowed), a monotonic stack (the next
    greater value, also wrapping round to the start) and Kadane's maximum subarray — pointer names under the cells,
    one row per move
  - *Graphs*: type edges like `A-B 4, B-C 2`; BFS (levels, queue), DFS (recursion stack), Dijkstra (distance
    table, shortest-path tree), Bellman–Ford (negative edges, early stop, the negative cycle named), Floyd–Warshall
    (all-pairs table, each improvement marked with the vertex it went through), Prim and Kruskal (minimum spanning
    tree, cycle checks), union–find (sets after every edge) and Kahn's topological sort (layered drawing, cycle
    detection); directed or undirected
  - *Trees & heaps*: binary search trees with all four traversals (a repeated key goes right), AVL trees with balance factors and
    LL/RR/LR/RL rotations, and min/max-heaps built by heapify — the tree and the array side by side
  - *Stacks, queues, hashing*: push/pop/peek traces, and hash tables with chaining or linear probing
    (probe sequences, collisions, load factor)
  - *Dynamic programming*: LCS, edit distance, 0/1 knapsack and coin change as filled tables with the
    traceback path — and greedy coin change shown failing where it does; the number of ways to make change (a row
    per coin) and the ways to climb a staircase 1 to k steps at a time
  - *Recursion*: call trees for Fibonacci (repeated calls marked — or cut short with memoisation), factorial and
    the towers of Hanoi (every move numbered); N-queens by backtracking (the first steps, dead ends, the board and
    the number of solutions); subset sum as a take / skip tree with branches over the target cut; divide and
    conquer as *Split the farm*: a width × height farm drawn to scale, each call marking out the biggest squares that
    fit and recursing on the striped strip left over, until a strip splits evenly; the last square is the gcd
    (Euclid's algorithm), laid over the whole farm as a grid of equal plots
  - *Strings*: naive matching (every shift), KMP (prefix table, shifts that skip what is known to match) and
    Rabin–Karp (rolling hash, spurious hits) — character comparisons counted against the naive algorithm
  - *Complexity*: the master theorem with the recursion tree and the work on each level, and growth rates
    from log n to n! with running times at 10⁸ operations per second; and *Big O & co.*: type f(n) and g(n)
    (`3n^2 + 5n + 20`, `n log n`, `2^n`, `n!`, with log meaning log₂) and pick O, Ω, Θ, o or ω. The ratio f/g, followed
    far out, decides whether the relation holds. For O, Ω and Θ the graph shows f against c·g (or between c₁·g and c₂·g)
    with the witnesses c and n₀; for o and ω, which must hold for every c, it shows f/g passing three c's, each with
    its own n₀. A relation that fails is drawn too, shaded red from the n where f breaks out for good.
- **∑ Formulas** — type LaTeX with a symbol palette and live preview; rendered with MathJax
- **📈 Graphs** — plot up to 6 functions `y = f(x)` with ranges, grid, auto-scaling and asymptote handling
- The tools sit in four menus on the top bar: **Arithmetic** (models, with place value among them, and mental math), **Geometry** (geometry,
  school geometry, coordinate geometry, vectors, trigonometry, trig identities, 3D), **Algebra** (formulas, graphs, functions, equations, polynomials, powers & logs, sequences &
  series,
  matrices, complex numbers, analysis, derivatives, integrals, applied calculus, ODEs, numerical methods) and
  **Discrete** (number theory, combinatorics, graph theory, logic, tactics, strategies, algorithms, statistics, inference), plus
  **Practice** by area and **Games**, apart from the tools, by the sense each builds: number sense (estimation, quick
  look, make the target, closer to?, divisible by?, prime slice, Kakooma), fraction sense (make a whole, equal amounts, fractions on the line, shade the
  fraction), algebra sense (balance the scales, guess my rule, growing patterns, equal expressions), which tool? (word problems, fractions, equations, quadratics), find the crux (word problems, equations), shape sense
  (the geoboard, guess the angle, missing angles, lines of symmetry, sort the shapes, cube nets) and graphs & charts (plot the point, make
  the bar chart, graph stories, draw the gradient) and graph sense (one stroke, colour the graph, shortest route,
  connect the towns) and algorithm sense (be the sort, be the search, be the DP, be the binary search, be the two pointers, be the sliding window, be the backtracking, be the topological sort, name the pattern) and data structure sense (be the heap, be the tree, be the monotonic stack, be the union-find) and system design sense (be the cache, be the load balancer, be the hash ring, be the rate limiter, be the replicas, be the message queue, name the component). In the Shapes tab the games are a group of their own, before the live
  pieces
- **🔍 Find a tool**: Ctrl+K (when nothing is selected) or `/` searches every tool, every tab and names inside them
  ("Dijkstra", "Дейкстра", "quadratic") in the current language, and opens the tool on that tab
- **🎛 Live pieces**: the first group of the Shapes tab, and on the board they answer clicks — click the middle of
  one to use it, drag its edge to move it, and every change is saved with the board and can be undone. The games
  among them are all laid out alike: along the top, the row of puzzles with their stars (each opens once the
  one before it has a star) and ∞ Endless (✏️ Free play on the geoboard); under it, the round's dots, or in the
  endless run its levels (easy, medium, hard) and the streak; along the bottom, the game's own buttons, then Check or
  Next → (Next round after a round), the sound and 🌙 calm switches and the discoveries so far. They answer alike too: a miss shakes
  the picture with a red flash and says why, a right step glows, a puzzle done cheers in proportion to its stars (one
  star is a pop with a nudge to try again, three a big burst), a streak of 5, 10, 25 or 50 gets a burst of its own, and
  the ninth star brings up a panel with every discovery made and the way on (the endless run, free play, or again from
  the first puzzle):
  - *Clock with hands*: drag either hand (they're geared, like a real clock), digital time on or off, snap to five
    minutes, 🎲 for a random time to read
  - *Dice to roll* (one to three, with the totals so far), a *spinner to spin* (2–10 sections, counts per section) and
    a *coin to toss* (heads and tails counted)
  - *Fractions to shade* (a circle or a bar in 1–12 parts, the fraction written under it), a *ten frame* (or two)
    with red and yellow counters that reads 3 + 1 = 4, and a *hundred square* to colour by hand or show the multiples
    of 2–12; with Jumps on, a tap picks a start and +1, +10, −1 and −10 (or a tap on the square next door) jump from
    it, each jump an arrow beside the numbers (green up, red down) over a trail of the squares visited, the sum written
    under it jump by jump and as one (100 − 10 − 10 − 10 − 1 − … = 64, 100 − 36 = 64), and Replay draws the walk again
    a jump at a time
  - *Dot multiplication*: two rows of k squares for numbers from k to 2k; tap a square to fill the dots through it,
    and the four steps — add the dots, count each as 2k, multiply the empty squares, add — work out the product
  - *Graph with sliders*: type functions on the board; every letter in them (a, b, c, k…) gets a slider with its own
    range and a ▶ to play it; a point to slide along the curve with its coordinates and tangent gradient; scroll to
    zoom, drag to move
  - *Chance experiment*: a coin, a die (4 to 20 sides), two dice, a spinner or a bag of coloured counters, run ×1, ×10,
    ×100 or ×1000 at a click (up to a million); the results as counts or relative frequencies against theory, and
    "over time" one outcome's relative frequency settling on p on a log scale
  - *Comparing with blocks*: two towers of 0 to 10 blocks over number cards; pick <, = or > (green when right), and
    "Join with pencils" slides the towers to a middle line and joins their tops and bottoms, which draws the sign
  - *Comparing fractions*: the same for two fractions, as bars of equal height cut into 1 to 12 parts with the shaded
    parts as the towers; "Same-size pieces" cuts both bars into the lowest common parts (2/3 and 3/4 as 8 and 9
    twelfths)
  - *Shade the fraction*: a shape cut into equal pieces, or a set of counters, and a fraction of it to shade; tap
    pieces, then check. Right first time earns three stars, and the endless run keeps a streak of shapes shaded right
    first time. Four discoveries (pieces not side by side, twenty or more pieces, a fraction of a set, ten in a row)
  - *Balance the scales*: one or two scales that balance with shapes and weights on their pans; set what each shape
    weighs with − and +, then weigh: the scales tip as those weights would make them, with each pan's total beneath.
    Balanced at the first weighing earns three stars, and the endless run keeps a streak of puzzles balanced at the
    first weighing. Four discoveries (a shape on both pans, two shapes at the first weighing, a shape of 10 or more,
    ten in a row)
  - *Guess my rule*: a machine with a hidden rule; put in numbers from 0 to 10 and see what comes out in a table,
    then tap in what it makes of a number too big to put in, or what went in; once answered the machine shows its rule.
    Right first time earns three stars. Four discoveries (0 put in, the rule found from two numbers, backwards right
    first time, ten in a row)
  - *Growing patterns*: figures 1, 2 and 3 of a pattern of squares; build figure 4 by tapping squares on a grid
    (anywhere on it, as long as it is the shape), or tap in how many squares figure 10, 20 or 50 has, or which figure
    has so many. Right first time earns three stars, and the figures then colour the part that stays and the part
    that grows. Four discoveries (figure 50, a pattern that isn't a step each time, which figure, ten in a row)
  - *Equal expressions*: cards to pair up, each with the simplest way to write it — x + 4 + x with 2x + 4, 3(x + 2)
    with 3x + 6, x · x with x² — with a near miss on the board too (2x + 3 beside 2(x + 3), x + x beside x · x). A board
    cleared with no misses earns three stars. Four discoveries (a clean board, the near miss left alone, products and
    powers with no misses, twenty pairs in a row)
  - *Fractions on the line*: four or five fraction cards to put on a line from 0 to 1 (or 2): tap a card, then the
    line. Check shows where each really is, joined to where it was put; in order earns two stars, in order with every
    card within 5 % of its place three, and the endless run keeps a streak of lines put in order. Four discoveries
    (every card within 3 %, nearly 1 just below 1, more than 1 just past it, ten in a row)
  - *Equal amounts*: cards to pair up — a fraction and its picture, a fraction and an equal one with bigger numbers —
    or to put in threes: a fraction, its decimal and its percentage. Tap the cards that go together; a board cleared
    with no misses earns three stars, and the endless run deals board after board with a streak of groups made without
    a miss. Four discoveries (a clean board, one under 20 seconds, a board of threes with no misses, twenty in a row)
  - *Make a whole*: a bar with fraction tiles already in it and a gap to the target; tap tiles of the puzzle's family
    to fill it (tap one in the bar to take it out), too much showing red past the end. An exact fill earns two stars,
    the fewest tiles there can be three; the endless run keeps a streak of puzzles filled with the fewest tiles first
    time. Four discoveries (one tile that fits, three sizes in one fill, six or more of one size, ten in a row)
  - *Closer to?*: a number or a calculation and two or three benchmarks; tap the nearest, and a little line shows
    where the number really is between them. Nine rounds of eight earn stars for how many were right; in the endless
    run a bar runs down for every question, four seconds at first and a tenth less with every right answer in a row,
    and running out counts as a miss. Four discoveries (within a second, a perfect round, an estimate within 2 %, ten
    in a row)
  - *Divisible by?*: a number and a row of divisors; tap every one that divides it and check. One chosen wrongly turns
    red with the number divided by it and what is left over, and right ones with some missing are told there are more.
    Right at the first check earns three stars, at the second two; the hint — the Divisibility tab's test for one
    divisor applied to this number (its last two digits, its digit sum) — costs one. Nine puzzles open in turn (2, 5
    and 10; then 3 and 9; then 4, 6 and 8), and the endless run keeps a streak of numbers right first time without the
    hint. Four discoveries (every divisor, a trap such as even but not by 4 seen through, all found within five
    seconds, ten in a row)
  - *Prime slice*: numbers are thrown up across the stage and fall; swipe across or tap every one that isn't prime
    before it falls, and let the primes fall, for they are bombs. A number cut splits at its smallest prime factor
    (21 = 3 × 7), and a piece that isn't prime yet is thrown up again to be cut in its turn, so 12 goes 2 × 6 and then
    2 × 3. A prime cut and a number not prime let fall are slips: none earns three stars, one two. Nine waves open in
    turn, from 2–20 one at a time and slowly to 2–200 three at once and fast, with more and more numbers that only look
    prime (odd and not a multiple of 5: 49, 51, 91); the endless run keeps a streak of clean waves, and against the
    clock the numbers come a fifth faster. Four discoveries (two in one stroke, a piece cut again, a number only 7 or
    more divides, ten clean waves in a row)
  - *Kakooma*: a few numbers round a circle, one of them the sum of two others (on hard their product); tap it. The
    answer turns green with its two parts ringed; a wrong tap turns red and says why: one of the two parts, a number
    that would need another twice (8 beside 4), a sum among products, or not made from two others at all. No miss
    earns three stars, one two; the hint rings one of the parts and costs one. In a grid, four sets sit in the
    corners and each answer goes into the middle, solved last. Nine puzzles open in turn (two sets and a grid at each
    level), and the endless run keeps a streak of sets done with no miss and no hint. Four discoveries (a trap seen
    through, a whole grid with no miss, a set within four seconds, ten in a row)
  - *Number rain* (two games, *+ and −* and *× and ÷*, each with its own ladder): tiles with a number fact on each
    (8 + 5, 7 + □ = 10, 6 × 7, 56 ÷ 7) fall down the stage, and the ringed one, always the one nearest the floor, is
    answered on the digit tiles under the stage or on the keyboard before it lands, so no fact can be put off. What
    is typed is judged digit by digit: 4 could still become 42 and waits, 48 is wrong at once. A right answer clears
    the tile; a tile that lands stays as a block with its answer on it, and the tiles after it in that column have
    less far to fall. A fact missed comes back once at the end of the wave, ringed in orange, and got right then its
    block goes. With nothing in the air the next tile comes at once, so a quick player is not kept waiting. No slip
    earns three stars, one or two slips two. Nine waves open in turn: sums and differences within 10, the bonds to
    10, past ten, the bonds to 20 and 100, then mixed and faster; and the tables of 2, 5 and 10, their divisions, 3
    and 4, 6 to 9, the divisions, 11 and 12 with the squares. When the wave is over its facts are listed, right (a
    quick one marked ⚡) and still to learn, each with its answer. Every answer goes into the learner's *book of
    facts*, kept in the browser and following a signed-in account: a fact is fast once it has been right within
    three seconds three times in a row, and the endless run draws with the book in hand, the facts last missed four
    times as often as the fast ones. In calm the tiles fall half as fast again more slowly. Four discoveries (five
    quick answers in a row, a block dug out, a whole wave right and quick, ten clean waves in a row)
  - *Gate run* (two games, *+ and −* and *× and ÷*, each with its own ladder, on the same facts and the same book
    as Number rain): a road of three lanes seen from behind a runner, a fact on the sign overhead, and a row of
    three gates coming up the road, a number on each: the answer and two slips a learner might make (36 and 48 for
    6 × 7). A lane tapped, or 1, 2 or 3 pressed, sends the runner dashing through that gate at once, and the time to
    that pick is the time the fact took; the arrow keys steer and ↑ dashes. The right gate turns green; a wrong one
    red with the right one shown, and the fact comes back once after the rest. A row left alone arrives in its own
    time and the runner goes through the gate of the lane it is in. No slip earns three stars, one or two two; the
    run's facts are listed at the end, right and still to learn. Four discoveries (five quick gates in a row, a
    fact missed and then right, a whole run right and quick, ten clean runs in a row)
  - *Join up* (two games, *sums* and *products*): number tiles on a grid of four by four, slid all together by a
    swipe or an arrow key. In the sums game two tiles that meet join into their sum while it is no more than the
    target (3 and 4 make 7), and a pair that makes the target (7 and 3 for 10) is cleared and counted; in the
    products game two tiles join into their product while it still divides the target (2 and 3 make 6), and a pair
    that makes it (4 and 6 for 24) is cleared. Tiles that do not belong together only block each other, a new tile
    comes after every slide, and the line under the grid says what the last slide joined and what that tile still
    needs. The round ends when the row of dots is full (three stars) or nothing can move (two stars if the ringed
    dot was reached, else one). Nine rounds a game: 10 from small tiles and from any, 20, 100 in tens and in fives;
    and 12, 24, 36, 48, 60, 72, 100, 120 and 144 from their factors. The board keeps the slides, so its undo takes
    one back. Four discoveries (two pairs in one slide, a round in very few slides, a grid never crowded, ten
    rounds finished in a row)
  - *Make the target*: tap the cards and signs to build a sum, and what it makes shows as it grows. A sum that makes
    the target earns two stars, a second, different way the third (3 + 4 and 4 + 3 are one way), and the hint — the
    first step of one way — leaves one; the endless run keeps a streak of puzzles made without a hint. Under the
    cards, a way to think about the level stays in view: the target as two parts (a number bond), then a times fact
    near it and the difference made up, then the last step as two numbers each made from its own group of cards. Four
    discoveries (two ways, every card used, made within 15 seconds, ten in a row)
  - *Quick look*: dots flash and hide, and the player taps how many. Nine rounds of five (up to 6; ten frames, dice
    and groups up to 12; two frames or three groups up to 20) earn stars for how many were right, a second look
    capping them at two; the endless run's flash gets an eighth shorter with every right answer in a row. After each
    answer the dots come back coloured by group; four discoveries (a full frame, three groups at a glance, an answer
    within a second, ten in a row)
  - *Number line estimation game*: a number, a line with nothing on it but its ends, and a pin to drag; let go and the
    number's real place shows with how far off the pin was. Nine rounds of five (easy, medium, hard) earn up to three
    stars for how close they come on average (showing the half-way mark caps them at two), and an endless run at any
    level keeps a streak of pins within 5 % and the best streak; four discoveries (a bullseye, the middle of the line,
    a round all within 3 %, ten in a row)
  - *Geoboard*: a dot grid to make shapes on by tapping, with the area and perimeter following the shape and each
    side along the grid labelled with its length. Free play says when a shape shows something: a square, a tilted
    square, the same area as the last shape with a different perimeter, or the other way round (four discoveries,
    kept in the browser). Nine puzzles — rectangles, triangles, then shapes with an area and a perimeter, each the
    practice question of its level — earn up to three stars, a miss or a peek at the numbers costing one, and a
    puzzle opens once the one before has a star
  - *Guess the angle*: an angle drawn, and its size typed in degrees by eye; check, and its real size shows with the
    guess drawn beside it, dashed. Nine rounds of five (an arm along the bottom, turned any way, reflex) earn up to
    three stars for how close they come on average (5° or less three, 10° two), and the endless run keeps a streak of
    guesses within 10°. Four discoveries (spot on, a right angle seen for what it is, a reflex angle within 5°, ten in
    a row)
  - *Missing angles*: a figure drawn to size with its angles marked and one to find, typed in degrees. A wrong answer
    on arms from a point draws the arm it would make, dashed, so it can be seen to be too big or too small. Right
    first time earns three stars. Four discoveries (a whole turn's last angle, one under 30°, an isosceles base angle,
    ten in a row)
  - *Trig builder*: a ladder against a wall, a ramp or a pole's support cable, drawn to scale, with an angle and a
    side given and a side or the angle to find, solved a step at a time on the picture: tap the sides as they are
    asked for (hypotenuse, opposite θ, adjacent) and each takes its name; choose sin, cos or tan; choose the
    rearrangement (× or ÷, or the inverse). The scaffold fades: easy names all three sides, medium the two that
    matter, hard none (and may ask for the angle). θ is at the foot or the top, so opposite and adjacent swap. A
    wrong side is told what it is, a wrong ratio what it joins, and a wrong rearrangement is worked out and drawn
    beside the side, so a wall taller than its ladder can be seen to be impossible (or sin⁻¹ of more than 1 to have
    no answer, or tan⁻¹ upside down to be the other angle). "Why?" steps through the method on a small
    triangle of its own, so as not to give the puzzle's sides away, opening at the step the puzzle is on: hypotenuse,
    opposite, adjacent, the swap when θ moves corner, SOH CAH TOA, the rearrangement and the sense check; it costs no
    stars. No misses earns three stars. Four discoveries (θ at the
    top, a division, an angle found, ten in a row)
  - *Round the unit circle*: a point P dragged round a circle of radius 1 (or turned 15° at a time with the arrow
    keys), its across drawn as cos and its up as sin as it goes. Easy: put P at an angle (30°s and 45°s, all the way
    round), then pick its coordinates from four; a wrong pair is drawn, in orange, where it really is. Medium: solve
    sin θ = ½ or the like by putting P at both of its angles from 0° to 360°, the line sin = ½ dashed across the
    circle. Hard: no line; tan, drawn where the line through P meets the tangent at 1; sin or cos 0 or ±1; and an
    equation whose other ratio's sign leaves one angle. A wrong angle is told how far to turn, or what its ratio
    really is there and whether only the sign is wrong. "Why cos and sin?" steps through the reason on the
    picture: the right-angled triangle under P with hypotenuse 1, its up lit as sin, its across lit as cos, P as
    (cos θ, sin θ), the signs in each quarter, and on a tan puzzle tan as up over across; it costs no stars. No misses
    earns three stars. Four discoveries (a point with
    both coordinates negative, tan, one angle picked by a sign, ten in a row)
  - *SOH CAH TOA*: a bare right-angled triangle with whole sides (3, 4, 5 and the like), θ at one of its sharp
    corners, and sin θ, cos θ and tan θ each built as a fraction: drag a side's length into the top or the bottom,
    or tap two sides, top first. A wrong fraction is told what it is (that's cos θ; upside down; none of the three)
    and its two sides are named on the triangle, opposite, adjacent or hypotenuse. Easy lies flat with θ at the
    bottom and the mnemonic shown; medium turns the triangle any way and moves θ; hard gives one ratio (cos θ =
    24/25) with the sides unlabelled: drag its two numbers onto their sides, choose the third side from four lengths
    (the sides added, taken away, and Pythagoras the wrong way round, each drawn on the side and told why), then
    build the other two. "Why?" steps through the right angle, opposite, adjacent, the swap, SOH CAH TOA and on hard
    why Pythagoras holds (the same steps as the geometry tool's, opening there on the third side), on a small
    triangle of its own; it costs no stars. No misses earns three stars. Four discoveries
    (all three ratios, a triangle on a slant, a whole triangle from one ratio, ten in a row)
  - *Discover trig*: sin, cos and tan found before they are named. Easy keeps θ and lets the size go: drag the
    triangle's top corner to grow or shrink it on a grid, measure it into a table at three sizes or more, then make a
    new column from two sides (a side, + − × or ÷, another side) and claim the one that is the same in every row.
    Trying costs nothing; a claim that changes costs a star; the ratio found is named (opp ÷ hyp is sin 37°), upside
    down too. Medium keeps the hypotenuse at 10 and turns θ: measure as it turns and stop at the angle where a ratio
    has the value asked (opp ÷ hyp = 0.5 at 30°). Hard uses it: a triangle too big to measure, one side known, a
    small triangle with the same angle measured beside it, and four lengths to choose from (the same difference,
    the ratio upside down and the wrong side told why). "Why?" steps through the level's idea with a picture (sides
    double, so only a fraction keeps up; with hyp 10 the ratio is read off a side; the big triangle is the small one
    grown). Five discoveries (the size not mattering, a ratio upside down, the angle deciding, a side out of reach,
    ten in a row)
  - *Discover Pythagoras*: a² + b² = c² found before it is named. Easy draws a right triangle on a grid with a
    square on each side, its area written in it: drag the ends of a and b to change the shape, measure three
    triangles or more (a and b each changed, so no rule holds by accident), then make a rule (a or a², + − or ×, b
    or b², against c or c²) and claim it when it holds in every row; trying is free, a rule claimed that fails costs
    a star. The later puzzles make a shorter side the same way (c² − a² = b²). Medium keeps a and b and opens or
    closes the corner between them, the table showing c² against a² + b² with <, = or >: stop where they are equal
    (only at 90°), or where c² is more or less. Hard uses it: two sides measured, the third out of reach, four
    lengths to choose from (the sides added or taken away, the square left unrooted, the squares the wrong way round,
    each told why). "Why?" steps through the squares, the proof, the corner and the square root with pictures. Four
    discoveries (any shape, the squares telling a right angle, a side out of reach, ten in a row)
  - *Discover the unit circle*: sin and cos past 90° found from the first quarter before they are told. Easy puts
    P on a circle of radius 1 in the first quarter and draws its mirror Q in another quarter (across the up axis,
    through the centre or across the across axis): drag P, measure three angles or more (θ, P's x and y, Q's angle,
    x and y), then make a rule for Q (180° − θ, 180° + θ, 360° − θ or 90° + θ; x, −x, y or −y for each coordinate),
    each part lit green or orange row by row, and claim it when it holds in every row; trying is free, a rule claimed
    that fails costs a star, and the one found is named (sin(180° − θ) = sin θ, cos(180° − θ) = −cos θ). Medium lets
    P go all the way round: an angle's sin or cos is given, measure as P turns and stop at the other angle with the
    same value. Hard uses it: sin or cos of an angle past 90° out of reach, from the first-quarter angle it mirrors,
    four values to choose from (the sign wrong, sin and cos swapped, both, each told why). "Why?" steps through the
    mirror, the signs of each quarter, the twin angles and the reference angle with pictures. Four discoveries (every
    angle, each value twice, past 90° without measuring, ten in a row)
  - *Tile it: tessellations and tangrams*: which shapes cover a floor with no gaps and no overlaps. Easy puts copies
    of one regular polygon round a point, one at a time, the angles adding up as they go (a gap shown orange, an
    overlap red), and asks whether it tiles: only when its angle goes into 360° exactly, so only triangles, squares
    and hexagons. Medium fills the gap round a point where polygons already meet from a palette (triangle, square,
    hexagon, octagon, twelve-gon) until the angles make 360° exactly; one that would go past it is drawn red and costs
    a star. Hard is the tangram: drag the pieces from the tray onto a grey outline, turn them a quarter or flip them
    (arrow keys, R and F work too), made when the pieces cover it exactly, parts covered twice shown red; the ladder
    goes from two small triangles to all seven pieces in their square, and the endless run lays 3 to 5 pieces at
    random. Each piece and outline is a set of quarter cells (grid squares cut by their diagonals), so the check is
    exact. "Why?" steps through the full turn, the angle of a regular polygon, mixed points and area with pictures.
    Four discoveries (only three tile alone, a full turn at every point, area kept by moving, ten in a row)
  - *Sort the shapes*: two overlapping rings, each asking one thing of a shape (four sides; all sides equal; four
    right angles; two pairs of parallel sides; a right angle), and a row of six shapes with their marks; tap a shape,
    then a ring, the middle where they overlap, or outside. A shape put wrong goes back to the row. The middle fills
    with the shapes that have both, so the rule is found by hand: a square is a rectangle and a rhombus at once.
    Nine boards over three pairs of rings, no misses for three stars; four discoveries (no misses, under 30 seconds,
    into the middle first time, ten in a row)
  - *Lines of symmetry*: a shape with six or more lines through its middle, the diagonals among them; tap every line
    it folds onto itself along (none is an answer too), then check. A line chosen wrongly turns red with the shape
    folded over it, dashed, so the halves can be seen not to meet. Right at the first check earns three stars. Four
    discoveries (no mirror line at all, the diagonals left alone, six or more lines, ten in a row)
  - *3D views*: reconstruct a solid from top, front and right-side drawings. Easy, Medium and Hard modes offer endless generated block puzzles, using a 3 × 3 isometric builder with three-axis drag rotation, tap-to-build controls, undo, solution reveal and feedback on silhouettes and visible step edges. Alternative solids are accepted when all three views match.
  - *Cube nets*: six shapes of six squares; tap the ones that fold into a cube, then check. A shape that doesn't fold
    shows in red the squares that land on the same face, and once the board is right each net colours its opposite
    faces alike. The last three puzzles fold one net in the mind: tap the face opposite ★, pair by pair. No misses
    earns three stars. Four discoveries (a board with no misses, a net without four in a row, every pair of opposite
    faces first time, ten in a row)
  - *Plot the point*: a coordinate grid and a point to tap — (3, 5) in the first quadrant, then in all four, then the
    fourth corner of a rectangle whose other three are drawn. The point then shows with dashed lines from the axes, and
    a tap on (y, x) is told it has the numbers the wrong way round. Nine rounds of five earn up to three stars (every
    point found three, all but one two). Four discoveries (a point on an axis, both numbers negative, a rectangle's
    fourth corner, ten in a row)
  - *Make the bar chart*: how many of each fruit, and a bar for each to raise to its number against a scale in ones,
    then twos or fives, then tens or twenties — tap the column at a height, or use the arrow keys on a bar. The bars
    still wrong at a check turn orange with a dashed mark where they should reach, and a bar raised to its number of
    lines is told what each line is worth. Right at the first check earns three stars. Four discoveries (a bar of 0, a
    scale in tens or more, a bar between two lines, ten in a row)
  - *Make the diagram*: the numbers given and the diagram drawn — a picture graph (tap where a row's last face goes,
    the left half of a place for half a face), a line graph of the temperature (tap or drag each hour's point), a pie
    chart (drag the dots on the edge until each fruit's slice is its share of 360°); arrow keys on every row, point
    and dot. Wrong parts turn orange, and as many faces as the number, a point as many lines up as degrees, or a
    slice of as many degrees as children is told what each is worth. Nine puzzles, three of each, and an endless run.
    Four discoveries (half a face, a point between two lines, a pie right first time, ten in a row)
  - *Graph stories*: a walk from home told part by part, and its graph of the distance from home against the time
    built from pieces — walking away climbs gently, running steeply, a stop is flat, coming back goes down. The parts
    drawn wrong turn red, with why the first one is. Right at the first check earns three stars. Four discoveries (a
    stop drawn flat, walking and running told apart, a walk back home, ten in a row)
  - *Draw the gradient*: a point A and a gradient (1 to 3, then up or down, then fractions); tap a second point B and
    the line runs across the grid. Checked, the step from A to B shows as a triangle, and a line along over up, the
    wrong way or straight up is told so; any point of the line will do. Right at the first check earns three stars.
    Four discoveries (a negative gradient, a fraction, B further than one step, ten in a row)
  - *One stroke*: a graph to draw without lifting the pen or going over an edge twice — tap a vertex to start, then
    the next along an edge not drawn yet. Getting stuck with edges left is a miss, told when the start was the trouble
    (with two odd vertices the stroke must start at one); on the hard level some graphs can't be done, and the player
    says so. No misses earns three stars. Four discoveries (a stroke back where it began, one from an odd vertex, an
    impossible graph seen at once, ten in a row)
  - *Colour the graph*: pick a colour, tap vertices to give it to them, and check; edges whose ends match turn red.
    Two colours, then three, then the fewest to find (a right colouring with more is told it can be done with fewer).
    Right at the first check earns three stars. Four discoveries (two colours, three for triangles, four, ten in a row)
  - *Shortest route*: tap the places of a route from the green place to the orange one, its roads added up as it
    grows; a longer route is told by how much, and the one with the fewest roads that fewest isn't shortest. Right at
    the first check earns three stars. Four discoveries (a detour that pays, one of two shortest routes, five roads or
    more, ten in a row)
  - *Connect the towns*: tap roads to build them until every town is joined as cheaply as can be; a town left out, a
    loop (its roads turn red) or a dearer network is told so. Right at the first check earns three stars. Four
    discoveries (a cheap road left out for making a loop, a town with one road, twelve towns, ten in a row)
  - *Circuit lab* (#841; Discrete → Computer, and the Computer stage of the Software engineer goal): gates dragged from a
    tray onto a board, wired by dragging from an output pin to an input pin, a wire tapped to cut it, a gate dropped in
    the bin; switches tapped to flip, lit wires and lamps carry a 1. A truth table beside the board marks each row right
    or wrong, and a row tapped sets the switches. Seven puzzles (NOT, AND and OR from NAND only, XOR, a half adder, a full
    adder, a selector) are won the moment every row is right, three stars for the fewest gates; free play has every
    gate. A loop that never settles shows ? on the lamps (a discovery). Memory (#842): the board keeps what its gates
    last settled to, so a loop that settles remembers; four more puzzles (an S–R latch from two NORs, a D latch, a D
    flip-flop that changes only as Clk goes from 0 to 1, a counter bit that flips each time) are timing strips, their
    rows run in turn from power-on, "–" where either value will do, a row tapped replaying the rows before it
    Chips (#843): a solved puzzle's circuit comes back as one part with named pins (full adder, selector, D flip-flop,
    counter bit, 4-bit adder, ALU slice), and a constant 1 feeds a carry in. Six more puzzles: a 4-bit adder from full
    adders, subtracting by adding the opposite plus one, an ALU slice (AND, OR, +, −), a 4-bit ALU with a zero flag, a
    4-bit register with Load, a 3-bit counter. Numbers of several switches are read in decimal in the table, which
    shows a few chosen rows while every row (up to 1024) is checked; free play offers each chip once its puzzle is passed
  - *Build a system* (#853; Discrete → Computer, and the first lab of the Computer stage of the Software engineer
    goal): a motherboard on a desk in 3D, turned by dragging the desk. Its CPU socket, two memory slots, card slot,
    drive ports and back-panel ports (four USB, display, sound out and in, network) take devices from a tray: CPU,
    memory, SSD, hard disk, graphics card, keyboard, mouse, game pad, camera, microphone, sensor, display, speakers
    and a network link. Each plug goes only into a port of its kind, and a cable runs from the device on the desk. Tap a
    device to pull it out; drag it to another port to move it. The graphics card brings its own display port. Eight
    missions are small systems: one that starts up, a calculator, a music player, a web server, a game console made
    from an office computer, a security camera, a weather station, and two computers on a network. The power button
    sends the signal from the bus to each link in turn: green where it gets through, red where it stops at the first
    missing or misplaced device. Stars count the runs and the spare devices. Notices: plugs by kind, a moved device,
    the display on the card.
  - *Disks and RAID* (#854; Discrete → Computer, and the Computer stage of the Software engineer goal): drives in a
    rack in 3D, each drive's front showing the blocks it holds, as RAID 0 (striped), 1 (mirrored) or 5 (striped, with a
    rotating parity block that is the XOR of its stripe). Tap a drive's handle to pull it out: it slides forward, its
    blocks go grey, and the lab says whether the file still reads. Drag the new drive into the empty bay, then tap each
    blank cell to rebuild it: a copy from the mirror, or the XOR of the rest of its row, the working written out bit by
    bit. Five puzzles: rebuild a mirror; a dead RAID 5 drive worked out by hand with four bit switches; rebuild RAID 5
    on four drives; and two design puzzles, where the file must live through losing any one drive with as few drives as
    can hold it (RAID 5 on three when a drive holds half the file, a two-drive mirror when it holds all of it).
  - *Virtual memory* (#859; Discrete → Computer, and the Computer stage of the Software engineer goal): the page
    table, three or four frames of real memory (sixteen bytes each, coloured by the page they hold) and the disk with
    the program's eight pages. An address is shown as page bits and offset bits; translate it by tapping the very byte
    it names (a wrong frame or offset is explained). Place each page asked for by tapping its frame: a hit, a free
    frame, or the one FIFO or LRU throws out. Four puzzles: translate three addresses, FIFO and LRU by hand on one
    string (7 against 6 faults), and Belady's anomaly, FIFO faulting 9 times with three frames and 10 with four
    (Stallings 8.3; Tanenbaum 6.1). Free play asks for pages from the disk.
  - *The pipeline* (#858; Discrete → Computer, and the Computer stage of the Software engineer goal): instructions
    against ticks, each row its fetch, decode, execute, memory and write-back. An arrow runs from the cell that makes a
    register's value to the cell that wants it, red when it points back in time. Tap a row to add a bubble, tap a
    bubble to take it out, drag from one row to a later one to lay a forwarding wire, drag a name to reorder (a move
    past an instruction sharing a register is refused). Four puzzles: stall by hand (9 ticks), forwarding wires (11 →
    7), the load-use bubble removed by moving an independent instruction into the gap, and the two instructions behind
    a jump flushed (Stallings 14.4, 15.5; Tanenbaum 4.5).
  - *Hamming code* (#857; Discrete → Computer, and the Computer stage of the Software engineer goal): seven bits in
    three overlapping circles, or twelve in a row with one line of dots per check. Tap a bit to flip it; every check
    with an odd count of 1s turns red, and the red checks added up (in binary) name the bad bit's place. Five puzzles:
    fill in the check bits of the circles and of the row (data bits stay fixed), find the flipped bit in each, and flip
    two bits yourself to see the code point at a third and "fix" the word into the wrong one (Stallings 5.2;
    Tanenbaum 2.2.4).
  - *Toy boxes* (Blockchain → For little ones, grades 1–4): a hash chain without hex. Four boxes of toys, each with a
    fingerprint of three pictures (a real SHA-256 of its toys and its sticker) and a sticker copied from the box before.
    Swap a toy and the next box's sticker stops matching; a new sticker fixes that box but changes its fingerprint, so the
    break moves on to the end. The friends' boxes underneath keep the old fingerprints.
  - *Everyone's notebook* (Blockchain → For little ones, grades 1–4): five animals each keep a copy of one notebook of
    gifts. Change one copy in secret and Compare: four copies outvote it and fix it. Change three the same way and the
    lie wins, the reason a cheat needs more than half. Your one candy can be given once; a second gift is crossed out
    (a double spend).
  - *Dice race* (Blockchain → For little ones, grades 1–4): mining without hashes. You and three animals roll three dice
    each, one tap one roll for everyone; the first with three the same writes the next notebook page (1 in 36 a roll).
    "I found it!" with dice that don't match is checked in one look and refused: finding is slow, checking is fast.
  - *Secret stamps* (Blockchain → For little ones, grades 1–4): signatures without keys. A stamp book shows each
    friend's own stamp (a shape in a colour); eight notes arrive one at a time, each with a stamp, and you say Real or
    Fake. The fox's fakes have the wrong shape, the wrong colour, or a star with one point too few; every answer says
    what to compare.
  - *Design your coin* (Blockchain → Keys and agreement): name a coin and set its rules (work or stake, block time,
    reward, halving, block size, founder's share), then launch it for 100 block times. Results show blocks kept and lost
    in forks (a block takes 2 s plus its size to spread), average wait for a payment, coins now and in the end, and the
    founder's share, with charts of coins and payments waiting. Six rules can break (blocks too fast, payments jammed,
    coins without end, nobody paid, founder controls a stake chain, founder owns half) and fill the shared rulebook.
  - *Smart contract* (Blockchain → Keys and agreement): the code of a class trip fund (deposit, withdraw, close,
    vote), where "need" checks are switched on and off and withdraw's lines reordered, then deployed: after that the
    code cannot change. Send calls as anyone, see each call run line by line (a failed need undoes it all), or let the
    fox attack. Five rules: no balance check, paying before lowering the balance (re-entry, as in The DAO), no owner
    check, voting twice, and fixing code already on the chain.
  - *Proof of stake* (Blockchain → Keys and agreement): the same sandbox without mining. You lock coins as stake; each slot a
    lottery made from the newest block's hash picks a proposer by stake, the others vote, and votes from 2/3 of all stake
    add the block. Vote twice or propose twice in one slot and half your stake is burned; report Gio when he signs two
    blocks. Eight rules fill a rulebook as you break them.
  - *Run the network* (Blockchain → Blocks and mining): a sandbox where you are one computer in a payment network and
    nothing stops a mistake. Payments arrive in an inbox, about half of them bad (signed with the wrong key, changed
    after signing, more than the sender has, two that together overspend, a copy of one already on the chain). Check
    any payment (🔍 shows the signature sum, the sender's coins and whether it is already in a block), put payments
    in your block, set your own reward, hold to mine with real SHA-256 and send. The other computers judge the block by
    eight rules and, for every one broken, say what happened with the numbers, why the rule exists and what to do
    next time; each rule broken is written into your rulebook (k of 8 found). Meanwhile the rest of the network mines
    too and can leave your block behind. Every part has a ? that explains it.
  - *Mine a block* (Blockchain menu, its own group beside AI): a block card with the hash of the block before, its
    payments, a nonce and its own SHA-256 (real SHA-256, written out in src/math/sha256.ts so thousands of nonces are
    tried in one frame). Tap the nonce for one try or hold it to spin through many; it stops on the first hash with
    enough leading zeros. Tap a payment to take it out or put a waiting one in, which changes the whole hash, and send
    the block to the network, which refuses one that is not mined. Four puzzles: one zero by tapping (about 16 tries),
    two zeros by holding (about 256), a payment added to a mined block so it must be mined again, and three zeros
    (about 4 096). Free play sets the zeros (1–4) and builds each block on the hash of the one sent before.
  - *Break the chain* (Blockchain menu): five mined blocks in a row, each showing the hash of the block before. Tap
    an amount to change it (ten times as much, or back): that block and every later one turn red. ⛏ Mine mines a
    block again; mining one while a block before it is still red is wasted (it breaks again once that block is
    mined). Under the chain the other nodes' copy shows that a repaired chain still differs from theirs. Three
    puzzles: find the changed block (the first red one), change block 2 and repair the chain, and cheat for the
    fewest blocks mined again (the last block).
  - *Sign a transaction* (Blockchain → Keys and agreement): Ana's and Beka's wallets, each with coins and an RSA key
    pair small enough to read (n = 61 × 53 = 3233 and 47 × 59 = 2773, e = 17). Tap coins into a payment, drag a
    private key onto it to sign (s = h^d mod n, h the payment's SHA-256 mod n), and the network's check is written out:
    s^e mod n against h with the sender's public key. Changing the payment after signing, or signing with the other
    wallet's key, fails it. Three puzzles: pay 3 coins, sort four incoming payments into the next block or the bin
    (one changed on the way, one signed with the wrong key), and forge a payment by holding the signature to try every
    s, which works only because n is tiny.
  - *Forks: the longest chain wins* (Blockchain → Keys and agreement): the blocks as a tree, each branch in its own
    lane; tap a block to mine a new one on top of it. The chain every node follows (the longest; on a tie the one seen
    first) is green, and six nodes underneath say which tip they follow. Three puzzles: end a split where two miners
    found block #4 at once, double-spend a payment to a shop with twice the honest network's power (a secret branch from
    before the payment that outgrows the honest chain), and try again with equal power, where the gap never closes.
  - *Talking to devices* (#856; Discrete → Computer, and the Computer stage of the Software engineer goal): a disk,
    an interrupt bell, a DMA controller, the CPU and memory above a timeline of twenty ticks. The clock steps one tick;
    at the right tick the learner acts instead: takes the byte when the disk's light is on (polling), answers the bell
    (interrupts: save, take, return), or sets up the DMA controller first (DMA). Acting too early or stepping past is
    explained. At the end the ticks each way leaves for the program are compared (5, 11 and 16 of 20; Stallings
    7.2–7.5). A fourth puzzle polls a keyboard every k ticks and finds the slowest polling that loses no key.
  - *Skip-count dots* (#862; Discrete → Computer, and the Computer stage of the Software engineer
    goal): the place-value row of base 2 or 3, high on the left, with dots under it. Drag the first dot to where the
    dots start and the second to every k-th column; arcs show each ×b^k jump. A number sits under the row (tap a
    digit to change it); with the dots from 1 its digits close into coloured groups of k, each read as one digit of
    base b^k (binary to base 4, octal and hex, base 3 to base 9 and 27), and the sum of groups times powers of the new
    base shows why. Dots started at 2 still step ×4 but are base 4 shifted, and nothing groups.
  - *The cache* (#855; Discrete → Computer, and the Computer stage of the Software engineer goal): the CPU's requests
    in a row, a cache of four lines, and main memory's sixteen blocks coloured by the line or set each may go in. Each
    request is answered by tapping a cache line (or dragging the block from memory onto it): the line that holds it, a
    hit, or the line it goes in, a miss. A wrong line is explained: its only line (block mod 4), its set, a line still
    free, or the least recently used that must go. The block's address is split into tag and line or set. Hits,
    misses, the hit rate and the average access time (Stallings 4.1's two-level memory) are counted. Five puzzles:
    direct mapped, two-way set associative and fully associative by hand, hit or miss predicted for a loop over an
    array, and a sequence built to thrash a direct-mapped cache but not a two-way one. Free play switches the mapping.
  - *A tiny computer* (#844; Discrete → Computer, and the Computer stage of the Software engineer goal): the
    hypothetical machine of Stallings, Fig. 3.4 to 3.5, worked by hand. Memory holds the program from 300 and the data
    from 940, the system bus has address, data and control lines, and the CPU shows PC, MAR, MBR, IR, AC, the ALU and
    the control unit. Each tap of the clock is one step of the fetch, decode and execute cycle, and its path lights up;
    ▶ runs a whole instruction at a time. Drag an instruction or an address onto a cell, or tap a cell and type into it.
    The I/O module has ports 5, 6 and 7: drag the keyboard's or the display's plug to a port, and tap the cable to pull
    it out. IN or OUT with nothing on its port makes the CPU wait. Six puzzles: the book's program, an adder, the
    book's problem 3.1 with the devices still to plug in, a countdown, multiply by adding, and the larger of two. Each
    halted program is checked on several tests and earns stars by length. Notices: a program that writes into its own
    cells, and waiting on a missing device.
  - *Be the sort*: the player is the algorithm, making each of its decisions in turn: bubble sort's next swap (tap ⇄
    between two neighbours; the compares that swap nothing play themselves from the ▲, and a pass with no swap ends
    the sort), the gap insertion sort's key drops into, the smallest of the rest for selection sort (the first of two
    alike), the run head a merge takes next (a tie from the top run), and the next item smaller than the pivot for a
    partition (it swaps behind the red wall, and the pivot lands by itself). Quicksort is the whole thing: the same
    partition on the bracketed part, then a tap on the pivot to land it at the wall (green from then on), the left
    part before the right, until every pivot has landed; a tap on a landed pivot, on another part or on the pivot too
    soon is refused with its rule. A tap that is not the algorithm's next
    move is not made, and says the rule it broke ("16 and 19 are in order already: bubble sort leaves them"). No miss
    earns three stars, one two. Eleven puzzles open in turn, from bubble sort on five items to quicksort on eight; the
    endless run mixes them, from the three simple sorts on five or six items to all six on eight or nine.
    Seven discoveries (a pass with no swap, a key that stays, the smallest already in place, a run emptied first, a
    lopsided pivot with one side empty — quicksort's O(n²) case — the pivot landed, ten in a row)
  - **</> Code view** (a switch beside Sound and Calm in every algorithm game, kept in this browser): Be the sort
    drops its roles, wall and bracket for the code's own variables pointing at their cells (j, end, i, key, lo, hi),
    the values written out as code underneath, and its program shown with ▶ on the line the last move ran; the prompts
    and hints speak in code (tap the next a[j] < p). In the other algorithm games the code panel is highlighted like an
    editor, the running line marked ▶ on a band. Beside the switch, **Names** takes aliases for the variables
    (`j = scan, end = stop`), kept in this browser for every game: Be the sort's pointers, values, code, prompt and hint
    take them at once; a part that isn't an alias marks the field red and the plain names stay until it's mended
  - *Be the search*: the player is the computer running a graph search on the memory the code keeps, one operation at
    a time, by drag and drop (or a tap on what to move, then on where it goes). Breadth-first search keeps a queue in
    an array (FIFO): drag queue[head] into v, then each new neighbour of v, in alphabetical order, into queue[tail],
    with head, tail and visited[] beneath. Depth-first search keeps a stack (LIFO): drag stack[top] into v, then v's
    unvisited neighbours onto the stack in reverse alphabetical order, so A comes off first; a place popped a second
    time is skipped (continue). Dijkstra's algorithm keeps dist[], prev[] and done[] by place: drag the smallest
    dist[] not done into v, then each neighbour it brings nearer onto its own dist[]. The code runs beside the arrays
    with the lines just run lit, and a log says what each operation did to memory ("queue[4] = E; tail = 5;
    visited[4] = true"). An operation the code would not make is not made, and says the rule it broke ("A queue is
    first in, first out: dequeue takes the front, queue[1] = B, not queue[2] = C"). No miss earns three stars, one
    two. Nine puzzles open in turn, each search on six places, then nine, then bigger; the endless run goes from BFS
    or DFS on six places to all three on twelve. Four discoveries (FIFO gives layers, a place on the stack twice, a
    dist going down, ten in a row)
  - *Be the DP*: the player is the computer filling a dynamic-programming table, one operation at a time, by drag
    and drop (or a tap on what to move, then on where it goes). Seven problems: climbing stairs, the house robber,
    the largest run sum (Kadane), the fewest coins, paths across a grid, the cheapest path, and the longest common
    subsequence. The table and the input arrays show their indexes, the base cases are in, and i (and j) point at
    the cell being filled. Its formula has a slot for each value it reads: drag the cell each slot names (dp[i−1],
    a[i], dp[i−1][j−1]…) into it, left to right, then the result max or min keeps (skip or take, extend or start
    afresh, coin by coin, from above or from the left) into dp[i]; at the end, drag the cell the code returns into
    return (max(dp) for Kadane). The code runs beside it with the line just run lit, and a log says what each
    operation read or wrote ("dp[4] = max(11, 11 + 9) = 20; i = 5"). An operation the code would not make is not
    made, and says the rule it broke ("With i = 4, dp[i−2] is dp[2], not dp[1]"). No miss earns three stars, one
    two. Nine puzzles open in turn; the endless run goes from the 1-D tables on five or six cells to the 2-D ones.
    Four discoveries (the Fibonacci numbers, greedy coins beaten, an answer not in the last cell, the diagonal plus
    one) and ten in a row
  - *Be the binary search*: the player is the computer searching a sorted array, by dragging the pointers the code
    keeps (or a tap on a pointer, then on where it goes). Each round mid goes to (lo + hi) // 2 (rounded down), the
    code compares a[mid] with x, and the player moves lo past mid or hi below it; at the end, mid (found) or −1 (not
    there) goes into return. The lower bound (the first a[i] ≥ x) and the upper bound (the first a[i] > x) run on
    arrays with repeats, with hi = n and hi = mid, and return lo, which may be n, one past the end. The array shows
    its indexes and greys what is ruled out, the code runs beside it with the lines just run lit, and a log says
    what each operation did ("mid = (0 + 7) // 2 = 3; a[3] = 11 < x = 17"). An operation the code would not make is
    not made, and says the rule it broke ("// rounds down: (0 + 7) // 2 = 3, not 4"; "a[3] = 11 is ruled out too:
    lo = mid + 1 = 4"). No miss earns three stars, one two. Nine puzzles open in turn, from seven numbers to fifteen;
    the endless run goes from find on seven to nine numbers to all three searches on up to fifteen. Four
    discoveries (x not there, the edge of a run of repeats, past the end, four looks for fifteen) and ten in a row
  - *Be the two pointers*: the player is the computer running a two-pointer scan, by dragging the pointers the code
    keeps (or a tap on what to move, then on where it goes). Three patterns. The pair sum: i and j start at the two
    ends of a sorted array; s = a[i] + a[j] too small moves i right, too big moves j left, until s == t (drag i or j
    into return) or they meet (−1). The container with the most water: the bars stand over the array with the water
    between i and j; drag the area (j − i) × min(a[i], a[j]) into best when it is bigger, then move the shorter side
    in (on a tie, j); at the end, best into return. Removing repeats in place: i reads and k writes; drag a new value
    a[i] onto a[k] (k moves on by itself), move i past a repeat, and return k, the kept part green and the leftovers
    grey. The code runs beside it with the lines just run lit, and a log says what each operation did ("s = 1 + 11
    = 12 < 13; i = 1"). An operation the code would not make is not made, and says the rule it broke ("s = 12 < t =
    13: the sum must grow, so i moves right to a bigger number"). No miss earns three stars, one two. Nine puzzles
    open in turn, from six numbers to twelve; the endless run goes from the pair sum and repeats on six to eight to
    all three on up to twelve. Four discoveries (no pair at all, a few moves instead of every pair, a tie moves j,
    in place with leftovers) and ten in a row
  - *Be the sliding window*: the player is the computer sliding a window a[l..r] along an array, by dragging its two
    edges (or a tap on what to move, then on where it goes): r a step right grows it, l a step right shrinks it, the
    window's value goes into best when it is better, and at the end best goes into return. Three patterns on one
    loop: the largest sum of k in a row (shrink once it is wider than k, take s once it is k wide), the longest run
    with a sum at most S (shrink while s > S) and the longest stretch of letters without a repeat (shrink while the
    next letter is in it). The window is framed over the array with the cells it has passed grey, the code runs
    beside it with the lines just run lit, and a log says what each operation did ("r = 3; s = 8 + 1 = 9"; "s = 9 −
    2 = 7; l = 1"). An operation the code would not make is not made, and says the rule it broke ("The window is 4
    wide, more than k = 3: a[l] = 2 leaves first"). No miss earns three stars, one two. Nine puzzles open in turn,
    from seven cells to twelve; the endless run goes from the two sums on seven or eight to all three on up to
    twelve. Three discoveries (a slide is one add and one take-away, several shrinks in a row, under 2n moves) and
    ten in a row
  - *Be the backtracking*: the player is the computer running a recursive search with its call stack in view, by
    dragging (or a tap on what to move, then on where it goes): the next choice from a[] into path's next slot (for
    the queens, the queen onto a square of the row the call is on), which calls one level deeper; path's top into the
    pop bin once a call's loop is done; path into res when it is a whole answer; and at the end res into return. Five
    patterns on one loop: every subset (every path is one), the ways to choose k of n, every order (used[] says which
    letters are taken), the sets of sorted numbers adding up to T (the loop breaks at the first one too big) and the
    four queens (path[r] is the column of row r's queen). a[] and path[] show their indexes, the running call's loop
    variable sits under a[], each frame on the stack shows its own, the code runs beside it with the lines just run
    lit, and a log says what each operation did ("path.append(3) → [2, 3]; s = 5"; "res.append([A, B, C]); 1
    found"). An operation the code would not make is not made, and says the rule it broke ("s + 5 = 10 > T = 8: the
    loop breaks, and the bigger ones after it can't fit either"; "The queen in row 0 attacks column 1 on a
    diagonal"). No miss earns three stars, one two. Nine puzzles open in turn, from the subsets of three letters to
    the four queens; the endless run goes from subsets, two of four and short sums to the queens, two of five and
    sums of six. Four discoveries (pruning, a dead end, 2ⁿ subsets, n! orders) and ten in a row.
  - *Be the heap*: the player is the computer keeping a min-heap in an array, drawn both as heap[] with its indexes and
    as the tree it stands for (the children of i at 2i + 1 and 2i + 2). Every change is a drag (or a tap on what to
    move, then on where it goes): the next value onto the end of heap[], a value onto its parent or child to swap them
    as it sifts, the root into out[] or into return, the last leaf into the hole at the root, s onto the index heapify
    sinks next, a small value into the skip bin. Four patterns: push values in turn (each climbs while its parent is
    bigger), pop the smallest until the heap is empty (out[] comes out sorted: heap sort), heapify an array in place (s
    walks back from the last parent, n // 2 − 1), and the k-th largest with a heap that keeps only the k largest so far.
    The code runs beside it with the lines just run lit, and a log says what each operation did ("swap(3, 1): heap[3]
    = 9, heap[1] = 2"; "heap[0] = heap.pop() = 4"). An operation the code would not make is not made, and says the
    rule it broke ("Swap with the smaller child, 2, not 3: then the new parent is smaller than both"). No miss earns
    three stars, one two. Nine puzzles open in turn; the endless run goes from pushes and pops of five or six to all
    four on up to eleven. Four discoveries (a new smallest climbs to the root, heap sort, linear heapify, a heap that
    never grows past k) and ten in a row.
  - *Be the tree*: the player is the computer working a binary search tree, laid out with each node above its place
    among the sorted values, so nothing moves as values come in. Every operation is a drag (or a tap on what to move,
    then on where it goes). Insert and search walk x down from the root, onto the left child when it is smaller and
    the right when bigger; insert drops it into the empty place where the walk ends, search onto the node that holds it
    or into the empty place where it would be (None). The traversals keep an explicit stack: inorder pushes cur and
    goes left until cur is None, then pops the top into out[] and goes right; preorder pops the top into out[] and
    pushes its right child, then its left. The code runs beside it with the lines just run lit, and a log says what
    each operation did ("4 < 8: cur = cur.left = 3"; "stack.pop() = 1; out = [1]"). An operation the code would not
    make is not made, and says the rule it broke ("Push the right child 12 first, so the left one, 3, comes off the
    stack first"). No miss earns three stars, one two. Nine puzzles open in turn; the endless run goes from inserts
    and searches in small trees to all four on eight or nine nodes. Four discoveries (every insert is a leaf, a missing
    value falls off where it would go, inorder is sorted, preorder rebuilds the tree) and ten in a row.
  - *Be the monotonic stack*: the player is the computer sweeping an array left to right with a stack it keeps in
    order, drawn lying left to right with each cell's index under its value. Every operation is a drag (or a tap on
    what to move, then on where it goes): a[i] onto the stack, the top onto the ans[] cell of the index it holds
    (popped and answered), the top into the pop bin, the top or the −1 chip onto ans[i]. Four patterns: the next
    greater value (a bigger a[i] pops every smaller top and is its answer), the days to wait for a warmer day (the
    same, i − j), the previous smaller value (pop every top not smaller, then the top is the answer) and the smallest
    number after removing k digits (a smaller digit pops bigger ones while k lasts; what k is left trims the end). The
    code runs beside it with the lines just run lit, and a log says what each operation did ("a[1] = 2 < 3: ans[1] =
    3"). An operation the code would not make is not made, and says the rule it broke ("a[top] = 5 ≥ a[i] = 4: it
    can't be a smaller one before i; pop it first"). No miss earns three stars, one two. Nine puzzles open in turn;
    the endless run goes from the next greater and the warmer day on six or seven to all four on up to twelve. Four
    discoveries (several pops in a row, indexes left on the stack, trimming the end, under 2n moves) and ten in a row.
  - *Be the union-find*: the player is the computer keeping sets as a forest in parent[], drawn as nodes on a circle
    with an arrow from each to its parent, beside parent[] and size[] with their indexes and the script of commands.
    Every operation is a drag (or a tap on what to move, then on where it goes): cur onto parent[cur] while a find
    climbs to its root, each node it passed onto the root (path compression), the smaller tree's root onto the
    bigger's to join two sets (union by size, the second root under the first on a tie), a node into skip when both
    finds gave the same root, and into yes or no for a question. Three patterns: a list of unions, unions with "are
    these connected?" questions between them, and Kruskal's cheapest spanning tree (the edges by weight over the graph,
    the tree's edges green, a same-root edge skipped as a cycle, stopping at n − 1 edges). The code runs beside it with
    the lines just run lit, and a log says what each operation did ("parent[1] = 0: x = 0"; "find(3) = 0"). An
    operation the code would not make is not made, and says the rule it broke ("Hang root 1 (size 1) under root 0
    (size 1): the smaller tree goes under, the second on a tie"). No miss earns three stars, one two. Nine puzzles open
    in turn; the endless run goes from unions on five or six to all three on eight. Three discoveries (path
    compression, a skipped cycle, Kruskal stopping early) and ten in a row.
  - *Be the topological sort*: the player is the computer ordering the nodes of a directed graph so every edge
    points forward, the graph drawn as nodes on a circle with an arrow for each edge. Every operation is a drag (or a
    tap on what to move, then on where it goes). Kahn's way keeps indeg[] and a queue: a node into the queue (first a
    scan by index of the nodes with indeg 0), the queue's head into order[], u along each of its edges in turn
    (indeg[v] − 1, the edge walked fading), a node into the queue the moment its indeg reaches 0; on a graph with a
    cycle the queue runs dry with nodes left, and one of them goes into "cycle!". The depth-first way keeps a stack of
    open nodes: the top's first unvisited neighbour onto the stack, and a node with none left into order[], at the
    front. The code runs beside it with the lines just run lit, and a log says what each operation did ("0 → 2:
    indeg[2] = 1"; "1 finished; order = [1, 2]"). An operation the code would not make is not made, and says the rule
    it broke ("indeg[2] = 2: something must come before 2"). No miss earns three stars, one two. Nine puzzles open in
    turn; the endless run goes from Kahn and depth first on five nodes to all three on seven or eight. Three
    discoveries (more than one right order, a cycle, the depth-first order is the finishing order backwards) and ten
    in a row.
  - *Name the pattern*: the twelve algorithm-sense games in one: the player reads a problem ("Count the number of
    ways to climb 9 stairs taking 1 or 2 steps at a time") and drags its card onto the pattern that solves it, one of
    twelve tiles (sort, graph search, DP, binary search, two pointers, sliding window, backtracking, heap, search tree,
    monotonic stack, union-find, topological sort). A wrong tile is not taken and says what that pattern needs ("Binary
    search needs a sorted list … and one thing to find in about log n looks. Is that what this problem asks?"); a right
    one moves on, shows the clue that gave it away ("number of ways to climb"), and adds what the pattern needs to a
    cheat sheet beside the board. Thirty-six problems, three for each pattern, their numbers drawn fresh. No miss earns
    three stars, one two. Nine rounds open in turn, from six of the first six patterns to all twelve, the later ones
    with look-alikes (two problems with a sorted list, or graphs that want a route, a group and an order); the endless
    run goes from four problems to eight with look-alikes. Two discoveries (a sorted list isn't always binary search;
    graphs want different machines) and ten in a row. The problem named last can be played by hand: a button ("▶ Play
    it: Two pointers") opens its pattern's game beside it on the board, at the first puzzle of its kind (two ordered
    piles at merge sort, the quickest trip at Dijkstra, a sorted list's repeats at the in-place dedupe).
  - *Be the cache*: the player serves get and put requests through a cache of two to four slots, the way the code
    does: a hash map from key to node and a list from the head (used last) to the tail. Every operation is a drag: the
    request onto its node (a hit moves it to the head), onto "return −1" (a get that misses), onto head (a new key) or
    onto the database; a node into the evict bin or onto the database; a database row onto head. Four kinds: LRU (a
    full cache evicts the tail), LFU (the fewest uses, nearest the tail on a tie, each node showing its uses),
    write-through (a miss reads the database, every put is written at once) and write-back (a put marks the node dirty,
    ●, and a dirty node is written back only as it is evicted). The code runs beside it with its lines lit, and a log
    says what each operation did; a wrong one names the rule (LRU evicts the tail; key 3 is dirty, write it back
    first). Nine puzzles and the endless run; discoveries: LFU sparing the oldest, a dirty node written back, fewer
    database writes than puts, write-through writing every put, a hit moving to the head.
  - *Be the load balancer*: the player is the balancer, dragging each request onto the server the code picks, with
    the servers side by side (their index, what each was sent) and the events to come. Four kinds: round robin (a
    pointer i under the servers, skipping one that goes down), least connections (each request stays open for a
    number of requests, shown as blocks on its server; the fewest open wins, the first on a tie), nginx's smooth
    weighted round robin (drag +w onto cw[] so every cw gains its weight, then send to the largest cw, which gives
    back the total) and IP hash (hash mod the number of live servers indexes live[], so a client comes back to the
    same server). Servers going down and connections ending happen by themselves and are logged. A wrong server
    names the rule (i = 2: round robin sends to C; 13 mod 2 = 1: live[1] is C). Nine puzzles and the endless run;
    discoveries: skipping a down server, a full smooth cycle bringing every cw back to 0, least connections evening
    open work rather than counts, a client remapped when a server goes down, sticky sessions, wrapping round.
  - *Be the hash ring*: consistent hashing on a ring of positions 0 to 99, drawn as a circle with the servers on it in
    their colours and each key as a tag inside it at its hash, beside a sorted ring[]. Every operation is a drag: a
    new key onto the first server clockwise from its hash (round past 99 to the first if none is after it), or, when a
    server joins or leaves (that happens by itself), each key that has to move onto its new server; the keys to move
    can go in any order, and a key that doesn't move is refused ("bee stays on B: walking clockwise it still meets B
    before D"). Four kinds: lookups, a server joining (only the keys between it and the server before it move), a
    server leaving (its keys go to the next one clockwise) and virtual nodes (each server at two points, A1 and A2).
    Nine puzzles and the endless run; discoveries: fewer keys moved than hash mod n would move, a leaving server's
    keys all going to its successor, a server taking keys at two points, a key wrapping round past 99.
  - *Be the rate limiter*: the player decides each request on a timeline of seconds (each request a dot: grey to
    come, green let through, red rejected), first doing the clean-up the code does: drag the clock onto the token
    bucket to add the whole tokens earned, or onto the counter when a new fixed window starts (the windows shaded on
    the timeline), drag sliding-log times W seconds old into drop (the last W seconds bracketed), or let the leaky
    bucket's queued requests out as their leave times pass; then drag the request onto allow or reject. A wrong move
    names the rule ("(4 − 0) // 3 = 1: refill the bucket first"; "log[0] = 1 > 3 − 4: it's still inside the window").
    Nine puzzles and the endless run; discoveries: a burst through a full bucket, twice the limit across a fixed
    window's edge, the sliding log rejecting what a fixed window lets through, a burst queued and let out steadily.
  - *Be the replicas*: the player is the coordinator of a store kept on N replicas, each showing its value and version
    (the newest marked) and the order a request reaches them in. A write goes down its preference list (skipping a
    replica that is down) until W have it; a read asks R the same way, then the player drags the newest reply onto
    return and the value returned onto each replica that replied with an older one (read repair). With fewer than W
    (or R) replicas up the request goes onto fail. Four set-ups: N = 3 with W = R = 2, W = R = 1 (fast, but a read can
    come back stale: R + W ≤ N), W = 1 with R = 3, and N = 5 with W = 4, R = 2 while replicas go down and come back.
    Nine puzzles and the endless run; discoveries: a stale read, a read meeting an old reply and the newest, a request
    failing for want of replicas, a read repair.
  - *Be the message queue*: a partitioned log with a consumer group, as Kafka keeps one: each partition a row of
    messages by offset, with its committed offset (a green bar), its owner's next read (an arrow) and its owner named.
    The player drags a sent message onto partition hash(key) mod P (shown on the card), a polling consumer's next
    message (from its first partition with one unread) onto the consumer or the poll onto empty, and a commit onto
    each partition the consumer has read past its bar. Crashes and joins happen by themselves: the partitions are
    shared out again by range and each new owner starts at the committed offset, so what was read but not committed is
    read again. Four kinds: keys only, a group of two, commits with a crash, a consumer joining. Nine puzzles and the
    endless run; discoveries: a message delivered twice (at least once), a partition moving, an empty poll, two
    consumers reading at once, one key's messages kept in order.
  - *Name the component*: Name the pattern for system design. The player reads a requirement ("The product page reads
    the same price from the database 40 thousand times a minute") and drags its card onto the building block that
    meets it, one of twelve tiles (cache, CDN, load balancer, message queue, read replicas, sharding, database index,
    rate limiter, consistent hashing, search engine, object storage, WebSocket). A wrong tile says what that component
    is for; a right one shows the clue that gave it away and adds what it is for to a sheet beside the board.
    Thirty-six requirements, three per component, in three languages. Nine rounds, the later ones with look-alikes
    (faster reads: a cache, a CDN or an index; more machines: a balancer, replicas or shards; finding: an index or a
    search engine). A requirement whose component has a game of its own gets "▶ Play it", which opens that game
    beside it at the puzzle of its kind (a server dying at round robin with one down, a burst at the token bucket).
  - *Which tool?*: four games, one for each set of look-alikes: word problems (the nine bar-model forms), fractions (common
    denominator, multiply across, flip and multiply), equations (undo in order, collect like terms, cross-multiply) and
    quadratics (factor, take square roots, complete the square, the formula). A problem appears and the player taps the
    method that fits, or presses its number, without solving it; the problems come from the practice skills' own
    generators, so each really needs the tool it was made for. A wrong tool is told what it is for, and the problem is
    shown solved by its own tool in two lines, that tool lit. Where two tools work (x² − 49 = 0 factors and takes roots,
    6/7 ÷ 2/7 divides the tops) both count, and only the quicker keeps the third star. Six puzzles a set, the endless
    run, and the clock once the ladder opens it
  - *Find the crux*: two games, word problems (the hard bar-model forms and k times with a total) and equations with x
    twice. The problem stands over its steps, each shown by what it asks or does with its answer hidden, and the player
    taps the step the problem hinges on: the gap before a gift that makes two amounts equal is two gifts, the bigger
    share uses up the leftover and the shortage, the extra taken away leaves equal units, k times with a total is k + 1
    units, and in an equation the move that leaves x in one place only. A routine step is told it is routine; the
    crux found, the steps are shown worked, the crux tagged, with a line on why. The later puzzles scramble the steps
    and ask for the crux first, then the order, a step tapped before the one it needs not taken. Each bar-model
    question records its crux (`BAR_CRUX`). Six puzzles a set, the endless run, and the clock
  - *Long division, step by step*: any whole number divided by up to 9999, to up to 10 decimal places, in the bracket,
    corner or short layout (remainders as mixed numbers, repeating decimals such as 1 ÷ 7 = 0.(142857)), stepped
    forward and back; "Your turn" asks for each quotient digit first and answers a
    wrong one with the multiplication or subtraction that shows why. With 🧱 blocks (up to 9 999 ÷ 9) the pupil shares
    thousands, hundreds, tens and ones into the groups by hand: drag a block into a group (or tap it to deal it), drop one that
    can't go round on "1 → 10" to change it for ten of the next place, and the written working fills in as each place
    is shared out. "Make lots of b" groups instead ("how many b's fit?"), and is the only way past 9, up to 9 999 ÷ 99:
    drag a block onto the lot to fill it with b of that place (or tap blocks to count them in), a full lot closes into
    a counter, and the counters of each place are that digit of the answer. "Labels" names the step just done beside the working, with arrows: what each group gets (the
    quotient digit, ringed), what was taken away, and what is left of that place (hundreds, tens, ones)
  - *Rubik's cube*: a cube to turn, drawn twice — in 3D (click a sticker to turn its face, drag to look round it) and
    on Borromean rings: three bands of three circles, one per axis, each face's nine dots where two bands cross, so a
    turn slides the twelve stickers beside the face along one circle (hover a face to see it). Turn with U D L R F B (↺ for R′), undo, scramble or go back to
    solved; type moves such as R U R′ U′ to do them, see their order (the lcm of the cycles the stickers go round:
    6 for R U R′ U′, 105 for R U) and repeat them until the cube comes back. Under it, the 43 252 003 274 489 856 000
    positions and God's number, 20
  - *Soroban*: a Japanese abacus of 3 to 13 rods: click a bead to push it to the beam or away, and the number (and,
    if wanted, each rod's digit) is written underneath. "Add" and "Take away" step through a sum a rod at a time from
    the highest place, saying whether the beads go straight on or off or need a friend of 5 (+4 = +5 − 1) or of 10
    (+7 = +10 − 3, carrying 1 to the left), or both; "Show a number" asks for one and says when the beads show it
  - *Rekenrek*: a counting rack of ten, twenty or a hundred beads, five red and five white a row. Beads wait on the
    right and count once slid to the left: a bead dragged left pushes the beads on its left along, dragged back it
    pushes the ones on its right. The words under it read the structure (5 + 4 = 9, 10 + 5 = 15, 3 × 10 + 7 = 37) and
    what is still to come (9 + 1 = 10); the die deals a + b or a − b, ticked off in two steps by what the beads show
  - *Number rods*: the ten coloured rods, length = number. A rod dragged from the tray goes into a row where it is let
    go, or starts a new row; rows of the same length read as equal sums (10 = 9 + 1 = 8 + 2), and a shorter row shows
    its gap as a dashed space with the question 7 + ? = 10, left for the pupil to fill
  - *Hundredths grid* (#704, Fractions, grades 4–6): an amount is asked (0.07, 0.13, 0.3, 0.6, 0.47, 0.85, 1.2, 1.06)
    and the pupil shades small squares by dragging across them, a drag begun on a shaded square taking squares off.
    The amount shaded is written under the grids as a decimal all the while, so what a square, a column and a whole
    grid are worth is found by trying; each rule (a square is 0.01, a column 0.1, a grid 1) is said only once its
    amount is made, and stays listed. After the eighth the grids are free to shade. Arrow keys add or take away a
    square, with Shift a column
  - *Ruler and scale: measure by hand* (#705, Geometry → Measuring, grades 1–4). Ruler: a pencil lies still and the
    ruler is dragged under it (or moved by the arrow keys in half centimetres), dashed lines dropping from the pencil's
    ends to the marks. The length is tapped from three tiles, one of them the mark at the pencil's point; that one is
    met with "Where does the pencil start?", and the right one with its rule (from 3 to 11: 11 − 3 = 8 cm), which
    follows the ruler as it is moved on, so the marks change and the difference does not. The last two rounds are
    broken rulers with no 0. Scale: in the first round a 25 g weight dragged (or tapped) onto the pan moves the needle
    one small mark, which says what a small mark is worth; then a pear, an apple and a slice of melon are read off
    dials marked every 25, 50 and 20 g, each small mark taken for 1 g being one tile
  - *Percent bar: shade it by hand* (#707, Number → Fractions, grades 5–7): a bar of a whole amount with 0 % to
    100 % along its top. Its shade is dragged by the edge, set by pressing the bar, or moved by the arrow keys in 5 %
    steps. Asked for 25 % of 80, a tile tapped before the shade is at 25 % is met with "drag the shade there first";
    at 25 % the bar shows itself cut into quarters, each worth 20, and the right tile is followed by its rule
    (25 % is 1 × 25 %, each 25 % is 80 ÷ 4 = 20). Then the whole from a known part: the shade starts at 40 % holding
    36, cannot be dragged past it, and says what a smaller share holds (10 % holds 9); taking one share for the whole
    is named. Last, what percent 18 is of 72, read off the top once the shade holds 18
  - *Multiplying with blocks*: a × b (up to 39 × 39) as a rectangle of base-ten blocks beside the box and the written
    sum. Each side is split into tens and ones; a part tapped is filled with flats, rods or cubes and its product is
    written into the box and a line of the sum. With "Your turn" each product is given first on digit tiles, a wrong
    one answered by how the blocks count it, and the parts are added at the end
  - *Algorithm patterns*: the fifteen patterns behind most interview problems (prefix sums, two pointers, a sliding
    window, fast and slow pointers, reversing part of a linked list, a monotonic stack, the top k with a min-heap,
    merging intervals, binary search on a rotated array, tree traversals, depth- and breadth-first search, flood fill,
    backtracking and dynamic programming), one at a time, each with LeetCode's example. Click a number, a list node or
    a tree node to change it (an empty box removes it, + adds one, a tree grows by its dashed slots), click grid
    squares to recolour them and ⌖ to pick the start; then step, play, or turn on "Your turn" to say before each move
    what happens next (which pointer moves, pop or push, merge or start a new interval, which half to search, the next
    node or number), with the reason given for a right answer
  - *Interview problems*: AlgoExpert's 200 coding questions in its fifteen categories (arrays, binary search trees,
    binary trees, dynamic programming, famous algorithms, graphs, greedy algorithms, heaps, linked lists, recursion,
    searching, sorting, stacks, strings, tries) and SystemsExpert's system design — 24 fundamentals as simulations to
    run (a cache evicting by LRU, LFU or FIFO, keys on a hash ring, a token bucket, a Raft election, a map-reduce job,
    a TLS handshake in small numbers…) and its 13 design questions walked through (requirements, estimates worked out
    from the numbers typed in, the architecture a box at a time, the main requests followed through it). Pick a
    category and a problem, type its inputs, then step or play through the solution: cells with pointers, a linked
    list, a tree, a grid, a table, a graph or an architecture diagram, with a note on every step and the answer at the
    end. "Your turn" asks before every step what happens next, choosing between the kinds of step the solution takes
    (too small so L moves right, a triplet, too big so R moves left), or, where every step is of one kind, the number
    it comes to. 🧗 "Solve it" works a coding question out instead of watching it, with the key idea hidden: work the
    example by hand, name the technique (one of 28, from hash sets and two pointers to monotonic stacks, tries and
    dynamic programming, with a hint and, for a wrong pick, what that technique is for), say what trying everything
    would cost, make a plan of one's own and only then open the key idea, step through the solution answering before
    every step, and say what the solution costs in time and in extra memory; at the end, how many answers were right
    first time and on to the next problem
  - 📷 puts a picture of the piece beside it (the graph comes as an ordinary graph, editable in the graph tool, with
    the sliders' values put in); the graph, the experiment and long division are in the Algebra, Discrete and
    Arithmetic menus too
- **📐 Shapes**: a tab in the board's side panel (next to Excalidraw's Library) with 72 ready-made maths pieces in
  seven groups — a ruler, half and full protractors with both scales, set squares and a clock face; axes with a grid,
  the first quadrant, axes for sketching, 3D axes, number lines, the unit circle, square grid paper and isometric dot
  paper; angles, labelled triangles (one with opposite, adjacent and hypotenuse marked), parallel lines with a
  transversal and with angles a to h, circle parts, regular polygons and quadrilaterals with their equal-side and
  parallel marks; a cube, cuboid, cylinder, cone, sphere, pyramid and prism with hidden edges dashed, and the nets of
  five of them; a fraction wall, fraction circles, a ten frame, a hundred square, place-value blocks and chart, a bar
  model, a part–whole model and a multiplication square; algebra tiles for x², x, y, xy and 1, and −x², −x and −1,
  balance scales and a function machine; Venn diagrams, a tree diagram, a two-way table, a box plot, a spinner, dice,
  a probability scale and a two-dice sample space. Click one to add it in the middle of the view or
  drag it into place. They arrive as ordinary Excalidraw elements in one group, so every line and label can be
  moved, recoloured or retyped; they follow the board into dark mode, and the few words on them (the probability
  scale's, the sides of a trigonometry triangle) are in the board's language
- **Libraries**: Excalidraw's Library tab is kept in the browser between visits (and in step across tabs), and
  *Browse libraries* adds sets from libraries.excalidraw.com (“Math Teacher Library”, “Mathematical Symbols”,
  “3d coordinate systems + graphs”…) straight to the open board's library; that's the one thing that needs the
  internet
- Dialogs work from the keyboard: focus moves in and back, Tab stays inside, arrow keys move between tabs and options;
  on a phone they take the whole screen
- On a dark board the pictures turn dark too (and back again), and Georgian text in them uses the system's Georgian font
- Formulas and graphs stay editable: double-click one (or use the *Edit* button) to change it
- Boards autosave to SQLite on your own server; works fully offline (no CDNs)
- Roadmaps by goal tick themselves from practice, passed games, read intros and tried labs (the ML labs, the geometry
  lab); a teacher can give a class a goal, so its students' site opens on that roadmap, and see each student on its skills
- "Grade 6, by the textbook" is a roadmap that follows a Georgian grade 6 maths textbook section by section (1.1
  divisors and multiples to 3.7 rounding decimals): each stage holds the practice levels and games that match that
  section, so a tutor's student has in Zeno what the book teaches that week

## Screenshots

The dialogs show a live preview; a step slider reveals the working one step at a time.

<table>
<tr>
<td align="center" valign="top"><img src="screenshots/dialog-graph-theory.png" width="430" alt="Graph theory dialog"><br><sub>Graph theory: type edges, pick a layout</sub></td>
<td align="center" valign="top"><img src="screenshots/dialog-georgian.png" width="430" alt="The interface in Georgian"><br><sub>The whole interface is available in English, Russian and Georgian</sub></td>
</tr>
</table>

A selection of the pictures Zeno draws (all generated, all editable):

<table>
<tr>
<td align="center" valign="top"><img src="screenshots/models-lattice.png" width="280" alt="Lattice multiplication"><br><sub>Lattice multiplication</sub></td>
<td align="center" valign="top"><img src="screenshots/models-division.png" width="280" alt="Long division, corner layout"><br><sub>Long division, corner layout</sub></td>
<td align="center" valign="top"><img src="screenshots/models-fractions.png" width="280" alt="Fraction division, step by step"><br><sub>Fraction division, step by step</sub></td>
</tr>
<tr>
<td align="center" valign="top"><img src="screenshots/models-percent.png" width="280" alt="Reverse percentages (and the classic mistake)"><br><sub>Reverse percentages (and the classic mistake)</sub></td>
<td align="center" valign="top"><img src="screenshots/models-ratio.png" width="280" alt="Sharing in a ratio with a bar model"><br><sub>Sharing in a ratio with a bar model</sub></td>
<td align="center" valign="top"><img src="screenshots/models-area.png" width="280" alt="Area model for 123 × 45"><br><sub>Area model for 123 × 45</sub></td>
</tr>
<tr>
<td align="center" valign="top"><img src="screenshots/geometry-pythagoras.png" width="280" alt="Pythagoras with squares"><br><sub>Pythagoras with squares</sub></td>
<td align="center" valign="top"><img src="screenshots/geometry-protractor.png" width="280" alt="Protractor"><br><sub>Protractor</sub></td>
<td align="center" valign="top"><img src="screenshots/trig-circle.png" width="280" alt="Unit circle and sine wave"><br><sub>Unit circle and sine wave</sub></td>
</tr>
<tr>
<td align="center" valign="top"><img src="screenshots/trig-ssa.png" width="280" alt="The ambiguous case (SSA)"><br><sub>The ambiguous case (SSA)</sub></td>
<td align="center" valign="top"><img src="screenshots/analysis-limit.png" width="280" alt="ε–δ definition of a limit"><br><sub>ε–δ definition of a limit</sub></td>
<td align="center" valign="top"><img src="screenshots/analysis-taylor.png" width="280" alt="Taylor polynomials"><br><sub>Taylor polynomials</sub></td>
</tr>
<tr>
<td align="center" valign="top"><img src="screenshots/integral-partial.png" width="280" alt="Partial fractions"><br><sub>Partial fractions</sub></td>
<td align="center" valign="top"><img src="screenshots/ode-phase.png" width="280" alt="Phase plane of a linear system"><br><sub>Phase plane of a linear system</sub></td>
<td align="center" valign="top"><img src="screenshots/space-eigen.png" width="280" alt="Eigenvalues and eigenvectors"><br><sub>Eigenvalues and eigenvectors</sub></td>
</tr>
<tr>
<td align="center" valign="top"><img src="screenshots/statistics-tree.png" width="280" alt="Tree diagram and Bayes"><br><sub>Tree diagram and Bayes</sub></td>
<td align="center" valign="top"><img src="screenshots/statistics-clt.png" width="280" alt="Central limit theorem"><br><sub>Central limit theorem</sub></td>
<td align="center" valign="top"><img src="screenshots/algo-dijkstra.png" width="280" alt="Dijkstra's algorithm"><br><sub>Dijkstra's algorithm</sub></td>
</tr>
<tr>
<td align="center" valign="top"><img src="screenshots/algo-merge.png" width="280" alt="Merge sort"><br><sub>Merge sort</sub></td>
<td align="center" valign="top"><img src="screenshots/algo-lcs.png" width="280" alt="Longest common subsequence (DP)"><br><sub>Longest common subsequence (DP)</sub></td>
<td align="center" valign="top"><img src="screenshots/nt-sieve.png" width="280" alt="Sieve of Eratosthenes"><br><sub>Sieve of Eratosthenes</sub></td>
</tr>
<tr>
<td align="center" valign="top"><img src="screenshots/nt-euclid.png" width="280" alt="Euclid's algorithm as squares"><br><sub>Euclid's algorithm as squares</sub></td>
<td align="center" valign="top"><img src="screenshots/comb-pascal.png" width="280" alt="Pascal's triangle: hockey stick"><br><sub>Pascal's triangle: hockey stick</sub></td>
<td align="center" valign="top"><img src="screenshots/comb-catalan.png" width="280" alt="Catalan numbers as Dyck paths"><br><sub>Catalan numbers as Dyck paths</sub></td>
</tr>
<tr>
<td align="center" valign="top"><img src="screenshots/gt-petersen.png" width="280" alt="Hamiltonian path in the Petersen graph"><br><sub>Hamiltonian path in the Petersen graph</sub></td>
<td align="center" valign="top"><img src="screenshots/gt-spanning.png" width="280" alt="Spanning trees (matrix-tree theorem)"><br><sub>Spanning trees (matrix-tree theorem)</sub></td>
<td></td>
</tr>
</table>
