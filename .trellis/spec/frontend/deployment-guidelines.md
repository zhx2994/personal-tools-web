# Static Frontend Deployment Guidelines

> Executable contracts for deploying this static SPA behind an existing Nginx
> installation without disrupting other virtual hosts.

## Scenario: Isolated Nginx Virtual Host Deployment

### 1. Scope / Trigger

Use this contract when publishing the Vite `dist/` artifact to an Nginx server
that already serves one or more applications on ports 80 and 443.

The deployment must add an exact name-based virtual host. It must not edit or
replace the existing default server merely because the new hostname currently
falls through to it.

### 2. Signatures

Required local commands:

```bash
npm ci
npm run test:run
npm run typecheck
npm run build
git rev-parse --short HEAD
```

Required remote validation and reload:

Production SSH endpoint: `root@43.173.89.90` on port **2994**. The user confirmed
this port on 2026-11-05. All SSH, SCP, and control-socket connections must use
2994 explicitly; do not default or fall back to port 22.

```bash
ssh -p 2994 -i /Users/zhanghaixin/.ssh/Identity root@43.173.89.90
```

```bash
nginx -t
systemctl reload nginx
systemctl is-active nginx
openssl x509 -in /etc/nginx/ssl/tools.hlaotou.com.pem -noout -checkend 2592000
```

Release layout:

```text
/var/www/personal-tools/releases/<git-sha>-<utc-timestamp>/
/var/www/personal-tools/current -> releases/<git-sha>-<utc-timestamp>
```

### 3. Contracts

| Contract | Requirement |
|---|---|
| Artifact | Upload the contents of `dist/`, not the directory itself |
| Virtual host | Exact `server_name` for the new hostname |
| Existing sites | Default and unrelated server blocks remain byte-for-byte unchanged |
| HTTP | Redirect normal traffic to HTTPS; preserve ACME challenge handling |
| HTTPS | Use a certificate whose SAN includes the exact hostname |
| Certificate lifetime | Require at least 30 days of remaining validity before cutover |
| SPA | `try_files $uri $uri/ /index.html` |
| Index caching | `Cache-Control: no-cache` |
| Asset caching | `public, max-age=31536000, immutable` |
| Secrets | Never place SSH or ACME secrets in arguments, logs, repository files, or remote release files |
| Renewal | Certificate renewal must run `nginx -t` before reload |
| Rollback | Keep a timestamped Nginx backup and the previous `current` target |

### 4. Validation & Error Matrix

| Condition | Required response |
|---|---|
| Exact hostname already exists | Stop and inspect ownership; do not overwrite |
| Certificate SAN misses hostname | Do not use it; issue a dedicated certificate |
| Certificate expires within 30 days | Stop and renew before release |
| Remote OpenSSL lacks `x509 -ext` | Parse SANs from `openssl x509 -noout -text`; keep compatibility with CentOS 7/OpenSSL 1.0.2 |
| `nginx -t` fails | Do not reload; restore the staged configuration |
| Origin HTML or asset hash differs | Do not cut over |
| Existing default-site fingerprint changes | Roll back the new virtual host |
| Public HTTPS differs from origin unexpectedly | Check Cloudflare/cache before declaring success |
| SSH control socket path exceeds the Unix-domain limit | Create the release-only temp directory under a short absolute path, keep mode `0700`, and preserve unconditional cleanup |
| Python HTTPS verification has no configured default CA file | Use an explicit trusted CA bundle or the system `curl` trust store with strict verification; never weaken the public check with `-k` / `--insecure` |
| Cloudflare inserts client-specific analytics HTML | Compare public bytes using the preflight system curl client; retain strict TLS and exact asset hashes rather than stripping arbitrary HTML |
| Protected site already returns non-200 before release | Capture HTTP status plus body as the baseline; require the same result after release and preserve its configuration |
| Renewal hook reloads without validation | Replace with guarded `nginx -t && reload` |
| Service is inactive after reload | Roll back immediately |

### 5. Good/Base/Bad Cases

- Good: a dedicated hostname, trusted certificate, versioned release, exact
  asset hashes, unchanged default-site fingerprint, and tested rollback.
- Base: first deployment with no previous `current` symlink; record that rollback
  disables the new virtual host rather than switching to an older release.
- Bad: editing the default proxy configuration to serve the SPA, reusing a
  certificate for an unrelated domain, or copying files directly into a live
  non-versioned directory.

### 6. Tests Required

Before deployment:

- Unit/component suite passes.
- TypeScript check passes.
- Production build succeeds.
- Record SHA-256 values for `index.html` and hashed assets.
- Record status, selected headers, and body hash for the existing default site.
- Propagate pipeline errors (`set -euo pipefail` on this Bash host) so a failed
  curl request cannot produce an empty-body hash that silently passes a guard.
- Exercise the actual SSH control-socket path before cutover; dry-run alone cannot detect the Unix-domain path-length limit.
- Fetch the public HTTPS endpoint with the same strict TLS client used by post-cutover verification before allowing a cutover.

After deployment:

- `nginx -t` succeeds and Nginx remains active.
- Origin checks use hostname resolution directly to the source IP.
- Public and origin HTML/assets match the local build hashes.
- All hash routes load: JSON, Base64, URL, URL parameters ↔ JSON, and timestamp.
- Selecting the local timestamp zone does not enter the error boundary.
- Existing default HTTP/TLS and named-site fingerprints match their baselines.
- Certificate SAN, expiry, renewal schedule, and guarded reload hook are verified.
- Release evidence distinguishes the deployed feature SHA from any later
  task/spec/journal commit that advances `main` without changing the live
  application.

### 7. Wrong vs Correct

#### Wrong

```nginx
# Replaces the existing default application for every unmatched hostname.
server {
    listen 443 ssl default_server;
    root /var/www/personal-tools/current;
}
```

#### Correct

```nginx
# Matches only this application; the existing default server remains unchanged.
server {
    listen 443 ssl;
    server_name tools.example.com;

    root /var/www/personal-tools/current;
    index index.html;

    ssl_certificate     /etc/nginx/ssl/tools.example.com.pem;
    ssl_certificate_key /etc/nginx/ssl/tools.example.com.key;

    location /assets/ {
        try_files $uri =404;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## Design Decision: Prefer Name-Based Isolation

**Context**: An existing application already owns the default Nginx listeners.

**Decision**: Use an exact `server_name` virtual host for the SPA. Nginx can share
ports 80 and 443 using HTTP Host and TLS SNI, so a separate port, container, or
path-prefix rebuild is unnecessary.

**Extensibility**: Additional static tools sites should receive their own exact
hostname, release root, certificate, evidence, and rollback record.
