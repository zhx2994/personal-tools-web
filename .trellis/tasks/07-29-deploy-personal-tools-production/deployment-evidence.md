# Production Deployment Evidence

Deployment time: 2026-07-29 (Asia/Shanghai)

## Release

- Local source commit: `74a02f7`
- Release ID: `74a02f7-20260729T103555Z`
- Release directory:
  `/var/www/personal-tools/releases/74a02f7-20260729T103555Z`
- Stable document root:
  `/var/www/personal-tools/current`
- Current target:
  `/var/www/personal-tools/releases/74a02f7-20260729T103555Z`
- Previous current target: absent

Artifact SHA-256 values matched locally, on the release directory, at the
origin, and through Cloudflare:

| File | SHA-256 |
| --- | --- |
| `index.html` | `ab6f379a2973ccad18809d2d87c9185fd59088f5ccd2f72e30dc839a00a22261` |
| `assets/index-CRTnWbkj.js` | `fcc47166fcd385abdc831bde6e7eda3e969b92036c9233c00e30da375c4250dc` |
| `assets/index-DIr9pxb9.css` | `acf14f5582fb3b2c771fbb317a03a21482412eb19d80465e3af6ac47cd2e3906` |

## Nginx and Backup

- Host OS: CentOS Linux 7
- Nginx: `1.20.1`, active and enabled under systemd
- Effective virtual-host include: `/etc/nginx/conf.d/*.conf`
- New isolated configuration:
  `/etc/nginx/conf.d/tools.hlaotou.com.conf`
- Configuration SHA-256:
  `707d8021ed8774dc0abd9e591feaf83ba36b49928ba49e4a2cb151757085c05e`
- Pre-deployment backup:
  `/root/backups/nginx-before-personal-tools-20260729T103555Z.tar.gz`
- Backup SHA-256:
  `645a1365b63bcf005cac773da38d3bc4daec67fac7e8e66818f7c25867d682ea`

No exact `server_name tools.hlaotou.com` existed before deployment. The
existing `/etc/nginx/conf.d/hosurge-sx.conf` was not edited: its live and
backup SHA-256 values both equal
`c8cfd90ba7ea52f4429fd21a5bb521fd200c1a79c665447467bc0880b22760a4`.

The default HTTP response SHA-256 stayed
`69d11528ee32902d0c47ed215877f0610399536f755db03ed02a77ecedd74751`.
The unmatched/default TLS and `hosurge-sx.com` application response SHA-256
stayed
`65d8428308fd41cff7ab23df5b18f8b84964925fefef7b6b724c8a64d38b7048`.

`nginx -t` passed before every reload and after cutover. The systemd journal
shows successful reloads, Nginx remained active, and no deployment error was
added to `/var/log/nginx/error.log`.

## Certificate

The existing Cloudflare Origin certificate covered only `hosurge-sx.com` and
was not reused.

A dedicated Let's Encrypt certificate was issued through an isolated HTTP-01
webroot:

- Certificate: `/etc/nginx/ssl/tools.hlaotou.com.pem` (`0644`)
- Private key: `/etc/nginx/ssl/tools.hlaotou.com.key` (`0600`)
- Subject/SAN: `tools.hlaotou.com`
- Issuer: Let's Encrypt `YR2`
- Validity: 2026-07-29 09:40:31 UTC through 2026-10-27 09:40:30 UTC
- ACME client: pinned `acme.sh` `3.1.4`
- Renewal: root cron runs `acme.sh --cron`; the stored deploy hook runs
  `nginx -t && systemctl reload nginx`
- Challenge webroot: `/var/www/personal-tools/acme`

The challenge path was verified through both the origin and Cloudflare after
the final configuration was active.

## Acceptance Verification

- Origin HTTP returned `301` to `https://tools.hlaotou.com/`.
- Origin HTTPS returned `200`, with trusted hostname validation, the expected
  HTML checksum, and the personal tools artifact.
- Public Cloudflare HTTPS returned `200` with page title `个人工具箱`.
- JavaScript and CSS assets returned `200` at the origin and through
  Cloudflare with `public, max-age=31536000, immutable`.
- HTML returned `Cache-Control: no-cache`.
- `Referrer-Policy`, `X-Content-Type-Options`, and `X-Frame-Options` headers
  were present.
- A real-browser check loaded `/#/json`, `/#/base64`, `/#/url`, and
  `/#/timestamp` without a page reload failure.
- Selecting `本地：Asia/Shanghai` on the timestamp route displayed
  `本地（Asia/Shanghai，UTC+08:00）` and did not enter the error boundary.

## Rollback

The pre-deployment `current` target was absent. To roll back this deployment:

1. Remove `/etc/nginx/conf.d/tools.hlaotou.com.conf`.
2. Remove `/var/www/personal-tools/current`.
3. Run `nginx -t`.
4. Reload Nginx only if validation succeeds.

The release, certificate, ACME state, and Nginx backup can remain in place for
forensics or a later cutover; no historical release was deleted.
