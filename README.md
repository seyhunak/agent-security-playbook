# The agent security playbook

[![License: MIT](https://img.shields.io/github/license/seyhunak/agent-security-playbook?color=6B2150)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/seyhunak/agent-security-playbook?logo=github&color=6B2150)](https://github.com/seyhunak/agent-security-playbook/stargazers)
[![Last commit](https://img.shields.io/github/last-commit/seyhunak/agent-security-playbook?logo=github&color=6B2150)](https://github.com/seyhunak/agent-security-playbook/commits/main)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-6B2150)](CONTRIBUTING.md)
[![Built with Claude Code](https://img.shields.io/badge/Built_with-Claude_Code-D97757?logo=claude&logoColor=white)](https://claude.com/claude-code)

A practical guide to prompt injection, permissions, sandboxing and incident response for teams that run AI agents. It comes as a 22-page PDF, a 22-slide deck you can edit and present, and a small tested code example.

**[Read the playbook (PDF)](Agent-security-playbook.pdf)** · **[Download the slide deck (PPTX)](https://github.com/seyhunak/agent-security-playbook/raw/main/Agent-security-playbook.pptx)**

![Six slides from the deck: the cover, the five rules, where harm starts, the three powers, the two walls of a sandbox, and six things to have ready before an incident](preview.png)

## The idea

Assume your agent will be tricked one day, and limit what that costs. In a 2026 public contest, attackers broke all 13 models tested, with success rates from 0.5% to 8.5% per attempt ([source](https://arxiv.org/abs/2603.15714)).

1. **Put the limits outside the model.** Prompts ask. Permissions and sandboxes decide.
2. **Never combine all three powers** without a person: text from strangers, private data, and the power to act.
3. **Give each agent its own small, short-lived access.** It should not inherit everything its user can do.
4. **Save approvals for what cannot be undone.** People who are asked about everything stop reading.
5. **Practice stopping it.** Switch it off, cancel its access and replay what happened, before you need to.

## Sort every tool by the worst thing it can do

| Tier | Examples | Approval |
|---|---|---|
| **0, open read** | Search public docs | None |
| **1, private read** | Look up an order | None, or once per connection |
| **2, reversible change** | Add a note, open a draft | Once per task, or automatic with undo |
| **3, irreversible** | Pay, delete, send, publish | A person, every time, seeing the exact action |

## If something is wrong right now

| When | Do this |
|---|---|
| **0–5 min** | **Stop.** Switch the agent off, along with its queues and retries. Pause it, do not delete it. |
| **5–15 min** | **Cut access.** Cancel every credential it could reach, then try the old ones to prove they fail. Block outbound traffic. |
| **15–30 min** | **Save.** Copy the transcript, memory, logs and disk. Treat the attack text as live. |
| **30–45 min** | **Trace.** What did it read just before? Who else read it? What left or changed? |
| **45–60 min** | **Decide.** Set the level, ask legal about deadlines, tell those who must act. |

Seven runbooks for specific cases are on page 17 of the PDF. Page 21 has a one-page checklist and an emergency card to print.

## What's inside

| Topic | PDF page | Slide |
|---|---|---|
| How agents get attacked | 3 | 3 |
| What the evidence says | 4 | 4 |
| Real incidents | 5 | 5 |
| Prompt injection | 6 | 6 |
| Breaking the attack chain | 7 | 7–8 |
| Permissions and tool tiers | 8 | 9 |
| Approvals that work | 9 | 10 |
| Enforcing limits in code | 10 | 11 |
| Sandboxing | 11 | 12 |
| Network and secrets | 12 | 13 |
| Tools, settings and memory | 13 | 14 |
| Detection and testing | 14 | 15 |
| Preparing for an incident | 15 | 16 |
| The first hour | 16 | 17 |
| Runbooks | 17 | 18 |
| Recovery and practice | 18 | 19 |
| First eight weeks | 19 | 20 |
| Self-assessment and OWASP map | 20 | – |
| Checklist and emergency card | 21 | 21 |
| Sources | 22 | 22 |

The deck has speaker notes. Its charts, tables and diagrams are native objects, and its colors come from the theme, so you can rebrand it in PowerPoint.

## Try the example

[`src/example`](src/example) has the code quoted in the playbook. [`gate.mjs`](src/example/gate.mjs) sits between a model and its tools, and allows, asks or denies. It has no dependencies. You need Node.js 22 or later.

```bash
npm test
```

[`sandbox.sh`](src/example/sandbox.sh) runs a command in a locked-down Docker container, and [`sandbox-check.sh`](src/example/sandbox-check.sh) tries to break out of it:

```bash
IMAGE=node:22-alpine sh src/example/sandbox-check.sh
```

These are teaching examples, not a security product. The gate only sees calls that pass through it, and a container shares its host's kernel. Use stronger isolation for hostile code.

## Sources

| Source | What it is |
|---|---|
| [Dziemian and others, March 2026](https://arxiv.org/abs/2603.15714) | Preprint on a public attack contest, sponsored by UK AISI and AI labs |
| [NIST CAISI, January 2025](https://www.nist.gov/news-events/news/2025/01/technical-blog-strengthening-ai-agent-hijacking-evaluations) | Government tests on Claude 3.5 Sonnet |
| [Nasr and others, October 2025](https://arxiv.org/abs/2510.09023) | Paper that broke 12 published defenses |
| [Beurer-Kellner and others, June 2025](https://arxiv.org/abs/2506.08837) | Paper on safer agent designs |
| [Meta, Agents Rule of Two](https://ai.meta.com/blog/practical-ai-agent-security/) | Basis for the "three powers" rule |
| [UK NCSC, December 2025](https://www.ncsc.gov.uk/blog-post/prompt-injection-is-not-sql-injection) | Government guidance on prompt injection |
| [Anthropic, May 2026](https://www.anthropic.com/engineering/how-we-contain-claude) and [October 2025](https://www.anthropic.com/engineering/claude-code-sandboxing) | Vendor on containing its own products |
| [Cline](https://cline.bot/blog/post-mortem-unauthorized-cline-cli-npm), [OpenAI](https://openai.com/index/hugging-face-incident-and-the-road-ahead/), [Hugging Face](https://huggingface.co/blog/security-incident-july-2026), [Anthropic](https://www.anthropic.com/research/investigating-incidents-cybersecurity-evals) | Incident reports, each by an organization involved |
| [OWASP Top 10 for Agentic Applications](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/) | Risk list the playbook maps to |

Page 22 of the PDF has the full list. Web sources were read in December 2026, and the PDF says where only a summary was read. The tiers, severity levels, time targets, runbooks and rollout plan are this playbook's recommendations, not findings from these sources. Adjust them to your own context. This is general information, not legal advice.

### Not affiliated

This is an independent project. It is not affiliated with, sponsored by or endorsed by any organization or project named here. Names and trademarks belong to their owners.

## Build it yourself

You need Node.js 22 or later and Python 3.9 or later. The PDF build downloads fonts from Google Fonts, so it needs a network connection.

```bash
npm install
npx playwright install chromium
npm run build
```

To make one file, use `npm run pdf` or `npm run deck`. Edit the sources, not the finished files:

```text
src/playbook/build.py    PDF content, diagrams and styles
src/deck/build.js        Slides, charts and speaker notes
src/example/             Tool gate and sandbox, quoted in both
```

## Contributing

Corrections, better evidence and lessons from real incidents are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

Companion playbooks: [AI-native SDLC](https://github.com/seyhunak/ai-native-sdlc-playbook) and [MCP implementation](https://github.com/seyhunak/mcp-implementation-playbook).

## License

[MIT](LICENSE). You can use, adapt and share the playbook and its source, including commercially, if you keep the copyright notice. Cited figures belong to their publishers.
