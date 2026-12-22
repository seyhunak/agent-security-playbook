# Contributing

Thanks for helping improve the playbook.

## What helps most

- **Corrections:** a wrong figure, a broken link or an unclear passage.
- **Better evidence:** newer or more independent sources, especially ones that contradict the playbook.
- **Field experience:** what happened when a team tried a tier, a sandbox or a runbook. Remove anything confidential first.

For a small fix, open a pull request. For a new section or a change to the five rules, open an issue first.

Do not post an unpatched vulnerability in someone else's product here. Report it to its owner first.

## Making a change

1. Edit the source in `src/`, not the PDF or PPTX directly.
2. Run `npm test` if you changed the example.
3. Run `npm run build`. The PDF step prints how full each page is and lists any overflow.
4. Look at the pages and slides you changed.
5. If a fact appears in the PDF, the deck and the README, update all of them. `preview.png` is made by hand, so say in the pull request if your change makes it out of date.
6. Commit the rebuilt PDF and PPTX with your source change.

## Standards for content

- Link every figure to its source, and say who was measured and what was compared.
- Say when a source sells something related to its finding.
- Label estimates and invented examples as such.
- Keep recommendations separate from research findings.
- Use plain language, and define a term the first time it appears.
