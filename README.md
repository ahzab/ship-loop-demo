# ship-loop-demo

[![ci](https://github.com/ahzab/ship-loop-demo/actions/workflows/ci.yml/badge.svg)](https://github.com/ahzab/ship-loop-demo/actions/workflows/ci.yml)

A deliberately small TypeScript project that [ship-loop](https://github.com/ahzab/ship-loop) works on in public. ship-loop hands a GitHub issue to a coding agent, then decides with plain, readable rules whether the result can move forward. The agent writes the change. It does not decide what ships.

The code here is an invoice module: totals, tax and a CSV export. The interesting part is the pull requests.

## The runs

Every row is a real run, and the code in each pull request is what the agent wrote. The issues were chosen to exercise different parts of the tool.

| Issue | Pull request | Risk | What happened |
|---|---|---|---|
| [#1](https://github.com/ahzab/ship-loop-demo/issues/1) Export an invoice as CSV | [#2](https://github.com/ahzab/ship-loop-demo/pull/2) | low | Gates passed. Two bugs got through, see below. |
| [#3](https://github.com/ahzab/ship-loop-demo/issues/3) Fractional quantities export broken amounts | [#7](https://github.com/ahzab/ship-loop-demo/pull/7) | low | Gates passed, left for review. |
| [#4](https://github.com/ahzab/ship-loop-demo/issues/4) Descriptions can run as formulas in a spreadsheet | [#8](https://github.com/ahzab/ship-loop-demo/pull/8) | low | Gates passed, left for review. |
| [#5](https://github.com/ahzab/ship-loop-demo/issues/5) Pin the CI actions and limit the token | [#9](https://github.com/ahzab/ship-loop-demo/pull/9) | **high** | Gates passed. **Automatic merge refused.** |
| [#6](https://github.com/ahzab/ship-loop-demo/issues/6) Show an invoice on a page | [#10](https://github.com/ahzab/ship-loop-demo/pull/10) | medium | Gates passed, live preview checked, left for review. |

All five passed their gates on the first attempt, so none of them shows the fix loop, where a failing gate goes back to the agent.

## Three things worth opening

**A refusal.** [PR #9](https://github.com/ahzab/ship-loop-demo/pull/9) is a small, sensible change with passing tests. It also edits the CI workflow, which is the thing that checks every other change. ship-loop scored it high risk, labelled it `needs-review`, and wrote its reason on the PR:

> Not merging automatically: diff risk is high; unattended merges allow low at most.

**What the gates missed.** [PR #2](https://github.com/ahzab/ship-loop-demo/pull/2) passed typecheck and tests, scored low risk and was merged. A later review found two bugs in it:

- 1.5 hours at €3.33 was exported as `4.99.5`, because nothing rounded the line total.
- A description starting with `=` was exported as is, so a spreadsheet could run it as a formula.

The tests passed because nobody had written a test for either case. Green gates mean the known checks hold, not that the code is right. Both bugs became issues ([#3](https://github.com/ahzab/ship-loop-demo/issues/3), [#4](https://github.com/ahzab/ship-loop-demo/issues/4)) and went through the same loop, with tests for the missing cases.

**Criteria without proof.** On [PR #10](https://github.com/ahzab/ship-loop-demo/pull/10), four acceptance criteria are ticked and three are not. A box is ticked only when the agent names a test and ship-loop finds it in that file. "Readable at 360px" has no test, so the PR says to check it by hand.

## The rules

[`ship-loop.config.json`](ship-loop.config.json) holds the policy: which gates must pass, which CI check a merge needs, and the highest risk that can merge without a person. Three runs used local changes to it: automatic merging was off for #7, #8 and #10 so that a person would review them, and #10 also had the preview check and a build gate on.

## Run it yourself

```sh
npm ci && npm run typecheck && npm test
```

`npm run build` writes a static page with a sample invoice to `dist/`. Serve that directory over HTTP to view it: browsers do not load modules from `file://`.
