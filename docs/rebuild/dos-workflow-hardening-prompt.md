# Dos prompt: tighten the GitHub workflows (Kip job 78, LOW L3 + L4; Sim, Sat Nov 28: "a Dos prompt so he can do that on my pc")
Paste the box into Dos. Written by HH. HH reviews Dos's branch, runs the checks and merges it through the gate.

```
Dos, a small security tidy-up of NastyPlot's GitHub workflows. Repository: theresearchmode-glitch/pokelair-data (clone it or
`git fetch` if you already have it). Work on a NEW branch made from the latest origin/claude/design6:
  git fetch origin && git switch -c alt/dos-workflow-hardening origin/claude/design6
Only touch files in .github/workflows/. Never touch main or claude/design6, never force-push, never delete anything, never
print or paste a secret. No model names in commit messages. Push your branch ONCE at the end:
  git push origin alt/dos-workflow-hardening

TASK 1 (Kip L3): .github/workflows/test.yml has no top-level `permissions:` block, so its jobs get the repository's default
GITHUB_TOKEN rights. Add, right after the `on:` block and before `concurrency:`/`jobs:` (top level, no indent):
  permissions:
    contents: read
Keep the existing job-level block of the live-audit job exactly as it is (it has contents: read + issues: write and needs them).
Check: `grep -n "^permissions:" .github/workflows/test.yml` prints one line.

TASK 2 (Kip L4a): pin every GitHub-made action to a full 40-character commit SHA, with the version as a comment. The workflows use
exactly these four (check with `grep -rhoE "uses: [^ ]+" .github/workflows | sort -u`):
  actions/checkout@v5, actions/setup-node@v5, actions/github-script@v8, actions/upload-artifact@v4
For each one, find the commit SHA its version tag points to RIGHT NOW from the official repo, e.g.
  git ls-remote https://github.com/actions/checkout refs/tags/v5 'refs/tags/v5^{}'
(use the `^{}` line if present: that's the commit; otherwise the plain tag line). Do the same for setup-node v5,
github-script v8, upload-artifact v4. Then replace every `uses: actions/checkout@v5` with
  uses: actions/checkout@<40-char-sha> # v5
(and the same for the other three) in ALL 9 workflow files. Write the four SHAs in your report.
Check: `grep -rnE "uses: actions/[a-z-]+@v[0-9]" .github/workflows` prints nothing, and
`grep -rhoE "uses: actions/[a-z-]+@[0-9a-f]{40}" .github/workflows | sort -u` prints exactly 4 lines.

TASK 3 (Kip L4b): don't put repository variables straight into shell commands; pass them through env:.
- .github/workflows/practice-deploy.yml, the run line that starts `if [ -n "${{ vars.CF_ANALYTICS_TOKEN }}" ]`: add
  `CF_ANALYTICS_TOKEN: ${{ vars.CF_ANALYTICS_TOKEN }}` to that step's `env:` (create the env: block if the step has none) and
  change the line to use "$CF_ANALYTICS_TOKEN".
- .github/workflows/update.yml, the two run lines that use `${{ vars.MODEL_SHADOW || '0' }}`: add
  `MODEL_SHADOW: ${{ vars.MODEL_SHADOW || '0' }}` to each step's env: and use "$MODEL_SHADOW" in the command (the second line
  already sets MODEL_SHADOW=...: change it to just run `node model.mjs || node skip.mjs "model skipped"` with the env set).
Do not change what any step does.
Check: `grep -rn 'run:.*\${{ vars' .github/workflows` prints nothing.

FINAL CHECK: every workflow file is still valid YAML:
  for f in .github/workflows/*.yml; do node -e "require('js-yaml')" 2>/dev/null && node -e "require('js-yaml').load(require('fs').readFileSync('$f','utf8'))" && echo "ok $f"; done
(if js-yaml isn't installed, run `npx --yes js-yaml $f > /dev/null && echo ok $f` for each file instead).

REPORT back to Sim (he passes it to HH): the branch name and commit hash, the four SHAs and where you got them, and the exact
output of each Check line above.
```

## For HH after Dos reports
- Read the diff (only .github/workflows/ changed), check the four SHAs against `git ls-remote` yourself, then gate it
  (`$S/gate.sh alt/dos-workflow-hardening "..."`): GitHub's full run on the branch proves test.yml still works with read-only rights.
