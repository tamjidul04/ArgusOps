# ArgusOps

**Supervise your AI coding agents, on your own computer.**

ArgusOps sits next to Claude Code (and other agents) and does four things:

- **Catches loops and waste.** An agent that repeats the same failing step is paused, and ArgusOps writes the instruction that gets it unstuck. You approve it with one key.
- **Checks the work, not just the words.** After each turn it looks at what really changed: tests deleted or skipped, placeholders, secrets written to files, and "all tests pass" claims that your own test run contradicts.
- **Autopilot.** Give it a goal. It asks a few questions, writes a step-by-step plan with a check for each step, and after you approve it builds the plan with Claude Code, verifying every step and correcting the agent from the evidence.
- **Right model for the job.** Small tasks can run on a cheaper model, and move back up when the cheaper one struggles. Off by default; you see every switch and what it saved.

Free and open source (MIT), and a desktop app: **there is no website, ArgusOps server, account or database. Everything stays on your computer.** Your prompts and code go straight to your model provider, as they do today.

> **Status: early (0.8.1).** Verified with real Claude Code 2.1.x on Windows. See [What is verified](#what-is-verified) before relying on it.

## Install

You need Node.js 20 or newer.

```
npm install -g argusops
argus --help
```

**Desktop app (Windows):** download `ArgusOps-Setup-<version>.exe` from the [Releases page](https://github.com/tamjidul04/ArgusOps/releases), run it, then open it with `argus app` or from the Start menu. The installer is not signed yet, so Windows SmartScreen will say "unknown publisher": choose *More info*, then *Run anyway*. On macOS and Linux, run the app from a source checkout for now.

Or from source: `npm install && npm run cli:build`, then run `node packages/cli/dist/argus.mjs`.

## Five minutes

**Supervise Claude Code in the terminal**

```
cd your-project
argus run claude
```

**Supervise the Claude Code panel in VS Code (or Antigravity, Cursor...)**

```
argus ide          # in your project folder; Ctrl+C undoes the setting
```

Then start a new conversation in the Claude panel (if it does not show up, run "Developer: Reload Window" once). It works through the folder's `.claude/settings.local.json`, so only that folder is affected. In the desktop app, **Editors** does the same with a Connect button.

**See and control everything**

```
argus app          # opens the desktop app (window and tray icon)
argus tui          # the same screens inside the terminal
argus status       # one-off look
```

**Let ArgusOps check each turn's work** (it only runs your project's test/lint/build commands after you allow them once per project):

```
argus project allow
argus supervisor alert      # tell me   (default)
argus supervisor redirect   # tell me, and tell the agent what to fix
```

**Autopilot**

```
argus autopilot "a command-line todo app in Node, with tests"
```

You review the plan and every command it may run. Nothing starts until you approve. In the desktop app, **Autopilot → New run** takes the goal and the project folder, asks its questions on a form, shows the plan for approval, and shows progress.

**Cheaper models for small tasks**

```
argus route            # what it would do and what it saved
argus route auto       # switch by itself (default is: only suggest)
```

The desktop app has a Windows installer (see Install); elsewhere run `npm run desktop:start` from a source checkout. `argus tui` and the commands do everything the app does.

## How it works

```
 your agent  ──►  ArgusOps proxy on 127.0.0.1  ──►  model provider
                     │ counts tokens, spots loops, checks each turn
                     ▼
              ~/.argusops/  (plain files)  ◄──  app / tui / cli
```

- The proxy runs on your machine. The agent is pointed at it with a base-URL setting (`ANTHROPIC_BASE_URL`); your credentials pass through untouched.
- Everything ArgusOps remembers is in `~/.argusops/` (or `ARGUSOPS_HOME`): usage, alerts, settings, Autopilot runs. Delete the folder to forget everything. History older than 30 days is dropped.
- The app talks to a local engine on `127.0.0.1` only, behind a private token, Host and Origin checks, and a strict content policy. No browser is involved. See [SECURITY.md](SECURITY.md).

## What it will and will not do to your project

- It never runs project commands without your per-project permission (`argus project allow`), and asks again if the commands change.
- Autopilot's agent can edit files only in the project folder and run only the commands you approved (or any command if you pass `--allow-bash`, which warns you). It never uses `--dangerously-skip-permissions`.
- Redirects and routing are rate-limited so ArgusOps cannot loop itself, and every one is logged with its reason.
- Use git. Autopilot warns when the folder is not a repository or is not clean, so you can review or undo what it did.

## What is verified

| Thing | Status |
| --- | --- |
| Claude Code in the terminal and as an editor panel (VS Code, Antigravity) | **Verified** on real runs: loop caught and resumed, sloppy runs flagged, Autopilot built a small project |
| Model routing | **Verified** on real runs (Opus → Sonnet for a rename; escalation after a failed attempt) for the Anthropic API format only |
| OpenAI Codex CLI, with an API key (`argus run codex`) | **Verified** with the real codex-cli 0.169 (`npm run test:codex`): routed through ArgusOps, loop caught and resumed, usage recorded. Codex signed in with ChatGPT, and the Codex editor extension: **not yet supported** |
| Other OpenAI-format agents | Written and tested against a stand-in; **not yet run for real** |
| Roo Code, Cline | Detected and described; **not yet verified** |
| Copilot, Gemini Code Assist, Antigravity's own agent | **Observe only** through `argus check`/`argus watch`: they offer no way to route their traffic through ArgusOps |
| Linux and macOS | Automated tests (including an end-to-end run with a fake agent) pass on Linux, macOS and Windows with Node 20 and 22. Real Claude Code and Codex runs have only been done **on Windows** so far |

`argus agents` lists what is on your machine and what ArgusOps can do for each.

Known limits: the checks are heuristics and will sometimes miss or over-flag; when you approve `npm test` you approve whatever test script the agent writes, so review in a project you are watching; costs shown are estimates from list prices.

## Commands

`argus --help` lists everything. The main ones: `run`, `proxy`, `ide`, `status`, `pause`, `resume`, `stop`, `usage`, `alerts`, `check`, `watch`, `project`, `supervisor`, `route`, `autopilot`, `agents`, `app`, `tui`, `serve`, `webhook`.

## Develop

```
npm install
npm test                 # everything
npm run cli:build        # builds packages/cli/dist
npm run test:desktop     # launches the real desktop app (needs a display)
```

Code layout: `packages/core` (the engine), `packages/cli` (commands and terminal app), `packages/ui` (the app's screens), `packages/desktop` (Electron). `packages/vscode` (an older editor extension) is paused and not published. ArgusOps used to have a hosted website; it was removed, and the last version is the git tag `hosted-v1`.

See [CONTRIBUTING.md](CONTRIBUTING.md). Report security problems as described in [SECURITY.md](SECURITY.md).

## License

MIT. Copyright (c) 2026 MD.Tamjidul Islam.
