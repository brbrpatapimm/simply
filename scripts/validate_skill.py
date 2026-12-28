"""Development-only checks. The CLI itself requires only Node."""
import json
from pathlib import Path
import re
import yaml

root = Path(__file__).resolve().parents[1]
text = (root / "SKILL.md").read_text(encoding="utf8")
if not text.startswith("---\n") or "\n---\n" not in text[4:]:
    raise ValueError("missing frontmatter")
header, body = text[4:].split("\n---\n", 1)
meta = yaml.safe_load(header)
if not isinstance(meta, dict) or meta.get("name") != "simply":
    raise ValueError("expected name simply")
description = meta.get("description")
if not isinstance(description, str) or not 1 <= len(description.strip()) <= 1024:
    raise ValueError("invalid description")
for link in re.findall(r"\]\(([^)]+)\)", body):
    if not (root / link).is_file():
        raise ValueError(f"missing skill resource {link}")
routes = body.split("## Routing\n")[1].split("## Reference")[0]
types = set(re.findall(r"`([a-z-]+)`", routes)) - {"--type"}
limits = json.loads((root / "rules/banned-terms.json").read_text(encoding="utf8"))["typeLimits"]
if types != set(limits):
    raise ValueError(f"routing mismatch {types ^ set(limits)}")
print(f"Skill metadata, links and {len(types)} lint types verified")
