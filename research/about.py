"""Recompute the frozen snapshot offline. Refresh only on explicit request."""
import argparse
import datetime
import json
from pathlib import Path
import statistics
import subprocess

QUERY = "search/repositories?q=stars:%3E50000&sort=stars&order=desc&per_page=100"
ROOT = Path(__file__).parent
parser = argparse.ArgumentParser()
parser.add_argument("--collect", type=Path, help="new JSON output file (requires gh)")
parser.add_argument("--input", type=Path, default=ROOT / "about100.json")
args = parser.parse_args()
if args.collect:
    result = json.loads(subprocess.check_output(["gh", "api", QUERY]))
    if result["incomplete_results"] or len(result["items"]) != 100:
        raise ValueError("incomplete GitHub search")
    rows = [{"repo": r["full_name"], "stars": r["stargazers_count"],
             "length": len((r["description"] or "").strip())} for r in result["items"]]
    data = {"date_utc": datetime.datetime.now(datetime.timezone.utc).date().isoformat(),
            "query": QUERY, "rows": rows}
else:
    data = json.loads(args.input.read_text(encoding="utf8"))
rows = data["rows"]
if len(rows) != 100 or len({r["repo"].lower() for r in rows}) != 100:
    raise ValueError("expected 100 distinct repositories")
if args.collect:
    with args.collect.open("x", encoding="utf8") as out:
        json.dump(data, out, indent=2)
        out.write("\n")
sizes = [r["length"] for r in rows if r["length"]]
q1, median, q3 = statistics.quantiles(sizes, method="inclusive")
report = f'{data["date_utc"]} | n={len(sizes)} | median={median:g} | IQR={q1:g}-{q3:g} | over 80={sum(x > 80 for x in sizes)}'
print(report)
if not args.collect and args.input == ROOT / "about100.json":
    if report not in (ROOT / "README.md").read_text(encoding="utf8"):
        raise SystemExit("snapshot differs from research/README.md")
