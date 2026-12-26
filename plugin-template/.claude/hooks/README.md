# Claude Code Hooks: {{name}}

This folder contains pre-tool-use hooks that Claude Code runs before allowing certain operations. Hooks validate constraints and refuse unsafe operations.

## Branch Validation Hook

**File**: `check-branch.mjs`

**When it runs**: Before file edits (Edit, Write, MultiEdit, NotebookEdit tools) or Bash commands that commit or push

**What it validates**: 

The hook enforces the LightSpeed branch naming strategy and prevents work on protected branches:

| Constraint | Rule | Reason |
| --- | --- | --- |
| **Branch naming** | Must match `{type}/{scope}-{title}` in lowercase kebab-case | Standardised, semantic commit history |
| **Branch types** | Must be one of: `feat`, `fix`, `chore`, `docs`, `test`, `refactor`, `perf`, etc. | Conventional Commits compliance |
| **Protected branches** | Cannot edit, commit or push on `main`, `develop`, or `release/*` | Prevents accidental mutations of release branches |
| **Bad prefixes** | Avoid `claude/`, `copilot/`, `openai/`, or `feature/` | Prevents tool-generated branch names and non-standard conventions |

## Examples

### ✅ Valid Branch Names

```
feat/slider-autoplay
fix/block-alignment-mobile
chore/update-dependencies
docs/readme-refresh
test/add-e2e-tests
refactor/hooks-extraction
perf/lazy-load-scripts
```

### ❌ Invalid Branch Names

```
feature/my-feature           # Wrong prefix
claude/my-work               # Tool-generated prefix
my-branch-name               # Missing type
feat/MyBranch                # Not kebab-case
feat/slider_autoplay         # Uses underscores
main                         # Protected branch
develop                      # Protected branch
release/1.0.0                # Protected pattern
```

## How the Hook Works

1. **Before file edits**: Checks the current branch name before allowing Edit, Write, MultiEdit or NotebookEdit
2. **Before commits/pushes**: Checks the target branch before allowing `git commit` or `git push` via Bash
3. **Before creating branches**: Checks new branch names before allowing `git checkout -b`, `git switch -c`, or `git branch`

If the check fails:

- **Normal mode** (default): The tool call is refused with the reason on stderr
- **Warning mode** (`LS_ENFORCE_BRANCH_NAMES=0`): The check logs a warning but allows the call

## Running the Check Manually

To validate a branch name without committing:

```bash
node bin/check-branch-name.js my-branch-name
```

Output:
- **Exit 0** — Branch name is valid
- **Exit 1** — Branch name is invalid (message on stderr)

For example:

```bash
$ node bin/check-branch-name.js feat/slider-autoplay
$ echo $?
0

$ node bin/check-branch-name.js feature/my-work
Branch name must match {type}/{scope}-{title}: feature is not a valid type
$ echo $?
1
```

## Disabling the Hook Temporarily

To turn refusals into warnings for a session:

```bash
export LS_ENFORCE_BRANCH_NAMES=0
```

Then run Claude Code or use the shell. The hook will log warnings instead of refusing operations.

**When to use this**: Only during exploratory work or when the branch-naming constraint does not apply (e.g., working on a detached HEAD or bisecting).

## Configuration

The hook reads branch-naming rules from `bin/check-branch-name.js`. To customise the rules:

1. Edit `bin/check-branch-name.js` to change the allowed types, branch patterns, or protected branch list
2. The pre-commit hook and Claude Code hook will both use the new rules

Changes to `bin/check-branch-name.js` apply immediately; no Claude Code restart is needed.

## Hook Integration with Settings

The hook is registered in `.claude/settings.json`:

```json
{
  "hooks": {
    "pre-tool-use": [".claude/hooks/check-branch.mjs"]
  }
}
```

This tells Claude Code to run `check-branch.mjs` before allowing any tool call. The hook receives the tool name and input as JSON on stdin and exits with code 0 (allow) or 2 (refuse).

## Related Hooks

This project uses hooks at multiple levels:

| Level | File | Purpose |
| --- | --- | --- |
| **Pre-commit** | `.husky/pre-commit` or Git hook | Prevents commits with invalid branch names or missing changelog entries |
| **Pre-tool-use** | `.claude/hooks/check-branch.mjs` | Prevents Claude Code from editing or committing on invalid branches |
| **CI/CD** | `.github/workflows/` | Validates branch names, changelog entries and code quality in pull requests |

All three layers use the same `bin/check-branch-name.js` checker, so the rules are consistent.

## Understanding the Hook Output

If Claude Code refuses an operation, you'll see a message like:

```
Before editing, switch to a branch from develop named {type}/{scope}-{title} in lowercase kebab-case. See bin/check-branch-name.js.
```

or

```
Before committing or pushing, main is a protected branch. Create and push to a feature branch from develop instead. See bin/check-branch-name.js.
```

These messages come from `check-branch-name.js` and are designed to guide you to a valid branch.

## Troubleshooting

### "Branch check skipped: bin/check-branch-name.js is missing"

The hook tried to run but `bin/check-branch-name.js` does not exist. This is common in older checkouts. The hook allows the operation and warns you to run checks manually:

```bash
npm run lint
npm run format
```

### Hook refuses valid-looking branch names

If you believe the hook is wrong, check:

1. **Branch naming convention**: Run `node bin/check-branch-name.js your-branch` to see the exact validation rules
2. **Allowed types**: Edit `bin/check-branch-name.js` to add new types if needed (e.g., `infra`, `security`)
3. **Protected branches**: Confirm the protected branch list in `bin/check-branch-name.js` matches your workflow

Then create a pull request to update the checker if the rules need to change.

## Related Documentation

- [bin/check-branch-name.js](../../../bin/check-branch-name.js) — Branch-naming validation logic
- [.claude/README.md](../README.md) — Claude Code configuration guide
- [.husky/pre-commit](../../../.husky/pre-commit) — Pre-commit hook (runs the same checker)
- [CLAUDE.md](../CLAUDE.md) — Project instructions referencing branch validation
- [AGENTS.md](../AGENTS.md) — Agent rules that assume valid branches

## See Also

- **Changelog validation**: The pre-commit hook also checks for changelog entries before commits
- **CI/CD validation**: `.github/workflows/` enforce the same branch-naming rules in pull requests
- **Skipping checks**: Use `LS_ENFORCE_BRANCH_NAMES=0` to disable validation temporarily (not recommended except during debugging)
