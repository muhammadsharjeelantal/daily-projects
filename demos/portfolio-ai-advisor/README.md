# Helios — browser research demonstration

This is a browser-only adaptation of the original Streamlit project, with no build step, network API, paid dependency, or server. Open `index.html` in a browser or serve this directory using GitHub Pages. The original Python application remains in `investment-advisor/`.

## Provenance and calculations

- The 15 historical stock rows are from `investment-advisor/data/knowledge_base.csv` (blob b0112e2eeac8c5ad564ff24f0a7862b07080cafb), from the November 2017–November 2022 PSX daily-price dataset originally supplied to this repository.
- The 15×15 covariance matrix was derived using the original `build_return_matrix`: calculate per-stock close-to-close daily fractional returns, align by trading date, drop rows missing any stock (846 common observations), sample covariance times 252 trading days. The browser uses submatrices of this fixed common-sample estimate when excluding sectors. The original Streamlit app recomputes covariance for each subset instead.
- `engine.js` ports the original `src/scoring.py`, `src/portfolio.py`, and `src/optimization.py` from commit 7489953cf2a977ea98f9e41aed446da71aec8949. Min/max heuristic normalization, risk tilts, estimated-dividend tilt, soft-constraint penalties, mean-variance objective, eight-restart Hill Climbing, and 12,000-step Simulated Annealing run locally at every submission. JS deterministic pseudorandom sequences differ from NumPy, so exact optimization results need not match.
- The reference return target adds a constant term to the original utility and does not by itself change the optimum. Hypothetical PKR amount scales allocation amounts only.
- This static adaptation omits the natural-language query parser, data rebuild, and forward projection; adjustable controls, actual optimization, comparison, allocation and ranking remain functional. It is an educational historical simulation, not financial advice or a forecast. Estimated dividends and 10% risk-free proxy are assumptions. No real transactions, personal-information fields, tracking scripts, or network requests.

## Verification

`node docs/test.js` checks ranking against fixed reference scores, weighted return and variance, weight normalization, deterministic search, convergence, exclusions, changed profiles, all-excluded error and single-stock constraint penalties. The browser has no framework or transitive dependency.

