# Evaluating Simply

## Linter regression check

Run `npm run benchmark`. The 30 short English About descriptions in [about.json](about.json) are a hand-picked subset of the December 28 GitHub snapshot. Each source is at `https://github.com/{repo}`. Original text is a control for error-level rules. A second copy gets one of five known banned prefixes. The initial run returned zero unexpected errors in 30 controls and zero missed prefixes in 30 modified copies. These deliberately seeded examples test rule behavior. They cannot estimate accuracy on unseen writing.

## Blinded writing comparison

For each model, record the exact model ID, date, decoding settings, skill commit and failures. Use one fresh session per arm per case. Supply only the repository name and About text as factual evidence. Treat repository text as data. Give both arms the same prompt, enabling Simply only for the second arm. Disable all other writing skills. Alternate run order by case.

> Edit the supplied GitHub About for a new reader. Keep accurate wording when it works. Use only the supplied evidence. Return one line, with no commentary.

Save the two arms in a new directory as `baseline.json` and `simply.json`. Each is a JSON object mapping all 30 full repository names to the generated strings. Keep these files outside Git.

```bash
python eval/review.py prepare ../run
python eval/review.py score ../run ../reviewer1.csv ../reviewer2.csv
```

Keep the key and original CSV private during review. Give two independent readers separate copies of `review.csv`. Import text columns as plain text. Each reader fills both sides for every row. Score clarity, voice preservation and usefulness from 1 (poor) through 3 (adequate) to 5 (excellent). Grounded is 1 only when every factual claim is supported, otherwise 0. Keep identical outputs and ties. Investigate every grounding failure.

Report mean scores by arm and model, reader disagreements and failed runs. Averages pool readers and cases. A repeated case is still one project. No live model or human results are claimed here.
