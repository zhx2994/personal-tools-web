# Deploy personal tools to production

## Goal

Deploy the verified static personal tools application at `https://tools.hlaotou.com`
on the existing Nginx server at `43.173.89.90`, with an isolated release directory,
validated configuration, and a reversible cutover.

## Background

- The production artifact is the local `dist/` built from commit `74a02f7`.
- The public DNS record is proxied by Cloudflare and currently resolves to
  Cloudflare edge addresses; SSH and origin verification use `43.173.89.90`.
- The source server runs Nginx under `/etc/nginx`.
- SSH uses `root@43.173.89.90`, private key
  `/Users/zhanghaixin/.ssh/Identity`, and the private-key passphrase stored in
  `/Users/zhanghaixin/.ssh/key`.
- The passphrase must never be printed, copied into project files, committed, or
  placed in command-line arguments.
- Read-only HTTP probing shows that `tools.hlaotou.com` already serves a different
  application through the default Nginx virtual host on both the Cloudflare path
  and the source IP.
- The existing default application must remain available for its current IP and
  hostname traffic.

## Requirements

- Upload each deployment to a versioned directory under
  `/var/www/personal-tools/releases/`.
- Use `/var/www/personal-tools/current` as the stable Nginx document root.
- Inspect and back up the existing `tools.hlaotou.com` Nginx configuration before
  changing it.
- Add a name-based virtual host that matches only `tools.hlaotou.com`; leave the
  existing default virtual host and upstream application unchanged.
- Do not modify configurations for unrelated domains.
- Preserve the existing HTTP-to-HTTPS behavior and certificate arrangement unless
  inspection proves a safe domain-specific replacement is required.
- Run `nginx -t` before every reload.
- Switch traffic only after the release files and Nginx configuration are ready.
- Keep the previous configuration and release target available for rollback.
- Verify the origin directly and the public Cloudflare URL after cutover.

## Acceptance Criteria

- [ ] The deployed page at `https://tools.hlaotou.com/#/json` identifies the
      personal tools application.
- [ ] JSON, Base64, URL, and timestamp routes load from the production origin.
- [ ] Static assets return successful responses and SPA hash navigation works.
- [ ] The local-time timestamp selection does not enter the error boundary.
- [ ] Public HTTPS remains valid through Cloudflare.
- [ ] `nginx -t` passes and Nginx reloads without interrupting unrelated sites.
- [ ] A before/after fingerprint of the default virtual host confirms that the
      existing application response is unchanged.
- [ ] The exact previous Nginx configuration and release target can be restored.

## Out of Scope

- Changing Cloudflare account settings or DNS records.
- Reconfiguring unrelated Nginx virtual hosts.
- Installing a backend, database, Node.js runtime, or process manager.
- Deleting historical releases during this deployment.
