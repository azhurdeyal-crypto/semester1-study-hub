# MAPC5112 Mathematical Principles for Computer Science

The exam is 120 marks in 2 hours, closed book, with a calculator, and every mark rewards written working and exact terms. Work each lesson's exercises on paper before checking the answers.

## LU1 Arithmetic (week 1)

LU1 covers sessions 1–11: number sets, the laws of numbers, order of operations, exponents, roots, scientific notation and complex numbers. Most of it is school maths, but the exam tests exact vocabulary and full working.

### 1.1 Place value and expanded form

Each digit's value is the digit times a power of 10. Expanded form writes the number as that sum.

Example: 5 060 003 = 5 × 1 000 000 + 0 × 100 000 + 6 × 10 000 + 0 × 1 000 + 0 × 100 + 0 × 10 + 3 × 1 = 5 × 10⁶ + 6 × 10⁴ + 3 × 10⁰.

### 1.2 Number sets

| Set | Symbol | Members | Examples |
| --- | --- | --- | --- |
| Natural (counting) numbers | ℕ | 1, 2, 3, … | 7, 120 |
| Whole numbers | ℕ₀ or W | 0, 1, 2, 3, … | 0, 15 |
| Integers | ℤ | …, −2, −1, 0, 1, 2, … | −40, 3 |
| Rational numbers | ℚ | any a/b with a, b integers and b ≠ 0; decimals that end or repeat | ¾, −5, 0.333…, 2.75 |
| Irrational numbers | ℚ′ | decimals that never end and never repeat | √2, √7, π |
| Real numbers | ℝ | all rationals and irrationals together | every point on the number line |
| Complex numbers | ℂ | a + bi, where i² = −1 | 3 + 2i, −i |

Each set sits inside the next: ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ ⊂ ℂ. So 4 is natural, whole, an integer, rational, real and complex all at once.

- A **prime** has exactly two factors, 1 and itself (2, 3, 5, 7, 11…). 1 is not prime. 2 is the only even prime.
- A **composite** number has more than two factors (4, 6, 9…).
- A **factor** divides a number with no remainder; a **multiple** is the number times an integer.
- **Prime factorisation**: 360 = 2³ × 3² × 5. HCF of 12 and 18 = 6; LCM = 36.

### 1.3 Laws of numbers

| Law | Rule | Holds for | Fails for |
| --- | --- | --- | --- |
| Closure | combining two members gives a member | + and × on ℕ | − on ℕ (3 − 5 = −2 is not natural) |
| Commutative | a + b = b + a; ab = ba | + and × | − and ÷ (8 − 3 ≠ 3 − 8) |
| Associative | (a + b) + c = a + (b + c); (ab)c = a(bc) | + and × | − and ÷ |
| Distributive | a(b + c) = ab + ac | × over + and − | — |
| Identity | a + 0 = a; a × 1 = a | 0 for +, 1 for × | — |
| Inverse | a + (−a) = 0; a × 1/a = 1 (a ≠ 0) | — | 0 has no multiplicative inverse |

### 1.4 Order of operations (BODMAS)

1. **B**rackets, innermost first
2. **O**rders: powers and roots
3. **D**ivision and **M**ultiplication, left to right
4. **A**ddition and **S**ubtraction, left to right

Worked example: 8 + 2 × (9 − 3)² ÷ 4

- Brackets: 9 − 3 = 6
- Orders: 6² = 36
- × and ÷ left to right: 2 × 36 = 72, then 72 ÷ 4 = 18
- Addition: 8 + 18 = **26**

The 2024/25 assignment asked students to work an expression left to right and explain why that is wrong. Take 20 − 12 ÷ 4 × 2. Correctly: 12 ÷ 4 = 3, 3 × 2 = 6, 20 − 6 = **14**. Left to right: 20 − 12 = 8, 8 ÷ 4 = 2, 2 × 2 = 4. The left-to-right answer is wrong because multiplication and division bind more tightly than subtraction, so they must be done before it. Strict left to right only applies within one level.

Watch the sign trap: −3² = −(3²) = −9, but (−3)² = 9. The power applies before the minus unless brackets say otherwise.

### 1.5 Negatives, inequalities and the number line

- Same signs multiply or divide to a positive; different signs give a negative. (−4)(−3) = 12; (−12) ÷ 3 = −4.
- Negatives in context: an account overdrawn by R250 is −250; depositing R400 gives −250 + 400 = R150.
- Inequality symbols: < less than, > greater than, ≤ at most, ≥ at least. "A test mark of at least 50" is m ≥ 50.
- On a number line, a closed dot ● includes the endpoint (≤, ≥); an open dot ○ excludes it (<, >).
- **Absolute value** |x| is the distance from 0, always ≥ 0: |−5| = 5. The distance between a and b is |a − b|: from −3 to 4 is |−3 − 4| = 7.
- A **variable** is a letter whose value can change (x); a **constant** is a fixed value (7, π).

### 1.6 Substituting and evaluating

Replace each variable with its value in brackets, then use BODMAS.

Example: 2x³ − 5x + 1 when x = −2 → 2(−2)³ − 5(−2) + 1 = 2(−8) + 10 + 1 = −16 + 10 + 1 = **−5**.

### 1.7 Exponent laws

| Law | Rule | Example |
| --- | --- | --- |
| Product | aᵐ × aⁿ = aᵐ⁺ⁿ | x³ × x⁴ = x⁷ |
| Quotient | aᵐ ÷ aⁿ = aᵐ⁻ⁿ | y⁸ ÷ y³ = y⁵ |
| Power of a power | (aᵐ)ⁿ = aᵐⁿ | (2³)² = 2⁶ = 64 |
| Power of a product | (ab)ⁿ = aⁿbⁿ | (3x)² = 9x² |
| Power of a quotient | (a/b)ⁿ = aⁿ/bⁿ | (2/5)² = 4/25 |
| Zero exponent | a⁰ = 1 (a ≠ 0) | 17⁰ = 1 |
| Negative exponent | a⁻ⁿ = 1/aⁿ | 2⁻³ = 1/8 |
| Fractional exponent | a^(1/n) = ⁿ√a; a^(m/n) = (ⁿ√a)ᵐ | 27^(2/3) = 3² = 9 |

Worked example: simplify (2x³y)² × 3x⁻⁴.

- Power of a product: (2x³y)² = 4x⁶y²
- Multiply: 4x⁶y² × 3x⁻⁴ = 12x⁶⁻⁴y² = **12x²y²**

### 1.8 Square and cube roots

- √49 = 7 because 7² = 49; ∛(−64) = −4 because (−4)³ = −64. A square root of a negative is not real; a cube root of a negative is.
- Learn the perfect squares to 15² = 225 and perfect cubes to 10³ = 1000.
- Simplify surds by taking out square factors: √72 = √(36 × 2) = 6√2.

### 1.9 Scientific notation

A number in scientific notation is a × 10ⁿ, with 1 ≤ a < 10 and n an integer.

- 345 000 000 = 3.45 × 10⁸ (the decimal point moved 8 places left, so n = 8)
- 0.000 072 = 7.2 × 10⁻⁵ (moved 5 places right, so n = −5)
- Multiplying: (3 × 10⁴)(5 × 10⁻⁷) = 15 × 10⁻³ = **1.5 × 10⁻²**. Always re-normalise so a is between 1 and 10.

### 1.10 Complex numbers

A complex number is a + bi, where a is the real part, b the imaginary part and i² = −1.

- Add or subtract parts separately: (3 − 2i) + (−1 + 5i) = 2 + 3i
- Multiply like brackets, then replace i² with −1: (2 + i)(3 − i) = 6 − 2i + 3i − i² = 6 + i + 1 = **7 + i**
- Square: (1 + 2i)² = 1 + 4i + 4i² = 1 + 4i − 4 = **−3 + 4i**

### LU1 exercises

1. Write 7 304 015 in expanded form using powers of 10.
2. List every set each belongs to: −7, 0.333…, √9, √7, 22/7, 4 + 2i.
3. Name the law: (a) 3(x + 5) = 3x + 15 (b) (2 + 7) + 1 = 2 + (7 + 1) (c) 6 × 4 = 4 × 6.
4. Evaluate 36 ÷ (2 + 4) × 3 − 2².
5. Evaluate 3x⁴ when x = 4, and −5x³ when x = −1.
6. Simplify (a⁵b⁻²) ÷ (a²b³), with positive exponents only.
7. Evaluate 16^(−1/2) and 8^(4/3).
8. Write 0.000 506 and 92 100 000 in scientific notation, then find their product in scientific notation.
9. Evaluate |−8| − |3 − 10|.
10. Simplify √50 + √18.
11. Calculate (4 − 3i)².
12. Find the HCF and LCM of 24 and 36.

**Answers**

1. 7 × 10⁶ + 3 × 10⁵ + 0 × 10⁴ + 4 × 10³ + 0 × 10² + 1 × 10¹ + 5 × 10⁰
2. −7: ℤ, ℚ, ℝ, ℂ. 0.333…: ℚ, ℝ, ℂ. √9 = 3: ℕ, ℕ₀, ℤ, ℚ, ℝ, ℂ. √7: irrational, ℝ, ℂ. 22/7: ℚ, ℝ, ℂ (it is not π). 4 + 2i: ℂ only.
3. (a) distributive (b) associative (c) commutative
4. 36 ÷ 6 × 3 − 4 = 6 × 3 − 4 = 18 − 4 = 14
5. 3(256) = 768; −5(−1) = 5
6. a³b⁻⁵ = a³/b⁵
7. 1/√16 = 1/4; (∛8)⁴ = 2⁴ = 16
8. 5.06 × 10⁻⁴ and 9.21 × 10⁷; product = 46.6026 × 10³ = 4.66026 × 10⁴
9. 8 − 7 = 1
10. 5√2 + 3√2 = 8√2
11. 16 − 24i + 9i² = 7 − 24i
12. 24 = 2³ × 3, 36 = 2² × 3². HCF = 2² × 3 = 12; LCM = 2³ × 3² = 72

## LU2 part 1: equations, inequalities and domain (week 2)

LU2 starts with solving equations and inequalities, including absolute-value forms, and finding the domain of an expression. The 2021 exam's 30-mark question was built from exactly these: a domain, a linear equation, complex numbers and a linear inequality.

### 2.1 Linear equations

Goal: get x alone by doing the same thing to both sides. Expand brackets, collect x terms on one side, constants on the other, then divide.

Worked example: 3(x − 4) + 5 = 2x + 7

- Expand: 3x − 12 + 5 = 2x + 7
- Simplify: 3x − 7 = 2x + 7
- Collect: 3x − 2x = 7 + 7
- **x = 14**. Check: 3(10) + 5 = 35 and 2(14) + 7 = 35 ✓

With fractions, multiply every term by the LCD first.

Worked example: (x + 2)/3 − (x − 1)/4 = 2. The LCD is 12.

- 4(x + 2) − 3(x − 1) = 24
- 4x + 8 − 3x + 3 = 24
- x + 11 = 24, so **x = 13**

The bracket around (x − 1) matters: −3(x − 1) = −3x **+ 3**. Dropping it is the most common error.

### 2.2 Linear inequalities

Solve like an equation, with one extra rule: **multiplying or dividing by a negative number reverses the inequality sign.**

Worked example: −2x + 5 ≤ 11

- −2x ≤ 6
- Divide by −2 and flip: **x ≥ −3**

Write the answer three ways:

| Form | Answer |
| --- | --- |
| Inequality | x ≥ −3 |
| Interval notation | \[−3, ∞) — square bracket includes, round bracket excludes |
| Set-builder | {x ∈ ℝ : x ≥ −3} |
| Number line | closed dot at −3, arrow to the right |

Compound inequality: −3 < 2x + 1 ≤ 7. Work on all three parts at once.

- Subtract 1: −4 < 2x ≤ 6
- Divide by 2: **−2 < x ≤ 3**, or (−2, 3\]

### 2.3 Absolute-value equations

|A| = k (with k ≥ 0) splits into two equations: A = k or A = −k. If k < 0 there is no solution, because an absolute value is never negative.

Worked example: |2x − 3| = 7

- 2x − 3 = 7 → x = 5
- 2x − 3 = −7 → x = −2
- **x = 5 or x = −2**

### 2.4 Absolute-value inequalities

- **|A| < k** means A is within k of 0: **−k < A < k** (one interval, "and").
- **|A| > k** means A is more than k from 0: **A < −k or A > k** (two pieces, "or").

Worked example: |x − 2| < 5 → −5 < x − 2 < 5 → **−3 < x < 7**.

Worked example: |3x + 1| ≥ 8

- 3x + 1 ≥ 8 → x ≥ 7/3
- or 3x + 1 ≤ −8 → x ≤ −3
- **x ≤ −3 or x ≥ 7/3**

### 2.5 Domain of an expression

The **domain** is the set of x-values for which the expression is defined. Two things restrict it:

1. A denominator can't be 0.
2. An even root (√, ⁴√) needs a radicand ≥ 0. Cube roots accept any real number.

| Expression | Restriction | Domain |
| --- | --- | --- |
| 5/(x − 3) | x − 3 ≠ 0 | x ≠ 3, i.e. ℝ \\ {3} |
| (x + 1)/(x² − 9) | x² − 9 = (x − 3)(x + 3) ≠ 0 | x ≠ 3 and x ≠ −3 |
| √(2x − 6) | 2x − 6 ≥ 0 | x ≥ 3, i.e. \[3, ∞) |
| √(x + 4)/(x − 1) | x + 4 ≥ 0 and x ≠ 1 | x ≥ −4, x ≠ 1 |
| 1/√(5 − x) | 5 − x > 0 (strict, since it's also a denominator) | x < 5 |

### 2.6 Quadratic equations

A quadratic is ax² + bx + c = 0. Always rearrange to = 0 first.

**By factoring.** Find two numbers that multiply to ac and add to b.

- x² − 5x + 6 = 0 → (x − 2)(x − 3) = 0 → **x = 2 or x = 3**
- 2x² + 3x − 2 = 0 → ac = −4; the numbers are 4 and −1 → 2x² + 4x − x − 2 = 2x(x + 2) − 1(x + 2) = (2x − 1)(x + 2) = 0 → **x = ½ or x = −2**

**By the quadratic formula**, when it won't factor:

```latex
x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
```

The **discriminant** b² − 4ac tells you the roots before you solve: positive = two real roots; zero = one repeated root; negative = no real roots (two complex roots).

Worked example: x² − 4x − 1 = 0 → x = (4 ± √(16 + 4))/2 = (4 ± √20)/2 = **2 ± √5** (about 4.24 and −0.24).

**Word problems.** A Studocu question gives a scenario that becomes 4n² + 8n − 192 = 0. Divide by 4: n² + 2n − 48 = 0 → (n + 8)(n − 6) = 0 → n = 6 (reject −8 when n counts something).

### 2.7 Simultaneous linear equations

Solve two equations in two unknowns by substitution or elimination.

Worked example: x + y = 10 and 2x − y = 5. Add them: 3x = 15, so x = 5 and y = 5.

### LU2 part 1 exercises

1. Solve 5x − 3 = 2(x + 6).
2. Solve (2x − 1)/5 = (x + 4)/3.
3. Solve 4 − 3x > 13 and give the answer in interval notation.
4. Solve −1 ≤ (x − 2)/3 < 4.
5. Solve |x − 4| = 9.
6. Solve |5 − 2x| ≤ 3.
7. Solve |2x + 3| > 5.
8. Find the domain of (x + 2)/(x² − 4x).
9. Find the domain of √(10 − 2x).
10. Solve x² + x − 12 = 0.
11. Solve 3x² − 5x − 2 = 0.
12. Solve x² − 4x − 1 = 0 by the formula; give exact answers.
13. A rectangle's length is 3 cm more than its width and its area is 40 cm². Find its dimensions.
14. Solve 3x + 2y = 12 and x − y = −1.

**Answers**

1. 3x = 15, x = 5
2. 3(2x − 1) = 5(x + 4) → 6x − 3 = 5x + 20 → x = 23
3. −3x > 9 → x < −3, i.e. (−∞, −3)
4. −3 ≤ x − 2 < 12 → −1 ≤ x < 14
5. x − 4 = 9 or x − 4 = −9 → x = 13 or x = −5
6. −3 ≤ 5 − 2x ≤ 3 → −8 ≤ −2x ≤ −2 → 1 ≤ x ≤ 4 (both signs flipped)
7. 2x + 3 > 5 → x > 1, or 2x + 3 < −5 → x < −4
8. x(x − 4) ≠ 0 → x ≠ 0 and x ≠ 4
9. 10 − 2x ≥ 0 → x ≤ 5, i.e. (−∞, 5\]
10. (x + 4)(x − 3) = 0 → x = −4 or x = 3
11. (3x + 1)(x − 2) = 0 → x = −⅓ or x = 2
12. x = 2 ± √5
13. w(w + 3) = 40 → w² + 3w − 40 = 0 → (w + 8)(w − 5) = 0 → width 5 cm, length 8 cm
14. From the second, x = y − 1. Then 3(y − 1) + 2y = 12 → 5y = 15 → y = 3, x = 2

## LU2 part 2: factoring, rational expressions and radicals (week 3)

Factoring is the skill the rest of LU2 depends on: rational expressions simplify only after you factor them. Always check for a common factor first, then count terms to pick the method.

### 2.8 Choosing a factoring method

| Terms | Look for | Pattern |
| --- | --- | --- |
| Any | Common factor | 6x³ − 9x² = 3x²(2x − 3) |
| 2 | Difference of squares | a² − b² = (a − b)(a + b) |
| 2 | Sum of cubes | a³ + b³ = (a + b)(a² − ab + b²) |
| 2 | Difference of cubes | a³ − b³ = (a − b)(a² + ab + b²) |
| 3 | Perfect square | a² + 2ab + b² = (a + b)² |
| 3 | Trinomial | x² + bx + c, or ax² + bx + c by splitting the middle term |
| 4 | Grouping | ax + ay + bx + by = a(x + y) + b(x + y) = (a + b)(x + y) |

A sum of squares, a² + b², does not factor over the real numbers.

### 2.9 Trinomials

**When a = 1:** find two numbers that multiply to c and add to b.

- x² + 7x + 12: 3 × 4 = 12, 3 + 4 = 7 → (x + 3)(x + 4)
- x² − x − 20: −5 × 4 = −20, −5 + 4 = −1 → (x − 5)(x + 4)

**When a ≠ 1 (splitting the middle term):** find two numbers that multiply to ac and add to b, split bx with them, then group.

Worked example: 6x² + 11x − 10

- ac = 6 × (−10) = −60. The numbers 15 and −4 multiply to −60 and add to 11.
- 6x² + 15x − 4x − 10
- 3x(2x + 5) − 2(2x + 5)
- **(3x − 2)(2x + 5)**. Check by expanding: 6x² + 15x − 4x − 10 ✓

### 2.10 Sum and difference of cubes

Remember the signs with **SOAP**: the first bracket has the **S**ame sign as the original, the middle term of the second bracket is the **O**pposite, and the last term is **A**lways **P**ositive.

- x³ − 27 = x³ − 3³ = **(x − 3)(x² + 3x + 9)**
- 8y³ + 125 = (2y)³ + 5³ = **(2y + 5)(4y² − 10y + 25)**

Learn the cubes 1, 8, 27, 64, 125, 216, 343, 512, 729, 1000 so you spot them.

### 2.11 Factoring fully

"Factor fully" means keep going until nothing more factors.

Worked example: 2x³ − 18x = 2x(x² − 9) = **2x(x − 3)(x + 3)**

Worked example: 81 − y⁴ = (9 − y²)(9 + y²) = **(3 − y)(3 + y)(9 + y²)**

### 2.12 Rational expressions

A rational expression is a fraction of polynomials. Factor top and bottom, cancel common **factors** (never terms), and state the restrictions.

Worked example: simplify (x² − 9)/(x² + 5x + 6).

- Factor: (x − 3)(x + 3) / \[(x + 2)(x + 3)\]
- Cancel (x + 3): **(x − 3)/(x + 2)**, with x ≠ −2 and x ≠ −3

You can't cancel the x in (x + 3)/x, because x is a term of the numerator, not a factor.

**Multiply and divide.** Factor everything, then cancel. To divide, multiply by the reciprocal.

- (x² − 4)/(x + 1) × (x + 1)/(x − 2) = (x − 2)(x + 2)(x + 1) / \[(x + 1)(x − 2)\] = **x + 2**

**Add and subtract.** Find the LCD by factoring the denominators, rewrite each fraction over it, then combine numerators.

Worked example: 3/(x − 3) − 18/(x² − 9)

- LCD = (x − 3)(x + 3)
- = \[3(x + 3) − 18\] / \[(x − 3)(x + 3)\]
- = (3x − 9) / \[(x − 3)(x + 3)\]
- = 3(x − 3) / \[(x − 3)(x + 3)\] = **3/(x + 3)**

**Rational equations.** Multiply through by the LCD, solve, and reject any answer that makes a denominator 0.

- x/(x − 2) = 3 → x = 3(x − 2) → x = 3x − 6 → x = 3. Since 3 ≠ 2, it stands.

### 2.13 Radicals and rational exponents

| Rule | Example |
| --- | --- |
| √a × √b = √(ab) | √3 × √12 = √36 = 6 |
| √a ÷ √b = √(a/b) | √50 ÷ √2 = √25 = 5 |
| Simplify by square factors | √75 = √(25 × 3) = 5√3 |
| Add only like surds | 2√3 + 5√3 = 7√3; √2 + √3 does not combine |
| Rationalise a single surd | 6/√3 = 6√3/3 = 2√3 |
| Rationalise with the conjugate | 1/(2 + √3) × (2 − √3)/(2 − √3) = (2 − √3)/(4 − 3) = 2 − √3 |
| Radical to exponent | ⁿ√(xᵐ) = x^(m/n), so √(x⁵) = x^(5/2) |
| Exponent to radical | x^(3/2) = (√x)³ |

Worked example: (8x⁶)^(1/3) = 8^(1/3) × x^(6/3) = **2x²**

### LU2 part 2 exercises

1. Factor 12a²b − 18ab².
2. Factor x² − 11x + 28.
3. Factor 2x² − 7x − 15.
4. Factor fully 81 − y⁴ and say why the last factor stops.
5. Factor x³ + 64.
6. Factor 27a³ − 8b³.
7. Factor fully 3x³ − 12x² − 15x.
8. Simplify (x² + 2x − 15)/(x² − 9) and state restrictions.
9. Simplify \[(x² − 1)/(x² + 3x)\] ÷ \[(x − 1)/x\].
10. Simplify 1/(x + 2) + 2/(x − 2).
11. Simplify √48 − √27 + √12.
12. Rationalise 10/√5 and 4/(3 − √5).
13. Evaluate 32^(3/5).
14. Simplify (27x⁹)^(2/3).

**Answers**

1. 6ab(2a − 3b)
2. (x − 4)(x − 7)
3. ac = −30, numbers −10 and 3: 2x² − 10x + 3x − 15 = 2x(x − 5) + 3(x − 5) = (2x + 3)(x − 5)
4. (3 − y)(3 + y)(9 + y²). 9 + y² is a sum of squares, which doesn't factor over the reals.
5. (x + 4)(x² − 4x + 16)
6. (3a − 2b)(9a² + 6ab + 4b²)
7. 3x(x² − 4x − 5) = 3x(x − 5)(x + 1)
8. (x + 5)(x − 3)/\[(x − 3)(x + 3)\] = (x + 5)/(x + 3), with x ≠ 3 and x ≠ −3
9. (x − 1)(x + 1)/\[x(x + 3)\] × x/(x − 1) = (x + 1)/(x + 3)
10. &#91;(x − 2) + 2(x + 2)\]/\[(x + 2)(x − 2)\] = (3x + 2)/(x² − 4)
11. 4√3 − 3√3 + 2√3 = 3√3
12. 10√5/5 = 2√5; 4(3 + √5)/(9 − 5) = 3 + √5
13. (⁵√32)³ = 2³ = 8
14. 27^(2/3) × x^(9 × 2/3) = 9x⁶

## LU3 part 1: statements, connectives, quantifiers and implications (week 4)

LU3 begins the discrete maths that school doesn't teach. Logic here is the same logic as Java's `&&`, `||` and `!`, so this unit also pays off in PROG5121.

### 3.1 Statements

A **statement** (proposition) is a sentence that is either true or false, but not both.

| Sentence | Statement? | Why |
| --- | --- | --- |
| 7 is a prime number. | Yes (true) | It has a definite truth value |
| Durban is the capital of South Africa. | Yes (false) | False statements are still statements |
| Close the door. | No | A command has no truth value |
| Is it raining? | No | A question has no truth value |
| x + 2 = 5 | No | An **open sentence** (predicate): its truth depends on x |

An **atomic** statement can't be broken into smaller statements ("5 is odd"). A **molecular** (compound) statement joins atomic ones with connectives ("5 is odd and 6 is even").

### 3.2 Connectives

| Connective | Symbol | Read as | True when | Java |
| --- | --- | --- | --- | --- |
| Negation | ¬P | not P | P is false | `!p` |
| Conjunction | P ∧ Q | P and Q | both are true | `p && q` |
| Disjunction | P ∨ Q | P or Q | at least one is true (inclusive or) | `p \|\| q` |
| Conditional (implication) | P → Q | if P then Q | every case except P true and Q false | — |
| Biconditional | P ↔ Q | P if and only if Q | P and Q have the same truth value | `p == q` |

The full truth table:

| P | Q | ¬P | P ∧ Q | P ∨ Q | P → Q | P ↔ Q |
| --- | --- | --- | --- | --- | --- | --- |
| T | T | F | T | T | T | T |
| T | F | F | F | T | **F** | F |
| F | T | T | F | T | T | F |
| F | F | T | F | F | T | T |

### 3.3 Implications

In P → Q, P is the **hypothesis** (antecedent) and Q the **conclusion** (consequent). An implication is false only when the hypothesis is true and the conclusion is false.

Think of it as a promise: "If you pass the test, I'll give you R100." The promise is broken only if you pass and don't get paid. If you fail, the promise isn't broken whatever happens, so the implication is **vacuously true**.

The same implication P → Q can be worded many ways:

- If P, then Q
- Q if P
- P only if Q
- P is **sufficient** for Q
- Q is **necessary** for P
- Q whenever P

"Only if" trips people up: "You can log in only if your password is correct" means login → correct password.

**Related implications** of P → Q:

| Name | Form | Equivalent to the original? |
| --- | --- | --- |
| Converse | Q → P | No |
| Inverse | ¬P → ¬Q | No (but equivalent to the converse) |
| **Contrapositive** | ¬Q → ¬P | **Yes, always** |

Worked example. Original: "If n is divisible by 4, then n is even." (True)

- Converse: "If n is even, then n is divisible by 4." False: n = 6.
- Inverse: "If n is not divisible by 4, then n is not even." False: n = 6.
- Contrapositive: "If n is not even, then n is not divisible by 4." True, like the original.

### 3.4 Negating statements

**De Morgan's laws** and the negation of an implication:

- ¬(P ∧ Q) ≡ ¬P ∨ ¬Q
- ¬(P ∨ Q) ≡ ¬P ∧ ¬Q
- ¬(P → Q) ≡ P ∧ ¬Q
- ¬(¬P) ≡ P

Worked example: negate "If it rains, the match is cancelled." The negation is "It rains **and** the match is not cancelled." A negated implication is never another "if…then".

In code: `!(age >= 18 && hasID)` is the same as `age < 18 || !hasID`.

### 3.5 Quantifiers

A predicate P(x) becomes a statement when you quantify x over a **domain**.

- **Universal** ∀x P(x): "for all x, P(x)". True only if P(x) holds for every x in the domain. One counterexample makes it false.
- **Existential** ∃x P(x): "there exists an x such that P(x)". True if at least one x works.

Examples over the integers:

- ∀x (x² ≥ 0): true
- ∀x (x² > 0): false; counterexample x = 0
- ∃x (x² = 2): false over the integers, but true over the reals (x = √2). The domain matters.

**Negating quantifiers:** swap the quantifier and negate the inside.

- ¬∀x P(x) ≡ ∃x ¬P(x): "not everyone passed" = "someone didn't pass"
- ¬∃x P(x) ≡ ∀x ¬P(x): "no one cheated" = "everyone didn't cheat"

**Nested quantifiers:** order matters.

- ∀x ∃y (x + y = 0) over the integers is **true**: for each x, choose y = −x.
- ∃y ∀x (x + y = 0) is **false**: no single y cancels every x.

### LU3 part 1 exercises

1. Which are statements? (a) 2 + 2 = 5 (b) Please submit by Friday. (c) x > 10 (d) Every prime greater than 2 is odd.
2. Let P: "The password is correct" and Q: "The user is logged in". Write in words: (a) P ∧ ¬Q (b) ¬P → ¬Q (c) Q → P.
3. Write "You get a distinction only if you score at least 75%" in the form if…then.
4. For "If a shape is a square, then it has four sides": write the converse, inverse and contrapositive, and say which are true.
5. Negate: (a) "The file is open and the user is an admin." (b) "The server is down or the cable is unplugged." (c) "If you study, you will pass."
6. Over the integers, decide true or false and justify: (a) ∀x (2x > x) (b) ∃x (x² = x) (c) ∀x ∃y (y > x).
7. Negate ∀x ∃y (x < y) and simplify so ¬ sits only next to the inner statement.
8. Rewrite `!(x > 5 || y == 0)` without the `!`.

**Answers**

1. (a) Yes (false) (b) No, a command (c) No, an open sentence (d) Yes (true)
2. (a) The password is correct and the user is not logged in. (b) If the password is not correct, then the user is not logged in. (c) If the user is logged in, then the password is correct.
3. If you get a distinction, then you scored at least 75%.
4. Converse: if it has four sides, it is a square (false: a rectangle). Inverse: if it is not a square, it doesn't have four sides (false: a rectangle). Contrapositive: if it doesn't have four sides, it is not a square (true).
5. (a) The file is not open or the user is not an admin. (b) The server is not down and the cable is not unplugged. (c) You study and you do not pass.
6. (a) False: x = 0 gives 0 > 0, and negatives fail too. (b) True: x = 0 or x = 1. (c) True: for any x, take y = x + 1.
7. ∃x ∀y (x ≥ y). (Over the integers this is false: there is no largest integer.)
8. `x <= 5 && y != 0`

## LU3 part 2: sets, sequences and functions (week 5)

LU3 sessions 24–37 cover sets and Venn diagrams, sequences and functions. The 2021 exam's 15-mark functions question started with inverse images, so learn that term exactly.

### 3.6 Set notation

A **set** is an unordered collection of distinct objects called **elements**.

| Notation | Meaning | Example |
| --- | --- | --- |
| {1, 2, 3} | Roster form: list the elements | A = {2, 4, 6} |
| {x ∈ ℤ : 0 < x < 4} | Set-builder form: "the set of integers x such that 0 < x < 4" | = {1, 2, 3} |
| a ∈ A / a ∉ A | a is / is not an element of A | 4 ∈ A, 5 ∉ A |
| ∅ or {} | The empty set | {x ∈ ℝ : x² = −1} = ∅ |
| U | The universal set: everything under discussion | U = {1, …, 10} |
| \|A\| | Cardinality: number of elements | \|{2, 4, 6}\| = 3 |
| A ⊆ B | A is a subset of B: every element of A is in B | {2} ⊆ {2, 4} |
| A ⊂ B | Proper subset: A ⊆ B and A ≠ B | {2} ⊂ {2, 4} |
| A = B | Same elements (order and repeats don't matter) | {1, 2} = {2, 1, 1} |
| 𝒫(A) | Power set: the set of all subsets of A | 𝒫({a, b}) = {∅, {a}, {b}, {a, b}} |

A set with n elements has 2ⁿ subsets. ∅ is a subset of every set, and every set is a subset of itself.

### 3.7 Set operations

| Operation | Symbol | Elements | Example: A = {1, 2, 3, 4}, B = {3, 4, 5}, U = {1, …, 6} |
| --- | --- | --- | --- |
| Union | A ∪ B | in A or B (or both) | {1, 2, 3, 4, 5} |
| Intersection | A ∩ B | in both | {3, 4} |
| Difference | A \\ B | in A but not B | {1, 2} |
| Complement | A′ (or Ā) | in U but not A | {5, 6} |

Sets are **disjoint** if A ∩ B = ∅. De Morgan's laws hold for sets: (A ∪ B)′ = A′ ∩ B′ and (A ∩ B)′ = A′ ∪ B′.

### 3.8 Venn diagrams

Draw a rectangle for U and a circle for each set. Fill the innermost region (the intersection) first, then work outwards.

Worked example: of 40 students, 25 take Java, 18 take Python and 7 take both.

- Both: 7
- Java only: 25 − 7 = 18
- Python only: 18 − 7 = 11
- Neither: 40 − (18 + 7 + 11) = **4**

The same logic gives the formula |A ∪ B| = |A| + |B| − |A ∩ B| = 25 + 18 − 7 = 36. LU4 builds on it.

### 3.9 Sequences

A **sequence** is an ordered list of numbers a₁, a₂, a₃, … (the **terms**). Unlike a set, order matters and repeats are allowed. Two ways to define one:

- **Closed formula**: aₙ given directly in terms of n, e.g. aₙ = 3n + 1 gives 4, 7, 10, 13, …
- **Recursive definition**: each term from the previous ones, plus a starting value, e.g. a₁ = 4, aₙ = aₙ₋₁ + 3

| Type | Pattern | General term | Sum of first n terms |
| --- | --- | --- | --- |
| Arithmetic | add a common difference d | aₙ = a₁ + (n − 1)d | Sₙ = n/2 × \[2a₁ + (n − 1)d\] |
| Geometric | multiply by a common ratio r | aₙ = a₁ × rⁿ⁻¹ | Sₙ = a₁(rⁿ − 1)/(r − 1), r ≠ 1 |

Worked example (arithmetic): 5, 9, 13, 17, … has d = 4, so aₙ = 5 + 4(n − 1) = 4n + 1, and a₃₀ = 121. The sum of the first 30 terms is 30/2 × (10 + 116) = **1 890**.

Worked example (geometric): 3, 6, 12, 24, … has r = 2, so aₙ = 3 × 2ⁿ⁻¹ and a₁₀ = 3 × 512 = 1 536.

Other sequences to recognise:

- Squares 1, 4, 9, 16 (aₙ = n²) and triangular numbers 1, 3, 6, 10 (aₙ = n(n + 1)/2)
- Fibonacci: F₁ = F₂ = 1, Fₙ = Fₙ₋₁ + Fₙ₋₂, giving 1, 1, 2, 3, 5, 8, 13, …
- Powers of 2: 1, 2, 4, 8, 16, …, which count bit patterns in LU4

### 3.10 Functions

A **function** f: A → B assigns to **each** element of A **exactly one** element of B.

- A is the **domain**; B is the **codomain**.
- f(a) is the **image** of a.
- The **range** is the set of images actually reached. It's a subset of the codomain.
- The **inverse image** (preimage) of b is f⁻¹(b) = {a ∈ A : f(a) = b}: every input that lands on b. It is a set, and can be empty.

A rule is **not** a function if some input has no output, or some input has two outputs.

Worked example: A = {1, 2, 3, 4}, B = {a, b, c, d}, with f(1) = a, f(2) = b, f(3) = a, f(4) = c.

- f is a function: each input has exactly one output.
- Range = {a, b, c}, a proper subset of the codomain.
- Inverse images: f⁻¹(a) = {1, 3}, f⁻¹(b) = {2}, f⁻¹(c) = {4}, f⁻¹(d) = ∅.

**Ways to represent a function:** a formula (f(x) = 2x + 1), a table of inputs and outputs, an arrow diagram between two ovals, two-line notation (top row inputs, bottom row outputs), or a graph.

### 3.11 Types of function

| Type | Meaning | Test |
| --- | --- | --- |
| **Injective** (one-to-one) | different inputs always give different outputs | no element of B is hit twice; horizontal line test on a graph |
| **Surjective** (onto) | every element of the codomain is hit | range = codomain |
| **Bijective** | both injective and surjective | a perfect pairing; only bijections have an inverse function |

Examples on ℤ → ℤ:

- f(x) = x + 3: bijective. Its inverse is f⁻¹(x) = x − 3.
- g(x) = 2x: injective, not surjective (odd numbers are never hit).
- h(x) = x²: neither (h(2) = h(−2), and negatives are never hit).

By formula shape, also know **linear** (f(x) = mx + c), **quadratic** (ax² + bx + c), **exponential** (a × bˣ), **constant** (f(x) = k) and the **identity** function (f(x) = x).

**Composition:** (g ∘ f)(x) = g(f(x)), apply f first. If f(x) = 2x and g(x) = x + 1, then (g ∘ f)(3) = g(6) = 7 but (f ∘ g)(3) = f(4) = 8. Order matters.

**Finding an inverse:** write y = f(x), swap x and y, solve for y. For f(x) = (x − 4)/3: x = (y − 4)/3 → y = 3x + 4, so f⁻¹(x) = 3x + 4.

### LU3 part 2 exercises

1. List {x ∈ ℤ : −2 ≤ x < 3} in roster form and give its cardinality.
2. Write {1, 4, 9, 16, 25} in set-builder form.
3. With U = {1, …, 10}, A = {1, 2, 3, 4, 5}, B = {2, 4, 6, 8, 10}: find A ∪ B, A ∩ B, A \\ B, B′ and (A ∪ B)′.
4. How many subsets does {a, b, c, d} have? List the subsets with exactly two elements.
5. In a group of 60, 35 use Android, 30 use iPhone and 10 use both. How many use neither? How many use exactly one?
6. Find aₙ and a₂₀ for 7, 4, 1, −2, …
7. Find the 8th term of 2, 6, 18, 54, …
8. Write a recursive definition for 2, 5, 11, 23, 47, … (each term is double the last plus 1).
9. f: {1, 2, 3, 4} → {p, q, r} with f(1) = q, f(2) = q, f(3) = r, f(4) = p. Is f injective? Surjective? Find f⁻¹(q) and the range.
10. Classify f: ℝ → ℝ, f(x) = 5x − 2, and find its inverse.
11. If f(x) = x² and g(x) = x − 3, find (f ∘ g)(5) and (g ∘ f)(5).
12. Explain why "assign each student their email address(es)" is not a function when a student has two addresses.

**Answers**

1. {−2, −1, 0, 1, 2}; cardinality 5
2. {n² : n ∈ ℕ, 1 ≤ n ≤ 5}
3. A ∪ B = {1, 2, 3, 4, 5, 6, 8, 10}; A ∩ B = {2, 4}; A \\ B = {1, 3, 5}; B′ = {1, 3, 5, 7, 9}; (A ∪ B)′ = {7, 9}
4. 2⁴ = 16. Two-element subsets: {a, b}, {a, c}, {a, d}, {b, c}, {b, d}, {c, d}
5. |A ∪ I| = 35 + 30 − 10 = 55, so neither = 5. Exactly one = 25 + 20 = 45
6. d = −3; aₙ = 7 − 3(n − 1) = 10 − 3n; a₂₀ = −50
7. r = 3; a₈ = 2 × 3⁷ = 4 374
8. a₁ = 2, aₙ = 2aₙ₋₁ + 1
9. Not injective (1 and 2 both map to q). Surjective (p, q, r are all hit). f⁻¹(q) = {1, 2}. Range = {p, q, r}
10. Bijective. y = 5x − 2 → x = 5y − 2 → f⁻¹(x) = (x + 2)/5
11. (f ∘ g)(5) = f(2) = 4; (g ∘ f)(5) = g(25) = 22
12. A function gives each input exactly one output; that student's input would have two outputs.

## LU4 part 1: counting (week 6)

LU4 Theme 1 (sessions 38–43) covers the additive and multiplicative principles, Cartesian products, the size of unions and counting functions. Before any count, decide: is it one choice **or** another (add), or one choice **and then** another (multiply)?

### 4.1 The additive principle

If A and B are **disjoint** (no overlap), the number of ways to pick one item from A **or** B is |A| + |B|.

Example: you have 5 Java books and 3 Python books. You can pick one book in 5 + 3 = **8** ways.

### 4.2 The multiplicative principle

If one choice can be made in m ways, and **for each** of those a second choice in n ways, the pair can be made in m × n ways. It extends to any number of stages.

| Situation | Count |
| --- | --- |
| 4 shirts and 3 trousers: an outfit | 4 × 3 = 12 |
| A 4-digit PIN (digits can repeat) | 10 × 10 × 10 × 10 = 10⁴ = 10 000 |
| An 8-bit string (each bit 0 or 1) | 2⁸ = 256 |
| A 3-letter code, no letter repeated | 26 × 25 × 24 = 15 600 |
| A plate with 3 letters then 3 digits | 26³ × 10³ = 17 576 000 |

The 8-bit case is why a byte holds 256 values, and why an IPv4 octet runs from 0 to 255.

### 4.3 Cartesian products

The **Cartesian product** A × B is the set of all ordered pairs (a, b) with a ∈ A and b ∈ B. By the multiplicative principle, |A × B| = |A| × |B|.

Example: A = {1, 2}, B = {x, y, z}.

A × B = {(1, x), (1, y), (1, z), (2, x), (2, y), (2, z)}, so |A × B| = 2 × 3 = 6.

Order inside a pair matters: (1, x) ≠ (x, 1), and A × B ≠ B × A in general.

### 4.4 Counting with sets: inclusion–exclusion

When sets overlap, adding counts the overlap twice, so subtract it once.

```latex
|A \cup B| = |A| + |B| - |A \cap B|
```

Worked example: how many integers from 1 to 100 are divisible by 2 or 3?

- Divisible by 2: ⌊100/2⌋ = 50
- Divisible by 3: ⌊100/3⌋ = 33
- Divisible by both, i.e. by 6: ⌊100/6⌋ = 16
- Answer: 50 + 33 − 16 = **67**

For three sets, add the singles, subtract the pairs, add back the triple:

```latex
|A \cup B \cup C| = |A| + |B| + |C| - |A \cap B| - |A \cap C| - |B \cap C| + |A \cap B \cap C|
```

**Complement counting** is often faster: count everything, then subtract what you don't want.

Worked example: 6-character passwords from lowercase letters and digits (36 symbols) that contain at least one digit = all passwords − passwords with no digits = 36⁶ − 26⁶ = 2 176 782 336 − 308 915 776 = **1 867 866 560**.

### 4.5 Permutations and combinations

These two formulas come from the multiplicative principle and appear in most counting questions.

|  | Order matters? | Formula | Example |
| --- | --- | --- | --- |
| **Permutation** P(n, k) | Yes | n!/(n − k)! | President, VP and secretary from 10 people: 10 × 9 × 8 = 720 |
| **Combination** C(n, k) | No | n!/\[k!(n − k)!\] | A committee of 3 from 10: 720/3! = 120 |

n! ("n factorial") = n × (n − 1) × … × 1, with 0! = 1. Bit strings link both ideas: the number of 8-bit strings with exactly three 1s is C(8, 3) = 56, because you choose which 3 of the 8 positions hold a 1.

### 4.6 Counting functions

Let |A| = m and |B| = n.

| Functions from A to B | Count | Why |
| --- | --- | --- |
| All functions | nᵐ | each of the m inputs independently picks one of n outputs |
| Injective (m ≤ n) | n × (n − 1) × … × (n − m + 1) = P(n, m) | each input must pick an output not already used |
| Bijective (m = n) | n! | an injection where every output gets used |
| Surjective | all functions minus those that miss an output, by inclusion–exclusion | see below |

Worked example: functions from {1, 2, 3} to {a, b, c, d}: all = 4³ = 64; injective = 4 × 3 × 2 = 24; surjective = 0, since 3 inputs can't cover 4 outputs.

Worked example (surjections): functions from a 4-element set onto {a, b, c}.

- All functions: 3⁴ = 81
- Those missing a given output: 2⁴ = 16 each; there are 3 outputs to miss → subtract 3 × 16 = 48
- Those missing two given outputs (all map to one): 1⁴ = 1 each; 3 such pairs, subtracted twice above → add back 3
- Surjections: 81 − 48 + 3 = **36**

### LU4 part 1 exercises

1. A canteen has 4 starters and 6 mains. In how many ways can you order (a) a starter or a main (b) a starter and a main?
2. How many 3-letter codes are there (a) with repetition (b) without repetition?
3. List A × B for A = {a, b} and B = {1, 2, 3}. What is |B × B|?
4. How many integers from 1 to 200 are divisible by 4 or 6?
5. Of 100 students, 45 take Maths, 40 Networks and 35 Java. 15 take Maths and Networks, 12 Maths and Java, 10 Networks and Java, and 5 all three. How many take none?
6. How many 4-bit strings are there? How many have exactly two 1s? List them.
7. How many functions are there from {1, 2, 3} to {a, b, c, d}? How many are injective?
8. How many bijections are there from {1, 2, 3, 4, 5} to itself?
9. In how many ways can a 5-person team be chosen from 12 applicants? In how many ways can a captain and vice-captain be chosen from those 12?
10. How many surjective functions are there from {1, 2, 3} onto {x, y}?

**Answers**

1. (a) 4 + 6 = 10 (b) 4 × 6 = 24
2. (a) 26³ = 17 576 (b) 26 × 25 × 24 = 15 600
3. {(a, 1), (a, 2), (a, 3), (b, 1), (b, 2), (b, 3)}; |B × B| = 9
4. 50 + 33 − 16 = 67 (divisible by both means divisible by lcm(4, 6) = 12: ⌊200/12⌋ = 16)
5. Union = 45 + 40 + 35 − 15 − 12 − 10 + 5 = 88, so none = 12
6. 2⁴ = 16. Exactly two 1s: C(4, 2) = 6: 0011, 0101, 0110, 1001, 1010, 1100
7. 4³ = 64; injective 4 × 3 × 2 = 24
8. 5! = 120
9. C(12, 5) = 792; P(12, 2) = 12 × 11 = 132
10. 2³ − 2 = 6 (all functions minus the 2 that send everything to one output)

## LU4 part 2: data representation (week 7)

LU4 Theme 2 (sessions 44–49) covers number bases, binary and hex arithmetic, text, colour and IP addresses with subnets. It is the most practical part of the module, and the same subnetting is worth 10 marks in Networks.

### 4.7 Number bases

In base b, each place is worth a power of b. Write the base as a subscript: 1011₂, 2F₁₆, 47₁₀. In code, hex is written 0x2F.

| Base | Name | Digits | Place values (right to left) |
| --- | --- | --- | --- |
| 2 | Binary | 0, 1 | 1, 2, 4, 8, 16, 32, 64, 128… |
| 8 | Octal | 0–7 | 1, 8, 64, 512… |
| 10 | Decimal | 0–9 | 1, 10, 100, 1000… |
| 16 | Hexadecimal | 0–9, A=10, B=11, C=12, D=13, E=14, F=15 | 1, 16, 256, 4096… |

Units: a **bit** is one binary digit; a **nibble** is 4 bits (one hex digit); a **byte** is 8 bits (two hex digits).

### 4.8 Converting between bases

**Binary to decimal:** add the place values where there's a 1.

| 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 0 | 1 | 1 | 0 | 1 | 1 | 0 |

10110110₂ = 128 + 32 + 16 + 4 + 2 = **182**

**Decimal to binary (repeated division):** divide by 2, write the remainder, repeat on the quotient, then read the remainders from the **bottom up**.

Worked example: 156

| Division | Quotient | Remainder |
| --- | --- | --- |
| 156 ÷ 2 | 78 | 0 |
| 78 ÷ 2 | 39 | 0 |
| 39 ÷ 2 | 19 | 1 |
| 19 ÷ 2 | 9 | 1 |
| 9 ÷ 2 | 4 | 1 |
| 4 ÷ 2 | 2 | 0 |
| 2 ÷ 2 | 1 | 0 |
| 1 ÷ 2 | 0 | 1 |

Reading up: **10011100₂**. Check: 128 + 16 + 8 + 4 = 156 ✓. The faster method for numbers up to 255: subtract the largest place value that fits, repeatedly (156 − 128 = 28, 28 − 16 = 12, 12 − 8 = 4, 4 − 4 = 0).

**Hex to decimal:** multiply each digit by its place value. 2AF₁₆ = 2 × 256 + 10 × 16 + 15 × 1 = 512 + 160 + 15 = **687**.

**Decimal to hex:** repeated division by 16. 300 ÷ 16 = 18 r 12 (C); 18 ÷ 16 = 1 r 2; 1 ÷ 16 = 0 r 1. Reading up: **12C₁₆**. Check: 256 + 32 + 12 = 300 ✓.

**Binary ↔ hex:** group bits in fours from the right; each group is one hex digit. 1011 0111₂ = B7₁₆, and 3F₁₆ = 0011 1111₂. Octal works the same with groups of three: 101 110₂ = 56₈.

### 4.9 Binary and hex arithmetic

**Binary addition rules:** 0 + 0 = 0; 0 + 1 = 1; 1 + 1 = 10 (write 0, carry 1); 1 + 1 + 1 = 11 (write 1, carry 1).

```text
  1 0 1 1    (11)
+ 0 1 1 0    ( 6)
---------
1 0 0 0 1    (17)
```

**Binary subtraction** borrows 2 instead of 10: 1100₂ − 0101₂ = 0111₂ (12 − 5 = 7).

**Binary multiplication** is shift-and-add: 101₂ × 11₂ = 101 + 1010 = 1111₂ (5 × 3 = 15).

**Hex addition:** when a column passes 15, subtract 16 and carry 1. 3A₁₆ + 2F₁₆: A + F = 10 + 15 = 25 = 16 + 9, so write 9, carry 1; then 3 + 2 + 1 = 6. Answer **69₁₆** (58 + 47 = 105 ✓).

### 4.10 Signed numbers: two's complement

Computers store negative integers in **two's complement**. In 8 bits, the leftmost bit is the sign (1 = negative) and the range is −128 to +127.

To write −n: write n in binary, **invert every bit, then add 1**.

Worked example: −18 in 8 bits

- 18 = 00010010
- Invert: 11101101
- Add 1: **11101110**

To read a negative (sign bit 1), do the same in reverse order: 11111011 → invert 00000100 → add 1 → 00000101 = 5, so the value is **−5**.

Why it's used: subtraction becomes addition. 7 − 5 = 7 + (−5) = 00000111 + 11111011 = 1 00000010. Drop the carry out of the 8th bit to get 00000010 = 2 ✓.

### 4.11 Representing text

Each character is stored as a number.

- **ASCII** uses 7 bits (128 characters). 'A' = 65 = 0x41 = 01000001; 'a' = 97 = 0x61; '0' = 48 = 0x30; space = 32.
- Lowercase = uppercase + 32, so 'B' = 66 and 'b' = 98.
- Extended ASCII uses 8 bits (256 characters).
- **Unicode** gives every character in every script a code point; **UTF-8** stores it in 1 to 4 bytes, and its first 128 codes match ASCII. Emoji need Unicode.

Worked example: "Hi" = H (72 = 01001000), i (105 = 01101001), so 2 bytes: 01001000 01101001.

### 4.12 Representing colour and images

A digital image is a grid of **pixels**. In **RGB** each pixel has a red, green and blue value from 0 to 255 (8 bits each), so 24-bit colour gives 2²⁴ = **16 777 216** colours.

- **Hex colour codes** are #RRGGBB: #FF0000 = red (255, 0, 0); #FFFFFF = white; #000000 = black; #808080 = grey (128, 128, 128); #1E90FF = (30, 144, 255).
- **Colour depth** is the bits per pixel: 1 bit = 2 colours; 8 bits = 256 colours; 24 bits = 16.7 million.
- **Uncompressed size** = width × height × bytes per pixel. A 1920 × 1080 image at 24 bits = 1920 × 1080 × 3 = 6 220 800 bytes ≈ 6.2 MB.

### 4.13 IP addresses and subnets

An **IPv4 address** is 32 bits, written as four decimal **octets** (0–255). 192.168.1.10 = 11000000.10101000.00000001.00001010.

A **subnet mask** marks the network part with 1s and the host part with 0s. /24 means 24 ones: 255.255.255.0. The **network address** is the IP AND the mask, bit by bit (1 AND 1 = 1, anything else 0).

Worked example: which network is 192.168.1.130/26 in?

- /26 mask = 255.255.255.192 (the last octet is 11000000)
- Last octet: 130 = 10000010; AND 11000000 = 10000000 = 128
- Network address: **192.168.1.128**

**Subnetting a /24.** Borrowing b host bits makes 2ᵇ subnets; the h host bits left give 2ʰ − 2 usable hosts (minus the network and broadcast addresses).

Worked example: split 192.168.10.0/24 into 4 subnets.

- 2ᵇ ≥ 4 → borrow b = 2 → new prefix /26, mask 255.255.255.192
- Host bits left: 8 − 2 = 6 → 2⁶ − 2 = 62 hosts per subnet
- Block size: 256 − 192 = 64

| Subnet | Network | First host | Last host | Broadcast |
| --- | --- | --- | --- | --- |
| 1 | 192.168.10.0 | .1 | .62 | .63 |
| 2 | 192.168.10.64 | .65 | .126 | .127 |
| 3 | 192.168.10.128 | .129 | .190 | .191 |
| 4 | 192.168.10.192 | .193 | .254 | .255 |

The Networks tab has a full subnetting masterclass with more drills.

### LU4 part 2 exercises

1. Convert 11010101₂ to decimal.
2. Convert 237 to binary using repeated division.
3. Convert C4₁₆ to decimal and to binary.
4. Convert 101011110011₂ to hex.
5. Convert 500 to hex.
6. Add 10110₂ + 1101₂.
7. Subtract 10010₂ − 111₂.
8. Write −45 in 8-bit two's complement.
9. What value does the 8-bit two's complement pattern 10110100 represent?
10. Write "Cat" in ASCII decimal and binary.
11. Convert the colour #4CAF50 to RGB.
12. How many bytes does an uncompressed 800 × 600 image need at 24-bit colour?
13. For 172.16.45.200/27, find the mask, network address, broadcast address, host range and hosts per subnet.
14. Divide 10.0.5.0/24 into 8 equal subnets. Give the prefix, hosts per subnet and every network address.

**Answers**

1. 128 + 64 + 16 + 4 + 1 = 213
2. Remainders read upward give 11101101₂ (128 + 64 + 32 + 8 + 4 + 1 = 237)
3. 12 × 16 + 4 = 196; 1100 0100₂
4. 1010 1111 0011 = AF3₁₆
5. 500 ÷ 16 = 31 r 4; 31 ÷ 16 = 1 r 15 (F); 1 ÷ 16 = 0 r 1 → 1F4₁₆
6. 22 + 13 = 35 = 100011₂
7. 18 − 7 = 11 = 1011₂
8. 45 = 00101101 → 11010010 → 11010011
9. Sign bit 1: invert 01001011, add 1 → 01001100 = 76, so −76
10. C = 67 (01000011), a = 97 (01100001), t = 116 (01110100)
11. 4C = 76, AF = 175, 50 = 80 → (76, 175, 80)
12. 800 × 600 × 3 = 1 440 000 bytes ≈ 1.44 MB
13. Mask 255.255.255.224; block size 32; 200 falls in 192–223. Network 172.16.45.192, broadcast 172.16.45.223, hosts .193–.222, 30 hosts
14. Borrow 3 bits → /27 (255.255.255.224), 30 hosts each. Networks: .0, .32, .64, .96, .128, .160, .192, .224

## LU5 Symbolic logic and proofs (week 7)

LU5 covers truth tables, logic gates, deduction and four proof methods. Proofs are the least familiar topic in the module, so practise writing them out in full sentences: every step needs a reason.

### 5.1 Building truth tables

With n statement variables there are 2ⁿ rows. List them in a fixed pattern: the first column alternates in blocks of 2ⁿ⁻¹, the last column alternates every row. Add one column per sub-expression, working from the inside out.

Worked example: show that P → Q ≡ ¬P ∨ Q.

| P | Q | ¬P | ¬P ∨ Q | P → Q |
| --- | --- | --- | --- | --- |
| T | T | F | T | T |
| T | F | F | F | F |
| F | T | T | T | T |
| F | F | T | T | T |

The last two columns match in every row, so the statements are **logically equivalent** (≡).

- A **tautology** is true in every row: P ∨ ¬P.
- A **contradiction** is false in every row: P ∧ ¬P.
- A **contingency** is true in some rows and false in others: P → Q.

### 5.2 Logic gates

In circuits, 1 = true and 0 = false. Boolean algebra writes AND as A·B, OR as A + B and NOT as Ā.

| Gate | Expression | Output is 1 when… | A=0,B=0 | 0,1 | 1,0 | 1,1 |
| --- | --- | --- | --- | --- | --- | --- |
| AND | A·B | both inputs are 1 | 0 | 0 | 0 | 1 |
| OR | A + B | at least one input is 1 | 0 | 1 | 1 | 1 |
| NOT | Ā | the input is 0 (one input only) | — | — | — | — |
| NAND | ¬(A·B) | not both are 1 | 1 | 1 | 1 | 0 |
| NOR | ¬(A + B) | both are 0 | 1 | 0 | 0 | 0 |
| XOR | A ⊕ B | the inputs differ | 0 | 1 | 1 | 0 |
| XNOR | ¬(A ⊕ B) | the inputs are the same | 1 | 0 | 0 | 1 |

NAND and NOR are **universal gates**: any circuit can be built from NAND gates alone.

Worked example: the circuit X = (A AND B) OR (NOT C).

| A | B | C | A·B | C̄ | X |
| --- | --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 0 | 1 | 1 |
| 0 | 0 | 1 | 0 | 0 | 0 |
| 0 | 1 | 0 | 0 | 1 | 1 |
| 0 | 1 | 1 | 0 | 0 | 0 |
| 1 | 0 | 0 | 0 | 1 | 1 |
| 1 | 0 | 1 | 0 | 0 | 0 |
| 1 | 1 | 0 | 1 | 1 | 1 |
| 1 | 1 | 1 | 1 | 0 | 1 |

**Gates do arithmetic.** A **half adder** adds two bits: Sum = A ⊕ B and Carry = A·B. That is exactly the binary rule 1 + 1 = 10 from LU4.

**Boolean simplification laws:**

- Identity: A + 0 = A, A·1 = A
- Null: A + 1 = 1, A·0 = 0
- Idempotent: A + A = A, A·A = A
- Complement: A + Ā = 1, A·Ā = 0
- Absorption: A + A·B = A
- De Morgan: ¬(A·B) = Ā + B̄, ¬(A + B) = Ā·B̄

Worked example: A·B + A·B̄ = A·(B + B̄) = A·1 = **A**.

### 5.3 Deduction: valid arguments

An argument is **valid** if the conclusion must be true whenever all the premises are true.

| Rule | Premises | Conclusion | Example |
| --- | --- | --- | --- |
| Modus ponens | P → Q, P | Q | If it's a weekday, the campus is open. It's a weekday. So the campus is open. |
| Modus tollens | P → Q, ¬Q | ¬P | If the cable works, the light is on. The light is off. So the cable doesn't work. |
| Hypothetical syllogism | P → Q, Q → R | P → R | If I study, I pass; if I pass, I progress. So if I study, I progress. |
| Disjunctive syllogism | P ∨ Q, ¬P | Q | The fault is the router or the cable. It isn't the router. So it's the cable. |

Two common **fallacies** (invalid forms):

- **Affirming the consequent:** P → Q, Q, therefore P. "If the server is down, the site is unreachable. The site is unreachable. So the server is down." Invalid: DNS could be broken instead.
- **Denying the antecedent:** P → Q, ¬P, therefore ¬Q.

To test any argument, build a truth table with a column per premise. It is valid if every row where all premises are T also has the conclusion T.

### 5.4 Proofs: definitions you'll need

- n is **even** if n = 2k for some integer k.
- n is **odd** if n = 2k + 1 for some integer k.
- a **divides** b (a | b) if b = ak for some integer k.
- A number is **rational** if it equals p/q for integers p, q with q ≠ 0.

Every proof starts by writing the hypothesis with these definitions and ends by showing the conclusion's definition holds.

### 5.5 Direct proof

To prove P → Q: **assume P, then reason step by step to Q.**

**Theorem.** The sum of two odd integers is even.

**Proof.** Let a and b be odd. Then a = 2k + 1 and b = 2m + 1 for some integers k and m. So a + b = 2k + 2m + 2 = 2(k + m + 1). Since k + m + 1 is an integer, a + b is even. ∎

**Theorem.** If n is odd, then n² is odd.

**Proof.** Let n = 2k + 1. Then n² = 4k² + 4k + 1 = 2(2k² + 2k) + 1. Since 2k² + 2k is an integer, n² is odd. ∎

### 5.6 Proof by contrapositive

P → Q is equivalent to ¬Q → ¬P (LU3). When the contrapositive is easier, **assume ¬Q and prove ¬P.**

**Theorem.** For an integer n, if n² is even, then n is even.

**Proof.** We prove the contrapositive: if n is odd, then n² is odd. That was proved directly in 5.5. So the original statement holds. ∎

(A direct attempt stalls: from n² = 2k you can't easily get n.)

### 5.7 Proof by contradiction

To prove P: **assume ¬P, and derive something impossible.**

**Theorem.** √2 is irrational.

**Proof.** Suppose instead that √2 is rational, so √2 = p/q with integers p, q, q ≠ 0, and the fraction in lowest terms. Squaring, 2 = p²/q², so p² = 2q². Then p² is even, so p is even (5.6): p = 2r. Substituting, 4r² = 2q², so q² = 2r², and q is even too. Then p and q share the factor 2, contradicting lowest terms. So √2 is irrational. ∎

**Theorem.** There is no largest integer.

**Proof.** Suppose N is the largest integer. N + 1 is also an integer and N + 1 > N, which contradicts N being largest. ∎

### 5.8 Proof by cases

Split into cases that cover every possibility, and prove each one.

**Theorem.** For every integer n, n² + n is even.

**Proof.** Every integer is even or odd.

- Case 1, n even: n = 2k, so n² + n = 4k² + 2k = 2(2k² + k), which is even.
- Case 2, n odd: n = 2k + 1, so n² + n = (4k² + 4k + 1) + (2k + 1) = 4k² + 6k + 2 = 2(2k² + 3k + 1), which is even.

In both cases n² + n is even. ∎

### 5.9 Disproof by counterexample

One counterexample disproves a "for all" statement.

- "Every prime is odd": false, because 2 is prime and even.
- "n² + n + 41 is prime for every natural n": false, because n = 40 gives 1 600 + 40 + 41 = 1 681 = 41².

Checking examples never proves a "for all" statement: n² + n + 41 is prime for n = 0 to 39.

### LU5 exercises

1. Build the truth table for ¬(P ∧ Q) and ¬P ∨ ¬Q, and say what it shows.
2. Is (P ∧ Q) → P a tautology, a contradiction or a contingency? Show the table.
3. Build the truth table for Y = NOT(A OR B) AND C. For which input does Y = 1?
4. Compute 1011 XOR 0110 bit by bit.
5. Simplify A + Ā·B using Boolean laws. (Hint: A + ĀB = (A + Ā)(A + B).)
6. Valid or invalid? "If I study, I pass. I didn't pass. So I didn't study."
7. Valid or invalid? "If the password is wrong, login fails. Login failed. So the password was wrong."
8. Prove directly that the product of two even integers is divisible by 4.
9. Prove by contrapositive: if 3n + 2 is odd, then n is odd.
10. Prove by contradiction that there is no largest even integer.
11. Prove by cases that n² − n is even for every integer n.
12. Disprove: "For all real x, x² > x."

**Answers**

1. Both columns read F, T, T, T (rows TT, TF, FT, FF). They match, so they are equivalent: this is De Morgan's law.
2. Tautology. P ∧ Q is T only in row TT, where P is also T, so the implication is never T → F: the column is T, T, T, T.
3. Y = 1 only for A = 0, B = 0, C = 1. In every other row either NOT(A OR B) = 0 or C = 0.
4. 1101
5. (A + Ā)(A + B) = 1·(A + B) = A + B
6. Valid (modus tollens).
7. Invalid (affirming the consequent): a locked account could also make login fail.
8. Let a = 2k and b = 2m. Then ab = 4km. Since km is an integer, 4 | ab. ∎
9. Contrapositive: if n is even, then 3n + 2 is even. Let n = 2k. Then 3n + 2 = 6k + 2 = 2(3k + 1), which is even. ∎
10. Suppose E is the largest even integer. Then E + 2 is even and E + 2 > E, a contradiction. ∎
11. n even, n = 2k: n² − n = 4k² − 2k = 2(2k² − k). n odd, n = 2k + 1: n² − n = 4k² + 4k + 1 − 2k − 1 = 2(2k² + k). Even in both cases. ∎
12. x = ½: (½)² = ¼, which is not greater than ½. (x = 0 and x = 1 also work.)

## Mock exam: 120 marks, 2 hours (week 8)

This mock follows the layout of the 2021 MAPC5112 paper (multiple choice, matching, then longer questions) and adds questions on LU4–LU5. Sit it in one go: 10 minutes' reading, 2 hours writing, calculator allowed, no notes. Show all working.

### Question 1: multiple choice (20 marks, 2 each)

1.1 Which number is irrational? (a) 0.75 (b) √16 (c) √11 (d) 22/7

1.2 Solve 4x − 7 = 2x + 9. (a) 1 (b) 8 (c) 16 (d) −8

1.3 Simplify (x³)⁴ ÷ x⁵. (a) x² (b) x⁷ (c) x¹² (d) x¹⁷

1.4 The domain of 1/(x + 6) is: (a) x ≠ 6 (b) x ≠ −6 (c) x > −6 (d) all real numbers

1.5 0.0034 in scientific notation is: (a) 3.4 × 10³ (b) 34 × 10⁻⁴ (c) 3.4 × 10⁻³ (d) 0.34 × 10⁻²

1.6 If |A| = 12, |B| = 9 and |A ∩ B| = 4, then |A ∪ B| is: (a) 21 (b) 17 (c) 25 (d) 13

1.7 11010010₂ in hexadecimal is: (a) D2 (b) C2 (c) 2D (d) DA

1.8 The contrapositive of P → Q is: (a) Q → P (b) ¬P → ¬Q (c) ¬Q → ¬P (d) P ∧ ¬Q

1.9 How many 5-bit strings are there? (a) 10 (b) 25 (c) 32 (d) 64

1.10 A NAND gate with both inputs 1 outputs: (a) 0 (b) 1 (c) 2 (d) it depends on the previous output

### Question 2: match each term to its definition (10 marks, 1 each)

| Term |  | Definition |
| --- | --- | --- |
| 2.1 Trinomial | A | A sentence that is true in every row of its truth table |
| 2.2 Radical sign | B | The number of elements in a set |
| 2.3 Codomain | C | A 7-bit code that stores each character as a number |
| 2.4 Sequence | D | A function that is both one-to-one and onto |
| 2.5 Binary | E | The symbol √, showing a root |
| 2.6 Two's complement | F | A polynomial with three terms |
| 2.7 ASCII | G | An ordered list of numbers |
| 2.8 Tautology | H | The set a function's outputs are drawn from |
| 2.9 Cardinality | I | The base-2 number system, using only 0 and 1 |
| 2.10 Bijection | J | A way of storing negative integers by inverting bits and adding 1 |

### Question 3: exponents and scientific notation (15 marks)

3.1 Evaluate 5 × 10³ + 3 × 10² + 7 × 10⁰. (2)

3.2 Write 0.000 000 81 and 6 020 000 in scientific notation. (2)

3.3 Calculate (4.2 × 10⁵) × (3 × 10⁻²), answering in scientific notation. (3)

3.4 Simplify (3a²b⁻¹)³ ÷ (9a⁴b⁻⁵), with positive exponents. (4)

3.5 Evaluate 81^(3/4) and (1/8)^(−2/3). (4)

### Question 4: algebra (30 marks)

4.1 Find the domain of √(3x − 12)/(x − 6). (4)

4.2 Solve (x + 1)/2 + (x − 2)/3 = 4. (4)

4.3 Solve −7 < 3 − 2x ≤ 9. Give the answer in interval notation. (4)

4.4 Solve |4x − 1| = 11. (3)

4.5 Solve |x + 3| ≥ 2. (3)

4.6 Factor fully: (a) 2x³ − 50x (b) 6x² − x − 12 (c) x³ − 125. (6)

4.7 Simplify (x² − 16)/(x² + x − 12) and state the restrictions. (3)

4.8 Given z = 3 − 2i and w = 1 + 4i, find z + w and z × w. (3)

### Question 5: functions (15 marks)

A = {1, 2, 3, 4, 5}, B = {a, b, c, d}, and f: A → B with f(1) = b, f(2) = d, f(3) = b, f(4) = a, f(5) = d.

5.1 Find the inverse images f⁻¹(b), f⁻¹(d) and f⁻¹(c). (3)

5.2 State the range of f. (1)

5.3 Is f injective? Is it surjective? Justify each answer. (4)

5.4 Show that g: ℝ → ℝ, g(x) = 4x − 7, is a bijection, and find g⁻¹. (4)

5.5 If h(x) = x² + 1, find (h ∘ g)(2). (3)

### Question 6: data representation (15 marks)

6.1 Convert 201 to binary. (2)

6.2 Convert 3E9₁₆ to decimal. (2)

6.3 Calculate 101101₂ + 11011₂. (2)

6.4 Write −37 in 8-bit two's complement. (3)

6.5 How many colours can 16-bit colour show? How many bytes does an uncompressed 1024 × 768 image need at that depth? (3)

6.6 Give the network and broadcast addresses for 192.168.5.77/28. (3)

### Question 7: logic and proofs (15 marks)

7.1 Build the truth table for (P ∨ Q) → ¬P and classify it as a tautology, contradiction or contingency. (5)

7.2 Negate in words: "Every student submitted the assignment and passed." (2)

7.3 Prove directly: if n is even, then n² is even. (3)

7.4 Prove by cases that 3n² + n is even for every integer n. (5)

### Memo

**Question 1:** 1.1 c · 1.2 b (2x = 16) · 1.3 b (x¹² ÷ x⁵) · 1.4 b · 1.5 c · 1.6 b (12 + 9 − 4) · 1.7 a (1101 = D, 0010 = 2) · 1.8 c · 1.9 c (2⁵) · 1.10 a

**Question 2:** 2.1 F · 2.2 E · 2.3 H · 2.4 G · 2.5 I · 2.6 J · 2.7 C · 2.8 A · 2.9 B · 2.10 D

**Question 3**

- 3.1 5 000 + 300 + 7 = 5 307 (2)
- 3.2 8.1 × 10⁻⁷ (1); 6.02 × 10⁶ (1)
- 3.3 12.6 × 10³ (2) = 1.26 × 10⁴ (1)
- 3.4 Numerator 27a⁶b⁻³ (2); divide: 3a²b² (2)
- 3.5 (⁴√81)³ = 3³ = 27 (2); (1/8)^(−2/3) = 8^(2/3) = (∛8)² = 4 (2)

**Question 4**

- 4.1 3x − 12 ≥ 0 → x ≥ 4 (2); x − 6 ≠ 0 → x ≠ 6 (1); domain: x ≥ 4, x ≠ 6 (1)
- 4.2 Multiply by 6: 3(x + 1) + 2(x − 2) = 24 (2); 5x − 1 = 24 (1); x = 5 (1)
- 4.3 −10 < −2x ≤ 6 (1); divide by −2 and flip: 5 > x ≥ −3 (2); \[−3, 5) (1)
- 4.4 4x − 1 = 11 → x = 3 (1.5); 4x − 1 = −11 → x = −5/2 (1.5)
- 4.5 x + 3 ≥ 2 → x ≥ −1 (1.5); x + 3 ≤ −2 → x ≤ −5 (1.5)
- 4.6 (a) 2x(x − 5)(x + 5) (2) (b) ac = −72, numbers −9 and 8: (3x + 4)(2x − 3) (2) (c) (x − 5)(x² + 5x + 25) (2)
- 4.7 (x − 4)(x + 4)/\[(x + 4)(x − 3)\] (1) = (x − 4)/(x − 3) (1); x ≠ −4, x ≠ 3 (1)
- 4.8 z + w = 4 + 2i (1); zw = 3 + 12i − 2i − 8i² = 11 + 10i (2)

**Question 5**

- 5.1 f⁻¹(b) = {1, 3}; f⁻¹(d) = {2, 5}; f⁻¹(c) = ∅ (1 each)
- 5.2 {a, b, d} (1)
- 5.3 Not injective (1): f(1) = f(3) = b (1). Not surjective (1): c is never an output (1).
- 5.4 Injective: 4x₁ − 7 = 4x₂ − 7 ⇒ x₁ = x₂ (1). Surjective: for any y, x = (y + 7)/4 gives g(x) = y (1). g⁻¹(x) = (x + 7)/4 (2)
- 5.5 g(2) = 1 (1); h(1) = 1 + 1 = 2 (2)

**Question 6**

- 6.1 128 + 64 + 8 + 1 = 11001001₂ (2)
- 6.2 3 × 256 + 14 × 16 + 9 = 768 + 224 + 9 = 1 001 (2)
- 6.3 45 + 27 = 72 = 1001000₂ (2)
- 6.4 37 = 00100101 (1); invert 11011010 (1); add 1: 11011011 (1)
- 6.5 2¹⁶ = 65 536 colours (1); 1024 × 768 × 2 = 1 572 864 bytes (2)
- 6.6 /28 mask = 255.255.255.240, block size 16 (1); 77 lies in 64–79: network 192.168.5.64 (1), broadcast 192.168.5.79 (1)

**Question 7**

- 7.1 Rows TT, TF, FT, FF. P ∨ Q: T, T, T, F. ¬P: F, F, T, T. (P ∨ Q) → ¬P: F, F, T, T (4). Contingency (1)
- 7.2 Some student did not submit the assignment or did not pass. (2: one mark for "some", one for "or" with both negated)
- 7.3 Let n = 2k (1). Then n² = 4k² = 2(2k²) (1). 2k² is an integer, so n² is even (1). ∎
- 7.4 n even, n = 2k: 3(4k²) + 2k = 12k² + 2k = 2(6k² + k) (2). n odd, n = 2k + 1: 3(4k² + 4k + 1) + 2k + 1 = 12k² + 14k + 4 = 2(6k² + 7k + 2) (2). Even in both cases (1). ∎

Score 60 or more (50%) and you'd pass; aim for 84 or more (70%) before the semester starts. Redo the lesson behind every question you lost marks on.
