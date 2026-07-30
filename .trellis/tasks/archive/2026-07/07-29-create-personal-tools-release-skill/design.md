# Personal Tools Feature Release Skill Design

## Package Layout

```text
~/.codex/skills/personal-tools-feature-release/
├── SKILL.md
├── agents/
│   └── openai.yaml
├── scripts/
│   └── release.py
└── references/
    └── project-contract.md
```

The skill is personal and project-specific. It is not committed to the
`personal-tools-web` repository because it contains machine-local operational
paths, although it contains no secrets.

## Skill Responsibilities

`SKILL.md` owns orchestration:

1. Resolve the project and load `AGENTS.md`/Trellis context.
2. Convert the request into observable tool behavior and acceptance criteria.
3. Use the mandatory planning gates with minimal questions.
4. Implement through the project's normal sub-agent workflow.
5. Verify transforms, UI, privacy, accessibility, and browser behavior.
6. Produce focused commits and push `main`.
7. Invoke the deterministic release script only after Git and quality gates pass.
8. Verify production behavior and complete Trellis archive/journal steps.

The skill treats phrases such as “add a tool” as an end-state request for a
production-visible tool, but it does not broaden permission when project rules or
the live environment require an explicit approval.

## Reference Responsibilities

`references/project-contract.md` contains stable, project-specific facts:

- repository, branch, remote, and production paths;
- tool architecture and files normally affected by a new tool;
- quality and privacy gates;
- Nginx/certificate/default-site isolation;
- release and rollback contract;
- safe stopping conditions.

Detailed facts stay out of `SKILL.md` so implicit invocation remains concise.

## Release Script Contract

`scripts/release.py` is a low-freedom repeat-release tool for the already
provisioned server. It accepts safe configuration through flags with
project-specific defaults:

```text
--project
--host
--user
--identity
--passphrase-file
--domain
--release-root
--current-link
--nginx-config
--dry-run
```

It never accepts a literal passphrase.

### Preflight

- validate repository identity and branch;
- require no tracked changes;
- require `HEAD == origin/main`;
- require `dist/index.html` and hashed assets;
- require passphrase file mode `0600`;
- establish an SSH control connection through an ephemeral AskPass helper;
- require existing exact Nginx config, certificate, and previous `current`
  target;
- capture default-site fingerprint and Nginx health.

### Release

- derive `<git-sha>-<UTC timestamp>`;
- create a new release directory;
- stream `dist/` through tar over the control connection;
- compare local and remote SHA-256 values;
- atomically switch `current`;
- run `nginx -t`, reload, and require active service;
- verify origin/public title and asset hashes;
- recheck the default-site fingerprint.

### Rollback

If verification fails after cutover:

1. restore the previous `current` target;
2. run `nginx -t`;
3. reload Nginx;
4. report both the original failure and rollback result;
5. keep the failed release directory for diagnosis.

The script always closes the SSH master and removes temporary files.

## Validation Strategy

- Run Skill Creator `quick_validate.py`.
- Compile the Python script and run `--help`.
- Run a local/offline dry run that performs no SSH or Git mutation.
- Run a repository-aware dry run that may read Git/dist/secret metadata but must
  stop before SSH or remote mutation.
- Search the skill directory for secret-like material and forbidden credential
  copies.
- Forward-test through a fresh sub-agent using only the skill path and a realistic
  “add a tool and ship it” request. The forward test must not touch production.

## Trade-offs

- Project-specific defaults maximize reliability and reduce repeated prompts.
- A repeat-release script intentionally does not provision first-time Nginx or
  certificates; that higher-risk operation remains a separate reviewed task.
- Mandatory Trellis gates mean fully silent one-message delivery cannot be
  guaranteed, but all nonessential confirmations are removed.
