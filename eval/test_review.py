"""Exercise the blinded scoring workflow with synthetic, deliberately unequal scores."""
import csv
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

here = Path(__file__).parent
cases = json.loads((here / "about.json").read_text(encoding="utf8"))
with TemporaryDirectory() as temp:
    root = Path(temp)
    command = [sys.executable, str(here / "review.py")]
    for name in ["baseline", "simply"]:
        (root / (name + ".json")).write_text(json.dumps({c["repo"]: name for c in cases}))
    subprocess.run(command + ["prepare", temp], check=True)
    with (root / "review.csv").open(encoding="utf8", newline="") as f:
        rows = list(csv.reader(f))
    paths = [root / "one.csv", root / "two.csv"]
    for path in paths:
        with path.open("w", encoding="utf8", newline="") as f:
            writer = csv.writer(f)
            writer.writerow(rows[0])
            for row in rows[1:]:
                writer.writerow(row[:4] + [v for name in row[2:4] for v in
                                ([5, 5, 5, 1] if name == "simply" else [1, 1, 1, 0])])
    result = subprocess.check_output(command + ["score", temp, *paths], text=True)
    assert "simply {'clear': 5.0" in result and "baseline {'clear': 1.0" in result
    assert "diff {'clear': 4.0" in result
    assert "simply_wins': 60, 'ties': 0, 'baseline_wins': 0" in result
    assert "grounding_failures {'baseline': 60, 'simply': 0}" in result
    paths[0].write_text("repo\n")
    assert subprocess.run(command + ["score", temp, *paths], capture_output=True).returncode != 0
    print("Blinding, scoring and incomplete review checks passed")
