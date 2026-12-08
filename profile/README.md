<p align="center">
  <img src="https://raw.githubusercontent.com/portside-tools/.github/main/assets/portside-beacon-pixel.svg" alt="portside-tools" width="96" height="96" />
</p>

<h1 align="center">portside-tools</h1>

<p align="center">
  <strong>Tiny, opinionated, agent-first micro-tools (MCP + CLI + Skill) for shipping software cleanly.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-7.0-3178C6?style=flat&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Node.js-%3E%3D20-339933?style=flat&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/MCP-Agent--First-111111?style=flat&logo=modelcontextprotocol&logoColor=white" alt="MCP" />
  <img src="https://img.shields.io/badge/Agents-Antigravity_%7C_Claude_%7C_Cursor-6C47FF?style=flat" alt="Agent-Agnostic" />
  <img src="https://img.shields.io/badge/License-MIT-0EA5E9?style=flat" alt="MIT License" />
</p>

---

## The Toolkit

Every tool in **portside-tools** owns **one job**, runs passively inside your AI coding loop via **MCP**, ships with a matching **CLI** and **`SKILL.md`**, and requires zero Docker or monolith orchestration.

| Tool | Phase | What It Solves | MCP Tools |
| --- | --- | --- | --- |
| [**`anchor`**](https://github.com/portside-tools/anchor) | Context & Conventions | Prevents AI agent terminology, ADR, and invariant drift using plain Markdown (`GLOSSARY.md`, `docs/adr/`, `.anchor/invariants.md`). | `get_context`, `check_drift` |
| [**`pgcheck`**](https://github.com/portside-tools/pgcheck) | Database & RLS | Zero-Docker in-memory PGlite harness for replaying Postgres/Supabase migrations, inspecting live schema, and proving RLS isolation. | `verify_migrations`, `inspect_schema`, `test_rls_query` |
| [**`proof`**](https://github.com/portside-tools/proof) | Verification & Review | Runs auto-detected gates (`typecheck`, `lint`, `test`, `build`, `anchor`, `pgcheck`) concurrently and emits a 60-second **Review Packet** + **Risk Radar**. | `collect_proof`, `inspect_diff_risk` |
| [**`shipgate`**](https://github.com/portside-tools/shipgate) | Release Gate | Detects version drift across `package.json`, Expo `app.json` (`version` + `versionCode`), `CHANGELOG.md`, and git tags (`vX.Y.Z` / `NS.XX.YY.ZZ`), enforces `proof`, commits, and tags without pushing. | `check_release`, `prepare_release` |
| [**`envguard`**](https://github.com/portside-tools/envguard) | Env & Secrets | Zero-leak static audit of code env references vs `.env.example` & `.env.local`, flags placeholders & client-exposed secrets, syncs `.env.example`, and switches `.env.<profile>` safely. | `check_env`, `sync_env_example`, `switch_profile` |
| [**`relay`**](https://github.com/portside-tools/relay) | Session Continuity | Lightweight repo-local gitignored `.relay/state.json` + `.relay/HANDOFF.md` with task tracking, rolling 10-session history, and live git drift since last handoff. | `get_handoff`, `save_handoff`, `update_task` |
| [**`stamp`**](https://github.com/portside-tools/stamp) | Bootstrap & Retrofit | Detects repo **Stack Profile** and stamps composable, non-destructive convention modules (`anchor`, `pglite-rls`, `env-zod`, `ci-node`, `supabase-ssr`, `mcp-tool`). | `list_modules`, `inspect_repo_health`, `apply_modules` |

---

## How They Compose

```text
stamp (bootstrap / retrofit)
  └─▶ relay (resume session handoff)
        └─▶ anchor (Pre-Flight terms, ADRs & invariants)
              └─▶ pgcheck + envguard (verify SQL/RLS & zero-leak env)
                    └─▶ proof (60-second empirical Review Packet)
                          └─▶ shipgate (sync versions, changelog & tag)
```

---

## Design Principles

- **Single-purpose micro-tools**: Composable Unix-style packages—adopt one or all seven without lock-in.
- **Agent-first, human-readable**: Structured JSON over stdio MCP for agents; crisp Markdown tables on the CLI for humans.
- **Zero-ceremony adoption**: Invoked passively inside active coding sessions rather than requiring a separate orchestration layer.
- **Safe by default**: Non-destructive file writes, zero-leak env auditing, and local release tagging that never pushes without you.

---

## One-Command Setup

Wire the **5 core MCP servers** (`anchor`, `pgcheck`, `proof`, `envguard`, `relay`) + all 7 skills into **Antigravity**, **Claude Code**, or **Cursor** (pass `--profile full` to also register `shipgate` and `stamp` as MCP servers):

```bash
# Default core profile (5 MCP servers + 7 skills; shipgate & stamp stay CLI-only):
curl -fsSL https://raw.githubusercontent.com/portside-tools/.github/main/scripts/install.mjs -o portside-install.mjs
node portside-install.mjs --client antigravity --workspace /path/to/dev

# Or configure all 7 MCP servers via npx (@saksia/*):
node portside-install.mjs --client claude --profile full --npx
```
