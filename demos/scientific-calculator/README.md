# Scientific Calculator — browser demo

This isolated static deployment is a browser adaptation of the original Python desktop calculator and Flask web calculator. The original backend, source, and tests are unchanged. The original HTML/CSS and keypad are retained, replacing the Flask JSON API with local JavaScript. The expression engine parses allowlisted functions and arithmetic operators without executing input as JavaScript; history is stored only in the visitor's browser.

## Run locally

Open `index.html` in a modern browser. All dependencies are bundled in this directory. No backend, external CDN, or account is needed.

## Features

Scientific keypad, DEG/RAD, function reference, memory and previous answer, local calculation history, light/dark theme, exact BigInt integer arithmetic up to 4096 digits, factorial up to 1000, and bounded exponent and combinatorial calculations. Large cases are intentionally limited for browser safety; some floating-point rounding can differ from Python.

## Verification

Run `node tests.cjs` in this directory. The test suite checks arithmetic, precedence, implicit multiplication, scientific notation, trig, roots, logs, combinatorics, factorials, answer/memory references, and rejection of invalid or excessive inputs. 

