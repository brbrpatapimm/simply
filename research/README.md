# About lengths

2026-12-28 | n=100 | median=78.5 | IQR=49.25-131 | over 80=49

Run `python research/about.py` offline to check the figures. The snapshot retains name, star count and trimmed description length in Unicode code points. It omits the original text. Counts include all languages and project categories, excluding empty descriptions from the statistics. Quartiles use linear interpolation at (n − 1) × p.

To collect a separate sample with GitHub CLI, run `python research/about.py --collect next.json` then `python research/about.py --input next.json`. The query inside the JSON requests page one sorted by stars. Rankings and descriptions change. The sample cannot establish reader preference or an ideal length.

This replaces a historical summary for 63 software projects whose raw data was unavailable. It uses different inclusion criteria. The older top-50 commit study remains separate in `top50_analysis.json`.
