# Integrated APIs: curls for Postman

Every backend API the app calls for real, as a curl you can paste into Postman (**Import → Raw text**). Each request is listed in the order the app makes them. Keep this file in step with the code: when an API is wired, add it here in the same change (see "API integration tracking" in the project `CLAUDE.md`).

**Base URL.** The curls use `{{baseUrl}}`. In Postman, create an environment with `baseUrl` set to the current dev backend:

```
https://nominated-insight-undo-jump.trycloudflare.com
```

This is a Cloudflare quick tunnel, so the host changes whenever the backend team restarts it. When it does, update `baseUrl` here, `EXPO_PUBLIC_API_BASE_URL_DEV` in `.env`, and `DEV_URL` in `scripts/generate-api.sh`.

**Values.** Replace anything in `<angle brackets>`. Tokens from one response go into the next request: save them as Postman variables (`{{activationToken}}`, `{{mfaToken}}`, `{{access}}`, `{{refresh}}`, `{{tenant}}`) or paste them in. A successful sign-in (AUTH-02, AUTH-03 or AUTH-04 with `status: "authenticated"`) returns `access`, `refresh` and `user.organization_id`: that last one is `{{tenant}}`.

**Errors.** Every failure has the same body. The app shows `detail` in a toast and puts `errors[]` under the matching field:

```json
{ "status": 400, "code": "invalid_code", "detail": "Invalid or expired code.", "errors": [], "request_id": "2b70921d123461a4" }
```

The sign-in requests (AUTH-…) need no `Tenant-Name` header or bearer token. The patient requests (`/api/v1/patient/…`) need both: `Authorization: Bearer {{access}}` and `Tenant-Name: {{tenant}}`. Without the header they answer `400 tenant_header_missing`.

| ID | Endpoint | Screen | Status |
|---|---|---|---|
| AUTH-01 | `POST /api/v1/auth/patient/activate/` | Activate your account | Wired; error paths tested against the backend |
| AUTH-02 | `POST /api/v1/auth/patient/activate/password/` | Create your password | Wired; needs a real invitation to test |
| AUTH-03 | `POST /api/v1/auth/patient/sign-in/` | Sign in | Wired; error paths tested |
| AUTH-04 | `POST /api/v1/auth/two-factor/verify/` | Check your email (2FA) | Wired; needs a real account to test |
| AUTH-05 | `POST /api/v1/auth/two-factor/code/` | Check your email: Resend code | Wired; needs a real account to test |
| AUTH-07 | `POST /api/v1/auth/forgot-password/` | Forgot your password? | Wired; tested (202) |
| AUTH-08 | `POST /api/v1/auth/reset-password/` | Set a new password | Wired; error path tested |
| AUTH-09 | `POST /api/v1/auth/logout/` | Profile: Log out | Wired; needs a real session to test |
| ONB-02 | `GET /api/v1/patient/me/` | Is this you?, Home greeting, Profile, consent | Wired; needs a real session to test |
| ONB-03 | `POST /api/v1/patient/me/confirmation/` | Is this you?: Continue | Wired; needs a real session to test |
| ME-02 | `GET /api/v1/patient/care-team/` | Profile: Your doctor and practice; medicines "call us" | Wired; needs a real session to test |

---

## First time: activate the account

### AUTH-01 Verify the invitation

Email, date of birth (`YYYY-MM-DD`; the app shows MM/DD/YYYY) and the 6-digit code from the invitation email.

```bash
curl --location '{{baseUrl}}/api/v1/auth/patient/activate/' \
--header 'Content-Type: application/json' \
--data-raw '{
  "email": "<patient email>",
  "date_of_birth": "<YYYY-MM-DD>",
  "code": "<6-digit invitation code>"
}'
```

**200, new patient:** go to AUTH-02 with the token.
```json
{ "status": "password_setup_required", "activation_token": "<token>" }
```
Any other `status` means the login already exists; the app opens Sign in.
**Errors:** `400 invalid_code` (any wrong part, on purpose), `409 patient_in_other_practice`, `429 throttled`.

### AUTH-02 Create the password

Activates the account and signs the patient in. The app then opens first-time setup ("Is this you?").

```bash
curl --location '{{baseUrl}}/api/v1/auth/patient/activate/password/' \
--header 'Content-Type: application/json' \
--data-raw '{
  "activation_token": "{{activationToken}}",
  "password": "<new password>"
}'
```

**200:** `{ "status": "authenticated", "access": "…", "refresh": "…", "user": { … } }`, or `{ "status": "mfa_required", "mfa_token": "…" }` (then AUTH-04).
**Errors:** `400 validation_error` (password rules, in `errors[]` with `field: "password"`), `401 session_expired` / `too_many_attempts` (start again at AUTH-01), `409 patient_in_other_practice`, `429 throttled`.

---

## Returning: sign in

### AUTH-03 Sign in

```bash
curl --location '{{baseUrl}}/api/v1/auth/patient/sign-in/' \
--header 'Content-Type: application/json' \
--data-raw '{
  "email": "<patient email>",
  "password": "<password>",
  "remember_me": true
}'
```

Add `"device_token": "<device_token from AUTH-04>"` to skip 2FA on a phone trusted in the last 7 days (the app sends it when it has one).

**200:** `{ "status": "mfa_required", "mfa_token": "…", "two_factor_method": "email" }`: a code was emailed, go to AUTH-04. Or `{ "status": "authenticated", "access": "…", "refresh": "…" }` with a trusted device token.
**Errors:** `401 invalid_credentials`, `403 account_deactivated` / `patient_inactive` / `patient_app_disabled`, `429 throttled`.

### AUTH-04 Verify the 2FA code

```bash
curl --location '{{baseUrl}}/api/v1/auth/two-factor/verify/' \
--header 'Content-Type: application/json' \
--data-raw '{
  "mfa_token": "{{mfaToken}}",
  "code": "<6-digit code from the email>"
}'
```

**200:** `{ "status": "authenticated", "access": "…", "refresh": "…", "device_token": "…", "user": { … } }`. The app keeps `access` and `refresh` in the Keychain / Keystore, and `device_token` for the next sign-in.
**Errors:** `400 invalid_code`, `401` (step expired or too many attempts: sign in again), `429 throttled`.

### AUTH-05 Resend the 2FA code

```bash
curl --location '{{baseUrl}}/api/v1/auth/two-factor/code/' \
--header 'Content-Type: application/json' \
--data-raw '{
  "mfa_token": "{{mfaToken}}"
}'
```

**202:** the same answer whether or not an email went out (cooldown, daily cap). The app allows a resend every 30 seconds.
**Errors:** `401 session_expired`, `429 throttled`.

---

## Forgot password

### AUTH-07 Email a reset code

`organization_id` is left out: blank means the patient app.

```bash
curl --location '{{baseUrl}}/api/v1/auth/forgot-password/' \
--header 'Content-Type: application/json' \
--data-raw '{
  "email": "<patient email>"
}'
```

**202:** `{ "detail": "If the account exists, a reset code has been sent to the email." }`, the same for any email, so it can't be used to find accounts. Also the "Resend code" on the next screen.
**Errors:** `429 throttled`.

### AUTH-08 Set the new password with the code

```bash
curl --location '{{baseUrl}}/api/v1/auth/reset-password/' \
--header 'Content-Type: application/json' \
--data-raw '{
  "email": "<patient email>",
  "code": "<6-digit code from the email>",
  "new_password": "<new password>"
}'
```

**200:** `{ "detail": "…" }`. The app returns to Sign in with "Password changed. Sign in with your new password."
**Errors:** `400 invalid_code` (wrong, used or expired code), `400 validation_error` (password rules, `field: "new_password"`), `401`, `429 throttled`.

---

## Signed in

### AUTH-09 Log out

Needs only the refresh token, so it works even after the access token expired. The app clears its stored tokens first, then makes this call.

```bash
curl --location '{{baseUrl}}/api/v1/auth/logout/' \
--header 'Content-Type: application/json' \
--data-raw '{
  "refresh": "{{refresh}}"
}'
```

**204:** no body.

---

## The patient's details

These need the access token and the practice. The app saves `user.organization_id` at sign-in and sends it as `Tenant-Name`.

### ONB-02 Who the patient is

Loaded once after sign-in. "Is this you?", the Home greeting and initials, the Profile card and the consent screen all show it.

```bash
curl --location '{{baseUrl}}/api/v1/patient/me/' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}'
```

**200:**

```json
{
  "first_name": "<first>", "middle_name": "", "last_name": "<last>", "preferred_name": "<preferred>",
  "sex_at_birth": "female", "date_of_birth": "1981-03-14", "age": 45,
  "mobile_phone": "+16195550143", "email": "<patient email>",
  "address": { "line1": "<street>", "line2": "", "city": "<city>", "state": "CA", "zip_code": "<zip>" },
  "practice": { "name": "<practice name>" },
  "details_confirmed_at": null
}
```

**Errors:** `400 tenant_header_missing`, `401` (missing or expired token).

### ONB-03 Confirm "Is this you?"

The **Continue** button. No body.

```bash
curl --location --request POST '{{baseUrl}}/api/v1/patient/me/confirmation/' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}'
```

**200:** `{ "details_confirmed_at": "2026-12-10T09:30:00Z" }`. The app moves on to the consent screen.
**Errors:** `400 tenant_header_missing`, `401`.

### ME-02 Doctor and practice

Profile → **Your doctor and practice** (Call dials `location.phone`), and the "call us" line when a medicine's side effect is reported.

```bash
curl --location '{{baseUrl}}/api/v1/patient/care-team/' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}'
```

**200:**

```json
{
  "physician": { "name": "<name>, MD", "role": "Physician" },
  "practice": { "name": "<practice name>" },
  "location": { "name": "<location name>", "phone": "+16195550100" }
}
```

**Errors:** `400 tenant_header_missing`, `401`.

### Looking up the practice (only for an older session)

A session signed in before the app saved the practice looks it up once here (`practice.organization_id`). Needs only the token.

```bash
curl --location '{{baseUrl}}/api/v1/user/profile/' \
--header 'Authorization: Bearer {{access}}'
```
