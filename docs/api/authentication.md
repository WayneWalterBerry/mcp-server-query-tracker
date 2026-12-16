# Authentication

## Observed web login

On 2026-12-16, an account-owner-authorized session was established using the
site's HTTPS web login, not a separate API login task:

1. `GET https://querytracker.net/dashboard/` establishes the browser session
   and returns a login form.
2. `POST https://querytracker.net/dashboard/index.php` submits the form as
   `application/x-www-form-urlencoded`, with `username`, `password`, `login`,
   and `tz` fields. The observed request did not submit the optional
   `remember` checkbox.
3. A subsequent HTTPS `GET /dashboard/` included a non-null `userID` in the
   page's JavaScript `user` object. The authenticated session was then used
   for JSON API requests.

The observed login POST returned HTTP 200; this alone is not proof of
successful authentication. The form's submit button is named `login`, and
the observed successful submission used an empty value. A browser normally
supplies `tz` from the form. The site sets session cookies, which must be
kept private and sent back to the same site. No session cookies or account
values are recorded here.

The slash matters operationally: `GET /dashboard` returned a redirect to
HTTP in an earlier probe, whereas `GET /dashboard/` was served over HTTPS.
Do not forward credentials or session cookies on an HTTPS-to-HTTP redirect.

## Open authentication details

The lifetime of a non-remembered session, the exact cookie requirements,
failed-login and multi-factor behavior, and whether an existing session can
be reused from another client are unverified. Login may be subject to rate
limits and upstream changes.
