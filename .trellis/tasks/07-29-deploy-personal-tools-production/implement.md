# Production Deployment Checklist

## Preflight

- [ ] Confirm local HEAD is `74a02f7` and `dist/` was built from that commit.
- [ ] Restrict `/Users/zhanghaixin/.ssh/key` to mode `0600`.
- [ ] Connect using the encrypted identity without logging its passphrase.
- [ ] Record OS, Nginx version, effective include paths, active virtual hosts,
      certificate coverage, and service manager.
- [ ] Capture a default-application response fingerprint before changes.

## Backup and Release

- [ ] Create a timestamped Nginx backup under `/root/backups/`.
- [ ] Create `/var/www/personal-tools/releases/<release-id>/`.
- [ ] Upload the contents of `dist/` to the release directory.
- [ ] Verify `index.html` and hashed assets exist with readable permissions.
- [ ] Record the previous `/var/www/personal-tools/current` target, if any.

## Isolated Virtual Host

- [ ] Confirm no conflicting exact `server_name tools.hlaotou.com` remains.
- [ ] Select or provision a certificate covering `tools.hlaotou.com`.
- [ ] Add one isolated virtual-host file in the server's existing include layout.
- [ ] Keep the current default virtual host and upstream configuration unchanged.
- [ ] Run `nginx -t`.
- [ ] Switch `current` to the new release and reload Nginx.

## Verification

- [ ] Verify the origin HTTP redirect by resolving the hostname to `43.173.89.90`.
- [ ] Verify origin HTTPS, HTML identity, assets, and security/cache headers.
- [ ] Verify the public Cloudflare HTTPS URL.
- [ ] Verify `/#/json`, `/#/base64`, `/#/url`, and `/#/timestamp`.
- [ ] Verify selecting the timestamp local zone does not show the error boundary.
- [ ] Compare the default-application fingerprint with the preflight value.
- [ ] Confirm Nginx is active and its error log has no new deployment errors.

## Rollback Trigger

Rollback immediately if:

- `nginx -t` fails;
- the new hostname returns the wrong application or broken assets;
- public HTTPS fails;
- the existing default application fingerprint changes unexpectedly.

Rollback restores only the new virtual-host file and prior `current` target,
then runs `nginx -t` before reload.
