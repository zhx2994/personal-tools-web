# Direct Action Validation

- Unit/component suite: 17 files, 73 tests passed.
- TypeScript and production build passed.
- Browser suite: 18 desktop/mobile tests passed.
- Real clipboard paste verified on a fresh Base64 route, followed by one Decode
  click and copying the decoded result.
- JSON format/minify/validate, URL encode/decode, and URL Parameters conversion
  directions execute immediately on the current input.
- Errors retain the source and clear obsolete output; shortcuts repeat the
  explicitly displayed last action.
- Desktop/mobile screenshots were inspected: action labels are visible and the
  accepted split/focus workspace is preserved.
- Transform functions, storage format, routes, and dependencies are unchanged.

## Commit and Deployment Attempt (2026-11-05)

- User explicitly requested commit and production deployment after local acceptance.
- Independent final read-only review: PASS, no confirmed findings.
- Feature commit: `c9bae0d534e0fb42e7bbde8ecffbe3422dfd5581`.
- GitHub push succeeded; local `HEAD` and `origin/main` are identical. This push
  also includes the previously committed light workspace redesign.
- Production build and release helper local dry-run passed. The artifact has
  `index.html`, favicon, and hashed JS/CSS (4 files).
- Public HTTPS and direct-origin HTTPS both returned 200 with strict TLS
  verification. Origin HTML remains last-modified 2026-07-30; no cutover occurred.
- SSH to `43.173.89.90:22` timed out twice (15s and 25s connection timeouts),
  before authentication. No matching alternative SSH entry was found locally.
- Temporary AskPass/socket directory was cleaned by the preflight helper.
- That first attempt stopped before any remote release or Nginx change.

## Production Completed (2026-11-05)

- User confirmed production SSH port is **2994**, superseding 22. The tracked
  deployment spec and installed personal release Skill now record this; every
  helper SSH/upload/control operation uses 2994 and the helper rejects 22.
- Port documentation commit: `010ce2eb217b` (pushed before deployment).
- Live release: `010ce2e-20261105T085303Z`.
- Live target: `/var/www/personal-tools/releases/010ce2e-20261105T085303Z`.
- Previous rollback target retained:
  `/var/www/personal-tools/releases/25ae239-20260730T064940Z`.
- All four build files matched the remote manifest; strict public HTTPS and
  direct origin index/assets matched the local build.
- Index SHA-256:
  `86c557b1479a9dc1e8907ec35a862e1a9394aa0bb2f799919b349b1117a2b378`.
- Nginx syntax passes and service is active. Dedicated certificate covers
  tools.hlaotou.com and expires 2026-12-27 06:24:35 UTC.
- All Nginx conf.d hashes and default HTTP/TLS response fingerprints match their
  pre-release baseline. Protected named-site status/body fingerprint remains
  `5524706048af8bc13e60c076755c2bba2efc6102aeafc431c8cf28e81e55fc9d`.
- The protected application's root path already returned 502 before deployment;
  that existing response remained unchanged. Its upstream was not modified.
- First cutover automatically rolled back because Cloudflare injected analytics
  HTML for Python urllib but not the preflight curl client. The helper now uses
  strict system curl verification for public bytes; no TLS bypass or HTML
  stripping was used. A new release then passed all checks.
- Real public desktop/mobile Chromium acceptance: **18/18 passed**, including
  clipboard paste followed by first-click Base64 decoding, copy, JSON actions,
  URL conversions, privacy, drafts, timestamp, responsive boundaries, resizing,
  and panel focus/restore. Production screenshots were inspected.
- Temporary AskPass/control sockets were cleaned. Failed and previous releases
  remain available for diagnosis and rollback.
