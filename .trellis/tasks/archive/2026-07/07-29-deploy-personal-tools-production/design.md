# Production Deployment Design

## Architecture and Boundaries

Nginx will continue listening on the existing ports 80 and 443. The current
default virtual host remains untouched and continues serving the existing
application for its current IP and hostname traffic.

A new, exact name-based virtual host handles only:

```text
Host/SNI: tools.hlaotou.com
Root:     /var/www/personal-tools/current
```

Nginx selects the new site by HTTP `Host` and TLS SNI. Requests that do not match
`tools.hlaotou.com` continue through the current default server.

## Release Layout

```text
/var/www/personal-tools/
├── current -> releases/<release-id>
└── releases/
    └── <release-id>/
        ├── index.html
        └── assets/
```

The release identifier includes the Git commit and deployment timestamp. Files
are uploaded before `current` is switched.

## SSH Secret Handling

- Identity: `/Users/zhanghaixin/.ssh/Identity`
- Passphrase source: `/Users/zhanghaixin/.ssh/key`
- The passphrase file is local-only and must have mode `0600`.
- Automation may read the passphrase through an ephemeral `expect` or
  `SSH_ASKPASS` helper.
- The passphrase must never appear in process arguments, logs, repository files,
  remote files, or assistant output.
- Any ephemeral helper is deleted after deployment.

## Nginx Configuration Strategy

Before changes, inspect `nginx -T` and determine:

1. Which include directory owns virtual-host files.
2. Whether an exact `server_name tools.hlaotou.com` already exists.
3. Which certificate currently covers the hostname.
4. The current default-server response fingerprint.

If no exact hostname exists, add a dedicated configuration file without editing
the default application configuration. The site uses SPA fallback and immutable
asset caching from the repository example.

For TLS:

- Reuse an existing certificate only if its SAN covers `tools.hlaotou.com`.
- Otherwise issue or install a dedicated certificate without changing unrelated
  certificates.
- Never reload Nginx unless `nginx -t` succeeds.

## Cutover and Verification

1. Capture default-site status, key headers, and content checksum.
2. Back up `/etc/nginx` configuration metadata and any exact hostname file.
3. Upload and inspect the new release.
4. Install the isolated virtual host.
5. Validate configuration.
6. Switch `current`, reload Nginx, and verify the origin directly.
7. Verify the Cloudflare URL and timestamp local-zone workflow.
8. Recheck the default-site fingerprint.

## Rollback

Rollback removes or disables only the new `tools.hlaotou.com` virtual host,
restores the previous `current` target when present, validates Nginx, and reloads.
The existing default application configuration is never used as the rollback
mechanism because it is never modified.

## Trade-offs

- A dedicated virtual host preserves clean root URLs and avoids rebuilding the
  SPA for a path prefix.
- A separate backend process or container is unnecessary for static files.
- Cloudflare remains the public edge; origin checks use `--resolve` against
  `43.173.89.90` so public cache behavior cannot hide deployment errors.
