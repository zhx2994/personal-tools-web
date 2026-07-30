# Skill Implementation Checklist

## Initialize

- [x] Run Skill Creator `init_skill.py` for
      `personal-tools-feature-release`.
- [x] Install under `~/.codex/skills/` with `scripts` and `references`.
- [x] Generate UI metadata with:
      - display name: `Personal Tools Feature Release`
      - short description: `Build, verify, push, and deploy personal tools`
      - default prompt explicitly invoking `$personal-tools-feature-release`

## Author

- [x] Replace the generated `SKILL.md` template with the concise orchestration
      workflow and stopping conditions.
- [x] Add `references/project-contract.md` with repository, architecture,
      quality, Git, production, and rollback contracts.
- [x] Add `scripts/release.py` with safe defaults, dry-run support, secure
      AskPass handling, atomic release switching, verification, rollback, and
      cleanup.
- [x] Ensure no placeholder/example files remain.

## Validate

- [x] Run `quick_validate.py` on the skill directory.
- [x] Run `python3 -m py_compile scripts/release.py`.
- [x] Run `scripts/release.py --help`.
- [x] Run a non-mutating offline dry run.
- [x] Run a repository-aware preflight-only dry run without SSH mutation.
- [x] Search for secret material and confirm credential paths are references
      only.
- [x] Confirm `agents/openai.yaml` matches `SKILL.md`.

## Forward Test

- [x] Spawn a fresh validation agent with only the skill path and a realistic
      tool request.
- [x] Explicitly prohibit code, Git, and production mutation in the forward test.
- [x] Confirm it identifies the expected Trellis, implementation, quality, Git,
      release, verification, and rollback stages.
- [x] Tighten the skill if any required stage or safety stop is missing.

## Finish

- [x] Run Trellis quality check for the task artifacts and installed skill.
- [x] Record any reusable project convention in `.trellis/spec/`.
- [x] Commit only task/spec records in the project repository; the personal skill
      remains installed under `~/.codex/skills/`.
- [x] Archive the Trellis task and record the session.
