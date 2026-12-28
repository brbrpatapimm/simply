"""Create blinded reviews or score completed reviews for a single model."""
import csv
import json
from pathlib import Path
import secrets
import sys

cases = json.loads(Path(__file__).with_name("about.json").read_text(encoding="utf8"))
repos = {c["repo"] for c in cases}
mode, folder, *reviews = sys.argv[1:]
root = Path(folder)
key = root / "key.json"
metrics = ["clear", "voice", "useful", "grounded"]
fields = ["repo", "source", "A", "B"] + [f"{side}_{m}" for side in "AB" for m in metrics]
if mode == "prepare":
    runs = [json.loads((root / (name + ".json")).read_text(encoding="utf8"))
            for name in ("baseline", "simply")]
    for run in runs:
        if set(run) != repos or any(not isinstance(v, str) or not v.strip() for v in run.values()):
            raise ValueError("provide one nonempty output for every repository")
    order = ["A", "B"] * (len(cases) // 2)
    secrets.SystemRandom().shuffle(order)
    mapping = dict(zip(sorted(repos), order))
    with key.open("x", encoding="utf8") as f:
        json.dump(mapping, f)
    with (root / "review.csv").open("x", newline="", encoding="utf8") as f:
        writer = csv.writer(f)
        writer.writerow(fields)
        for case in cases:
            repo = case["repo"]
            pair = [run[repo] for run in runs]
            if mapping[repo] == "A":
                pair.reverse()
            writer.writerow([repo, case["about"], *pair] + [""] * 8)
elif mode == "score":
    mapping = json.loads(key.read_text())
    if len(set(reviews)) < 2:
        raise ValueError("supply at least two independent review files")
    with (root / "review.csv").open(encoding="utf8", newline="") as f:
        originals = {r["repo"]: r for r in csv.DictReader(f)}
    totals = {name: [0] * 4 for name in ("baseline", "simply")}
    paired_scores = {repo: [] for repo in repos}
    grounding_failures = {"baseline": 0, "simply": 0}
    disagreements = 0
    for review in reviews:
        with Path(review).open(encoding="utf-8-sig", newline="") as f:
            rows = list(csv.DictReader(f))
        if len(rows) != len(repos) or {r["repo"] for r in rows} != repos:
            raise ValueError("incomplete review")
        for row in rows:
            repo = row["repo"]
            if any(row[k] != originals[repo][k] for k in fields[:4]):
                raise ValueError("review input changed")
            row_arms = {}
            for side in "AB":
                values = [int(row[side + "_" + m]) for m in metrics]
                if any(v not in range(1, 6) for v in values[:3]) or values[3] not in (0, 1):
                    raise ValueError("invalid score")
                name = "simply" if mapping[repo] == side else "baseline"
                totals[name] = [a + b for a, b in zip(totals[name], values)]
                row_arms[name] = values
                if values[3] == 0:
                    grounding_failures[name] += 1
            paired_scores[repo].append(row_arms)
    denom = len(reviews) * len(repos)
    means = {name: dict(zip(metrics, [round(v / denom, 3) for v in scores])) for name, scores in totals.items()}
    for name in ("baseline", "simply"):
        print(name, means[name])
    diff = {m: round(means["simply"][m] - means["baseline"][m], 3) for m in metrics}
    wins = ties = losses = 0
    for repo_entries in paired_scores.values():
        deltas = [e["simply"][0] - e["baseline"][0] for e in repo_entries]
        for d in deltas:
            if d > 0:
                wins += 1
            elif d < 0:
                losses += 1
            else:
                ties += 1
        if len(set((d > 0) - (d < 0) for d in deltas)) > 1:
            disagreements += 1
    print("diff", diff)
    print("clarity_counts", {"simply_wins": wins, "ties": ties, "baseline_wins": losses, "reader_disagreements": disagreements})
    print("grounding_failures", grounding_failures)
else:
    raise ValueError("use prepare or score")
