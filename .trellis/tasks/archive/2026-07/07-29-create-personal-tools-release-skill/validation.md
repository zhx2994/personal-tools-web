# Validation Evidence

## Deliverable

- Installed personal Skill:
  `/Users/zhanghaixin/.codex/skills/personal-tools-feature-release`
- Files: `SKILL.md`, `agents/openai.yaml`,
  `references/project-contract.md`, `scripts/release.py`
- No project application source, Git state, SSH configuration, or production
  server was changed while creating or testing the Skill.

## Checks

- Skill Creator `quick_validate.py`: pass on staging and installed copies.
- Staging/installed recursive diff: identical.
- Python compilation: pass with cache redirected outside the Skill.
- `release.py --help`: pass.
- Repository-aware `release.py --dry-run`: pass against the current repository;
  explicitly stopped before SSH.
- Fake-SSH dry-run guard: pass; the fake SSH executable was not invoked.
- Wrong host, wrong release root, and passphrase mode `0644`: rejected before
  connection.
- Non-network rollback test: a simulated post-cutover verification failure
  restored the captured previous release target.
- Secret/TODO scan: no findings.
- Forward test with “添加一个哈希生成工具并部署上线”: pass; the fresh agent derived
  planning, implementation, tests, browser acceptance, commit/push, versioned
  release, verification, rollback, and stop conditions from the installed Skill.

## Review Fixes

- Added strict known-host checking.
- Added exact vhost and certificate SAN checks.
- Added 30-day certificate validity guard.
- Added complete origin/public asset verification.
- Added vhost and protected application before/after fingerprints.
- Added exact live-release target verification.
- Added private-key permissions and `dist/` symlink guards.
- Used `openssl x509 -noout -text` SAN parsing for CentOS 7/OpenSSL 1.0.2
  compatibility.
- Clarified rollback-failure reporting, release retention, and deployed feature
  SHA versus later Trellis bookkeeping commits.
