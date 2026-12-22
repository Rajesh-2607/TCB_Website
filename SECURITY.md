# Website Security Hardening — Tiruchengode Co-operative Bank

This document records the security work applied to this repository, and —
more importantly — the items that **cannot be closed from the repository alone**
and need a decision or a server-side change.

The site is a **static HTML site**. That single fact governs everything below:
most security headers are HTTP *response* headers and can only be emitted by
whatever serves the files. They cannot be set from inside the HTML.

---

## 1. What was fixed in this repository

| # | Item | Status |
|---|------|--------|
| 1 | Content-Security-Policy | Done — header configs + `<meta>` fallback |
| 2 | HTTP Strict Transport Security | Config written — **needs HTTPS hosting to take effect** |
| 3 | X-Content-Type-Options | Config written (`nosniff`) |
| 4 | Permissions-Policy | Config written — all unused capabilities denied |
| 5 | Referrer-Policy | Done — header configs + `<meta name="referrer">` |
| 6 | X-Frame-Options / CSP frame-ancestors | Config written (`DENY` / `'none'`) |
| 7 | COOP / COEP | COOP enabled. **COEP deliberately not enabled** — see §4 |
| 8 | Directory listing disabled | Config written for every supported server |
| 9 | `rel="noopener noreferrer"` on `target="_blank"` | Done — 4 links upgraded |
| 10 | `security.txt` | Created — **Contact field is a placeholder**, see §5 |
| 11 | HSTS preload | Config is preload-eligible — **do not submit yet**, see §6 |
| 12 | Other findings | See §3 (one HIGH remains open) |

### Header configuration files

The same policy is provided for each common host. **Only the one matching your
actual hosting does anything** — the others are inert files:

| File | Server |
|------|--------|
| `.htaccess` | Apache (shared hosting, cPanel) |
| `_headers` | Netlify, Cloudflare Pages |
| `vercel.json` | Vercel |
| `nginx-security-headers.conf` | nginx (`include` it in the HTTPS server block) |
| `web.config` | IIS / Windows Server |

> **GitHub Pages cannot send custom headers at all.** If the site is hosted on
> GitHub Pages, items 2, 3, 4, 6 and 7 are *impossible* there regardless of
> these files. Put Cloudflare (free tier) in front of it, or host elsewhere.
> GitHub Pages does not produce directory listings, so item 8 is satisfied.

### The `<meta>` fallback

Every page now carries:

```html
<meta http-equiv="Content-Security-Policy" content="...">
<meta name="referrer" content="strict-origin-when-cross-origin">
```

These are the **only** two security policies a static page can set for itself.
They are a safety net, not a substitute. Note that `frame-ancestors` is
*ignored* when CSP is delivered via `<meta>` — clickjacking protection therefore
depends entirely on the real `X-Frame-Options` / CSP header from the server.

### The CSP, explained

```
default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none';
form-action 'self'; script-src 'self';
style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data:;
connect-src 'self'; frame-src 'none'; upgrade-insecure-requests
```

* `script-src 'self'` with **no `unsafe-inline` and no `unsafe-eval`** — this is
  the strong part. It is possible because the site has **zero inline `<script>`
  blocks** and zero inline event handlers (`onclick=` etc.). Keep it that way:
  adding one inline script will break the page under this policy.
* `style-src` **does** need `'unsafe-inline'`, because the pages use 81
  `style="..."` attributes. Removing those into a stylesheet would let you drop
  it; until then this is an accepted, low-severity weakening.
* `fonts.googleapis.com` / `fonts.gstatic.com` are allowed because the pages
  load Google Fonts. Self-hosting the fonts would let you tighten this to
  `'self'` and additionally unlock COEP (§4).

---

## 2. Other changes made

**Forms no longer submit personal data via GET.** The callback and contact
forms collect full name, mobile number and email. They were `method="get"`,
which places those values in the URL query string — where they are recorded in
browser history, in server access logs, and leaked in the `Referer` header to
any third party. 12 such forms are now `method="post"`. The 13 site-search
forms were intentionally left as GET, which is correct for a search and carries
no personal data.

**Unused JavaScript removed — 612 KB.** Eight libraries were present in
`assets/js/` but loaded by no page: `jquery-ui.js` (474 KB, version 1.8.x from
2012), `gmaps.js`, `isotope.js`, `countdown.js`, `timePicker.js`, `pagenav.js`,
`map-helper.js`, `jquery.bootstrap-touchspin.js`. Unreferenced files are still
*served*, so they remain directly fetchable and are part of the attack surface.
They are preserved in git history if ever needed.

**`.gitignore` repaired.** It contained literal PowerShell here-string text
(`@"` … `"@ | Set-Content .gitignore`) — a command that was pasted rather than
executed. It has been rewritten, with secret-bearing patterns (`.env`, `*.pem`,
`*.key`, `credentials.json`) properly covered.

### Audit results that came back clean

* No hardcoded API keys, tokens or passwords
* No mixed content — no `http://` resource is loaded by any page
* No inline event handlers (`onclick`, `onerror`, …)
* No `eval()` / `document.write()` in first-party code
* No external script origins — all JavaScript is same-origin
* Only two external origins at all: `fonts.googleapis.com`, `cms.rbi.org.in`

---

## 3. Open findings

### HIGH — jQuery 1.12.4 is end-of-life and has known CVEs

`assets/js/jquery.js` is jQuery **1.12.4**, released in **May 2016**. It is
loaded by all 7 pages. Known issues fixed in later versions:

| CVE | Issue | Fixed in |
|-----|-------|----------|
| CVE-2020-11022 | XSS via `.html()` / `.append()` on untrusted HTML | 3.5.0 |
| CVE-2020-11023 | XSS via `<option>` elements | 3.5.0 |
| CVE-2019-11358 | Prototype pollution in `$.extend(true, …)` | 3.4.0 |
| CVE-2015-9251 | XSS via cross-domain AJAX with `dataType: script` | 3.0.0 |

**This has not been fixed, deliberately.** Upgrading 1.12.4 → 3.7.x is a
breaking change: jQuery 3 removed `.bind()`, `.unbind()`, `.size()`, `.load()`
and changed `.offset()` semantics. The template's `script.js`, `owl.js`,
`bxslider.js` and `jquery.fancybox.js` are of the same vintage and likely use
removed APIs. Upgrading blind would break the carousel, the lightbox and the
mobile navigation.

**Practical mitigation already in place:** the CSP forbids inline script and
`eval`, and the site renders no user-supplied HTML, so there is currently no
reachable injection path into these sinks. The risk is latent, not active.

**Recommended path:** upgrade to jQuery 3.7.x *together with* jQuery Migrate
3.x, then click-test every page (carousel, lightbox, mobile menu, tabs, both
calculators). This is a focused piece of work and should be its own branch.

### MEDIUM — the forms have no backend

`action="contact.html"` points at a static page. The callback and enquiry forms
therefore **do not deliver anything to the bank**. A customer can fill in their
name, mobile and email, press submit, and nothing happens. Beyond being broken,
this is a data-handling concern: once a real endpoint is added it must use
HTTPS, apply CSRF protection and rate limiting, and the privacy notice must say
how the data is stored. Until an endpoint exists, consider disabling the forms
rather than appearing to collect data.

### LOW — third-party library versions

Bootstrap 4.4.1, Owl Carousel 2.3.4, Fancybox 3.2.10, WOW 1.0.1. None are
current. They are not known to be exploitable in this static, no-user-input
context, but they should be reviewed on the same pass as the jQuery upgrade.

### INFO — content accuracy is a compliance risk, not a technical one

Interest rates on this site were sourced from another co-operative bank's
published schedule and are marked provisional. Publishing incorrect rates on a
bank website carries regulatory exposure independent of any security issue.
Confirm all figures with the branch before go-live.

---

## 4. Why COEP is not enabled

`Cross-Origin-Embedder-Policy: require-corp` blocks any cross-origin
subresource that does not explicitly opt in with a `Cross-Origin-Resource-Policy`
header. The Google Fonts stylesheet and font files **do not send that header**.
Enabling COEP today would silently break all site typography.

COOP (`same-origin`) and CORP (`same-origin`) **are** enabled — they are the
safe two-thirds of cross-origin isolation and have no such side effect.

To complete the set: download the Google Fonts files into `assets/fonts/`,
replace the `fonts.googleapis.com` `<link>` with a local `@font-face`
stylesheet, then uncomment the COEP line in your host's config. This also
removes an external dependency and a privacy leak to Google.

---

## 5. Before `security.txt` goes live

`/.well-known/security.txt` (and the legacy copy at `/security.txt`) currently
contains:

```
Contact: mailto:security@example.invalid
```

**This must be replaced with a real, monitored mailbox before the site is
published.** A `security.txt` advertising an address nobody reads is worse than
having none: it invites vulnerability reports into a black hole. Also set
`Canonical:` to the real hostname and keep `Expires:` in the future — the file
is considered stale once that date passes.

---

## 6. HSTS and preload — do this in order

HSTS tells browsers to refuse plain HTTP for the domain. Getting it wrong takes
the site offline for returning visitors, and **preload is very hard to reverse**
(removal requires a submission and can take months to propagate).

Safe rollout:

1. Serve the whole site over valid HTTPS, including every subdomain.
2. Set `max-age=300` (5 minutes). Confirm nothing breaks.
3. Raise to `max-age=86400`, then `max-age=31536000`.
4. Only once every subdomain is confirmed HTTPS-only, add `includeSubDomains`.
5. Only then add `preload` and submit at https://hstspreload.org/.

The shipped configs already contain the full
`max-age=63072000; includeSubDomains; preload` value. **Lower it for the first
deployment** and work up, rather than starting at two years.

---

## 7. Verifying after deployment

Headers cannot be tested from the local filesystem — they only exist once a real
server serves the files. After deploying:

```bash
curl -sSI https://<domain>/ | grep -iE 'strict-transport|content-security|x-frame|x-content-type|referrer-policy|permissions-policy|cross-origin'

# Directory listing must NOT return an index page:
curl -sS -o /dev/null -w '%{http_code}\n' https://<domain>/assets/js/
```

Then scan with:

* https://securityheaders.com/ — target grade A or A+
* https://www.ssllabs.com/ssltest/ — target grade A
* https://csp-evaluator.withgoogle.com/ — paste the CSP

---

## Summary

Of the eleven requested items, **ten are fully addressed in configuration** and
take effect as soon as the site is served by a host that can send headers. The
eleventh (COEP) is intentionally deferred with a documented path to enabling it.

The most significant *remaining* risk is **jQuery 1.12.4**, which needs a
tested upgrade rather than a blind one. Two items need information only the bank
can supply: a real security contact address, and the hosting platform.
