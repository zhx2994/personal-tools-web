# Create personal tools feature release skill

## Goal

Create and install a reusable personal Codex skill named
`personal-tools-feature-release` that turns a clear request to add or modify a
tool in `personal-tools-web` into an end-to-end, production-visible result:
implementation, tests, Git commit/push, versioned deployment, and production
verification.

## User Value

- Requests such as “帮我创建 xxxx 工具并部署上线” or “添加一个 xxx 工具”
  follow one consistent delivery path.
- Routine repository, test, Git, SSH, Nginx, and verification details do not
  need to be repeated in every conversation.
- Production updates remain isolated from the existing default application and
  are automatically reversible.

## Requirements

### Triggering

- Trigger for explicit creation, addition, modification, repair, or release of a
  tool in the `personal-tools-web` repository.
- Cover Chinese and English requests, including:
  - “帮我创建 xxxx 工具，并部署上线”
  - “添加一个 xxx 工具”
  - “新增 xxx 转换器”
  - “修改现有 xxx 工具并发布”
  - “add a new tool and ship it”
- Do not trigger for unrelated repositories or general deployment advice.

### Workflow

- Locate the project at `/Users/zhanghaixin/vsAceWork/personal-tools-web`.
- Follow `AGENTS.md` and the active Trellis workflow.
- Minimize clarification when the requested behavior is already clear from the
  repository and request.
- Respect mandatory Trellis task-creation and planning approval gates; a skill
  must not claim authority to bypass them.
- Implement the tool using existing registry, routing, storage, transform,
  component, accessibility, privacy, and test conventions.
- Run unit/component tests, TypeScript checks, production build, and browser
  verification before release.
- Commit only owned files, use repository commit style, and push `main`.
- Deploy the pushed commit as a versioned static release to
  `tools.hlaotou.com`.
- Verify public/origin content, all tool routes, the new tool workflow, Nginx
  health, certificate state, and unchanged existing default application.
- Archive the Trellis task and record the session after successful release.

### Automation and Safety

- Bundle a deterministic repeat-release script for the already-provisioned
  production host.
- The script must never contain, print, or accept the SSH passphrase as a command
  argument.
- Read the encrypted identity and passphrase from the existing local paths at
  runtime using an ephemeral AskPass helper.
- Require clean tracked changes, pushed `main`, a successful `dist/`, the exact
  production virtual host, an existing previous release, and passing `nginx -t`.
- Abort before cutover on any preflight mismatch.
- Roll back the `current` symlink if post-cutover verification fails.
- Never modify the existing `hosurge-sx.conf`, default virtual host, certificate,
  or upstream application.
- Stop and request direction for scope ambiguity, dependency changes with broad
  impact, test failures, merge conflicts, credential failure, certificate
  failure, Nginx conflict, or unexpected production drift.

### Skill Packaging

- Install under `~/.codex/skills/personal-tools-feature-release/`.
- Include `SKILL.md`, `agents/openai.yaml`, one deterministic release script,
  and concise project/release references.
- Do not include private keys, passphrases, build output, repository copies, or
  auxiliary README/changelog files.

## Acceptance Criteria

- [ ] `quick_validate.py` accepts the skill.
- [ ] The skill metadata clearly triggers on the supplied Chinese and English
      feature-and-release requests.
- [ ] The body defines the complete requirement-to-production workflow while
      honoring project and safety rules.
- [ ] `agents/openai.yaml` contains matching display name, short description,
      and a default prompt that explicitly invokes
      `$personal-tools-feature-release`.
- [ ] The release script passes syntax/static checks and a non-mutating dry run.
- [ ] Dry run proves the script validates Git, build artifact, SSH secret file
      permissions, production paths, and cutover prerequisites without changing
      local Git or the remote server.
- [ ] The script has explicit rollback behavior and always cleans temporary
      AskPass/control-socket artifacts.
- [ ] No secret material exists anywhere in the skill directory.
- [ ] A forward-test agent can derive the expected end-to-end workflow from the
      skill without leaked intended answers.

## Out of Scope

- Rebuilding the current application or redeploying production while creating
  the skill.
- Supporting arbitrary repositories, servers, hosting providers, or CI systems.
- Storing credentials inside the skill.
- Bypassing Trellis approvals, sandbox approvals, or safety checks.
- Automatically accepting unclear product behavior on the user's behalf.
