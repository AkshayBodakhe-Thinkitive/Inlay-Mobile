# Integrated APIs: curls for Postman

Every backend API the app calls for real, as a curl you can paste into Postman (**Import → Raw text**). Each request is listed in the order the app makes them. Keep this file in step with the code: when an API is wired, add it here in the same change (see "API integration tracking" in the project `CLAUDE.md`).

**Base URL.** The curls use `{{baseUrl}}`. In Postman, create an environment with `baseUrl` set to the current dev backend:

```
https://analyst-prices-courier-cookbook.trycloudflare.com
```

This is a Cloudflare quick tunnel, so the host changes whenever the backend team restarts it. When it does, update `baseUrl` here, `EXPO_PUBLIC_API_BASE_URL_DEV` in `.env`, and `DEV_URL` in `scripts/generate-api.sh`.

**Values.** Replace anything in `<angle brackets>`. Tokens from one response go into the next request: save them as Postman variables (`{{activationToken}}`, `{{mfaToken}}`, `{{access}}`, `{{refresh}}`, `{{tenant}}`) or paste them in. A successful sign-in (AUTH-02, AUTH-03 or AUTH-04 with `status: "authenticated"`) returns `access`, `refresh` and `user.organization_id`: that last one is `{{tenant}}`.

**Errors.** Every failure has the same body. The app shows `detail` in a toast and puts `errors[]` under the matching field:

```json
{ "status": 400, "code": "invalid_code", "detail": "Invalid or expired code.", "errors": [], "request_id": "2b70921d123461a4" }
```

The sign-in requests (AUTH-…) need no `Tenant-Name` header or bearer token. The patient requests (`/api/v1/patient/…`) need both: `Authorization: Bearer {{access}}` and `Tenant-Name: {{tenant}}`. Without the header they answer `400 tenant_header_missing`. Until the current legal documents are accepted (ONB-06) they answer `403 consent_required`, except the consent calls, "Is this you?" and push devices.

**Where to go after a sign-in.** Every signed-in answer (AUTH-01, AUTH-02, AUTH-04) and ONB-01 carry `onboarding` and `pending_consents`. `onboarding.done: false` → the setup screen for `onboarding.step`; done with `pending_consents` → the consent screen only, then Home; done with nothing pending → Home.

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
| ONB-01 | `GET /api/v1/user/profile/` | App start: where setup left off | Wired; needs a real session to test |
| ONB-05 | `GET /api/v1/patient/consents/pending/` | Consent: the checkboxes | Wired; needs a real session to test |
| ONB-06 | `POST /api/v1/patient/consents/` | Consent: Agree and continue | Wired; needs a real session to test |
| ONB-07 | `GET /api/v1/patient/ehr/systems/` | Connect your health records | Integrated; tested by the developer (2026-12-14) |
| ONB-15 | `GET /api/v1/patient/ehr/connections/` | Connect your health records: connected cards | Integrated; tested by the developer (2026-12-14) |
| ONB-11 | `GET /api/v1/patient/ehr/systems/{id}/hospitals/` | Find your hospital | Integrated; tested by the developer (2026-12-14) |
| ONB-08 | `POST /api/v1/patient/ehr/connections/` | Find your hospital: pick one | Integrated; tested by the developer (2026-12-14) |
| ONB-13 | `GET /api/v1/patient/ehr/connections/{id}/` | Connect popup: waiting | Integrated; tested by the developer (2026-12-14) |
| ONB-14 | `POST /api/v1/patient/ehr/connections/{id}/login/` | Connect popup: Try again | Integrated; tested by the developer (2026-12-14) |
| ONB-16 | `GET /api/v1/patient/communication-consent/` | Updates about your care: saved ticks | Integrated; tested by the developer (2026-12-14) |
| ONB-04 | `GET /api/v1/patient/legal-documents/{kind}/` | Updates about your care: Messaging terms | Integrated; tested by the developer (2026-12-14) |
| ONB-09 | `POST /api/v1/patient/communication-consent/` | Updates about your care: Agree and continue | Integrated; tested by the developer (2026-12-14) |
| ONB-10 | `GET /api/v1/patient/ehr/record-sync/` | Building your record / Your record is ready | Integrated; tested by the developer (2026-12-14) |
| ME-02 | `GET /api/v1/patient/care-team/` | Profile: Your doctor and practice; medicines "call us" | Wired; needs a real session to test |
| AUTH-10 | `POST /api/v1/auth/change-password/` | Profile: Change password | Wired 2026-12-14; not tested with a real session |
| NOT-01 | `GET /api/v1/patient/notifications/` | Notifications; the bell count on Home | Integrated; tested by the developer (2026-12-15) |
| NOT-02 | `POST /api/v1/patient/notifications/{id}/read/` | Notifications: tapping a card | Integrated; tested by the developer (2026-12-15) |
| NOT-03 | `POST /api/v1/patient/notifications/read-all/` | Notifications: Mark all read | Integrated; tested by the developer (2026-12-15) |
| ME-03 | `GET /api/v1/patient/ehr/connections/` (as ONB-15) | Access: Health records; Profile: connected count | Wired 2026-12-14; not tested with a real session |
| (photo) | `photo_url` on `GET /api/v1/user/profile/` (as ONB-01) | Home header and Profile: the photo | Integrated; tested by the developer (2026-12-15) |
| HOME-01 | `GET /api/v1/patient/home/` | Home: Upcoming, New in your record, Your medicines | Integrated 2026-12-17 (`USE_MOCK_RECORD` off); tested against the dev backend |
| REC-02 | `GET /api/v1/patient/biomarkers/` | Record → Biomarkers | Integrated 2026-12-17; tested against the dev backend |
| REC-03 | `GET /api/v1/patient/biomarkers/{id}/` | Biomarker page | Integrated 2026-12-17; tested against the dev backend |
| REC-05 | `GET /api/v1/patient/record/categories/` | Record: the section chips | Integrated 2026-12-17; tested against the dev backend |
| REC-06 | `GET /api/v1/patient/record/items/?kind=` | Record: a section's list | Integrated 2026-12-17; tested against the dev backend |
| REC-07 | `GET /api/v1/patient/record/items/{kind}/{id}/` | Record item details (also Home's outside visits, the timeline) | Integrated 2026-12-17; tested against the dev backend |
| REC-08 | `GET /api/v1/patient/record/timeline/` | Timeline | Integrated 2026-12-17; tested against the dev backend |
| MED-01 | `GET /api/v1/patient/medications/` | Record → Medicines, Your medicines | Integrated 2026-12-17; tested against the dev backend |
| MED-02 | `GET /api/v1/patient/medications/{id}/` | Medicine details | Integrated 2026-12-17; tested against the dev backend |
| MED-03 | `POST /api/v1/patient/medications/{id}/answer/` | Your medicines and Medicine details: the answer | Integrated 2026-12-17; tested against the dev backend |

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
**200, an existing Inlay login** (e.g. from another practice): signed in at once, with the same body as AUTH-02 (`access`, `refresh`, `user`, `pending_consents`, `onboarding`). The app keeps the tokens and opens where `onboarding` says.
**Errors:** `400 invalid_code` (any wrong part, on purpose), `409 patient_in_other_practice`, `429 throttled`.

### AUTH-02 Create the password

Activates the account and signs the patient in, with no email code (the invitation code proved the email). The app then opens the setup step from `onboarding.step` ("Is this you?" for a new patient).

```bash
curl --location '{{baseUrl}}/api/v1/auth/patient/activate/password/' \
--header 'Content-Type: application/json' \
--data-raw '{
  "activation_token": "{{activationToken}}",
  "password": "<new password>"
}'
```

**200:**
```json
{
  "status": "authenticated", "access": "<access>", "refresh": "<refresh>",
  "user": { "id": "<user id>", "email": "<patient email>", "organization_id": "<organization id>" },
  "pending_consents": [],
  "onboarding": { "step": "confirm_details", "done": false, "steps": [{ "code": "confirm_details", "done": false }] }
}
```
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

Patients never get a "trust this device" option: the app sends no `device_token`, and a code is emailed at every password sign-in.

**200:** `{ "status": "mfa_required", "mfa_token": "…", "two_factor_method": "email" }`: a code was emailed, go to AUTH-04.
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

**200:** `{ "status": "authenticated", "access": "…", "refresh": "…", "user": { … }, "pending_consents": [ … ], "onboarding": { … } }`. The app keeps `access`, `refresh` and `user.organization_id` in the Keychain / Keystore, then opens the setup step, the consent screen or Home (see "Where to go after a sign-in").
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

### AUTH-10 Change password

Profile → Change password. Needs the access token, although the schema lists no security (it answers `401 not_authenticated` without one). The answer is a fresh session: the app keeps the new tokens, so the phone stays signed in.

```bash
curl --location '{{baseUrl}}/api/v1/auth/change-password/' \
--header 'Authorization: Bearer {{access}}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "current_password": "<current password>",
  "new_password": "<new password>"
}'
```

**200:** `{ "access": "eyJhbGciOi...", "refresh": "eyJhbGciOi..." }`.
**Errors:** `wrong_password` (shown under Current password), `same_password` (under New password), `400 validation_error` with `errors[].field: "new_password"` (a password rule), `401 not_authenticated`.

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

### ONB-01 Where setup left off (and the practice)

Called on every cold start while signed in, to open the right screen: the same `onboarding` and `pending_consents` as the sign-in answer. A session signed in before the app saved the practice also reads `practice.organization_id` here once. Needs only the token.

```bash
curl --location '{{baseUrl}}/api/v1/user/profile/' \
--header 'Authorization: Bearer {{access}}'
```

**200 (the parts the app reads):**

```json
{
  "practice": { "organization_id": "<organization id>", "name": "<practice name>" },
  "pending_consents": [{ "id": "<document id>", "kind": "privacy_policy", "title": "Privacy Policy", "version": 3, "updated": true }],
  "onboarding": {
    "step": "connect_records", "done": false,
    "steps": [
      { "code": "confirm_details", "done": true }, { "code": "consent", "done": true },
      { "code": "connect_records", "done": false }, { "code": "care_updates", "done": false },
      { "code": "building_record", "done": false }
    ]
  }
}
```

**Errors:** `401 token_not_valid` (the app refreshes once, then shows Session expired).

The same answer's `photo_url` is the patient's photo on Home and Profile: a signed link valid for 15 minutes, `null` when there's none. The app shows initials when it's null or the link has expired.

---

## First-time setup: consent

### ONB-05 Documents to accept

One item per checkbox, in screen order, each with its full text. After setup, only documents with a new version (`updated: true` → "We updated our privacy policy").

```bash
curl --location '{{baseUrl}}/api/v1/patient/consents/pending/' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}'
```

**200:**

```json
[
  {
    "id": "<document id>", "kind": "ehr_authorization", "version": 2, "title": "Health Records Authorization",
    "body": "<full text>", "checkbox_text": "<words next to the box>", "body_hash": "<hash>", "updated": false
  }
]
```

**Errors:** `400 tenant_header_missing`, `401`.

### ONB-06 Accept the documents

**Agree and continue**, once every box is ticked. Sends back exactly the versions shown.

```bash
curl --location '{{baseUrl}}/api/v1/patient/consents/' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "documents": [{ "id": "<document id>", "body_hash": "<hash>" }],
  "device": { "platform": "ios", "model": "<phone model>", "os_version": "<iOS 18.2>", "app_version": "<1.0.0>" }
}'
```

**201:** `{ "accepted": [ … ], "pending_consents": [], "onboarding": { … } }`. The app moves on to Connect your health records (or back to Home after a document update).
**Errors:** `409 consent_outdated` (a newer version was published while the screen was open: the app reloads ONB-05 and asks again), `400`, `401`.

---

## First-time setup: connect health records

### ONB-07 Record systems

```bash
curl --location '{{baseUrl}}/api/v1/patient/ehr/systems/' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}'
```

**200:** `[{ "id": "<system id>", "ehr": "epic", "name": "Epic MyChart" }]` (Epic only today).
**Errors:** `503 ehr_unavailable` / `ehr_not_ready`.

### ONB-15 The patient's connections

Loaded with ONB-07: a system with a connected hospital shows a green dot and `last_synced_at`.

```bash
curl --location '{{baseUrl}}/api/v1/patient/ehr/connections/' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}'
```

**200:**

```json
[
  {
    "id": "<connection id>", "system": { "id": "<system id>", "ehr": "epic", "name": "Epic MyChart" },
    "hospital_name": "<hospital>", "status": "connected", "error_code": null,
    "connected_at": "2026-12-04T10:24:00Z", "last_synced_at": "2026-12-05T00:05:00Z",
    "sync": { "status": "done", "records_received": 168, "started_at": "…", "finished_at": "…" }
  }
]
```

### ONB-11 Find a hospital

**Connect** opens the hospital search; the app searches 300 ms after typing stops.

```bash
curl --location '{{baseUrl}}/api/v1/patient/ehr/systems/<system id>/hospitals/?search=<text>&limit=20' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}'
```

**200:** `{ "items": [{ "id": "<hospital id>", "name": "<hospital>", "city": "<city>", "state": "CA", "logo_url": "", "already_connected": false }], "has_more": false }`. `already_connected: true` shows as Connected and can't be picked.
**Errors:** `503 ehr_unavailable` / `ehr_not_ready`, `429` (too many tries).

### ONB-08 Connect a hospital

Picking a hospital. The app opens `login_url` in the system browser (not a web view); the link is valid 15 minutes.

```bash
curl --location '{{baseUrl}}/api/v1/patient/ehr/connections/' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "system_id": "<system id>",
  "hospital_id": "<hospital id>"
}'
```

**201:** `{ "connection": { "id": "<connection id>", "status": "pending", … }, "login_url": "https://…" }`.
**Errors:** `409 already_connected` (`meta.connection_id`: the app reads that connection and shows it connected), `503 ehr_unavailable` / `ehr_not_ready`, `429` (10 login links a minute).

### ONB-13 A connection's status

Polled every 2.5 s for up to 2 minutes, once the patient is back from the browser.

```bash
curl --location '{{baseUrl}}/api/v1/patient/ehr/connections/<connection id>/' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}'
```

**200:** the connection (as in ONB-15). `pending`: keep polling. `connected`: done. `error` with `error_code`: `login_cancelled`, `link_expired`, `login_failed` / `code_rejected` / `patient_missing`, `different_patient`, `ehr_account_in_use`, `ehr_unavailable` / `ehr_error`, `too_many_attempts`.

### ONB-14 A new login link (Try again / Reconnect)

No body.

```bash
curl --location --request POST '{{baseUrl}}/api/v1/patient/ehr/connections/<connection id>/login/' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}'
```

**200:** `{ "connection": { … }, "login_url": "https://…" }` (same flow as ONB-08).
**Errors:** `409 already_connected` (it is connected: move on), `503`, `429`.

---

## First-time setup: updates about your care

### ONB-16 Saved choices

```bash
curl --location '{{baseUrl}}/api/v1/patient/communication-consent/' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}'
```

**200:** `{ "texts": true, "calls": false, "emails": true, "saved_at": "…" }`, or `null` before the first answer.

### ONB-04 The messaging terms

The **Messaging terms** link, and the reference sent with a yes to texts.

```bash
curl --location '{{baseUrl}}/api/v1/patient/legal-documents/messaging_terms/' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}'
```

**200:** one document, shaped like an ONB-05 item (`id`, `body`, `body_hash`, …).
**Errors:** `404 not_found`.

### ONB-09 Save the choices

**Agree and continue**. `messaging_terms` is required when `texts` is true.

```bash
curl --location '{{baseUrl}}/api/v1/patient/communication-consent/' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "texts": true,
  "calls": false,
  "emails": true,
  "messaging_terms": { "id": "<messaging terms id>", "body_hash": "<hash>" },
  "device": { "platform": "ios", "model": "<phone model>", "os_version": "<iOS 18.2>", "app_version": "<1.0.0>" }
}'
```

**201:** `{ "texts": true, "calls": false, "emails": true, "saved_at": "…" }`.
**Errors:** `400 validation_error` (e.g. texts on without `messaging_terms`), `409 consent_outdated` (newer messaging terms).

---

## First-time setup: building the record

### ONB-10 Record build

Polled every 4 s while "Building your record" is open and `status` is `running`.

```bash
curl --location '{{baseUrl}}/api/v1/patient/ehr/record-sync/' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}'
```

**200:**

```json
{
  "status": "running", "records_total": 16, "hospitals_connected": 1,
  "groups": { "lab_results": 2, "vitals": 243, "visits": 5, "medications": 1, "conditions": 7, "allergies": 1, "imaging": 1, "other": 5 },
  "connections": [{ "id": "<connection id>", "hospital_name": "<hospital>", "status": "connected", "sync_status": "running", "records_received": 16 }]
}
```

`done` → "Your record is ready" with the groups. `failed` → "We couldn't get your records yet. We'll keep trying." `not_connected` → no hospital connected.

---

## Notifications

### NOT-01 The notifications feed

Notifications (the cards, grouped by day) and the bell on Home (`unread_count`). The app loads the first page.

```bash
curl --location '{{baseUrl}}/api/v1/patient/notifications/' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}'
```

**200:**

```json
{
  "count": 12, "next": null, "previous": null, "unread_count": 5,
  "results": [
    {
      "id": "<notification id>", "category": "tests", "title": "<title>", "body": "<body>",
      "target_type": "<target type>", "target_id": "<target id>",
      "created_at": "2026-12-04T08:30:00Z", "read_at": null
    }
  ]
}
```

**Errors:** `400 tenant_header_missing`, `401 token_not_valid`.

### NOT-02 Mark one read

Tapping a card, before opening what it's about.

```bash
curl --location --request POST '{{baseUrl}}/api/v1/patient/notifications/<notification id>/read/' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}'
```

**200:** the notification, with `read_at` set. **Errors:** `404 not_found`.

### NOT-03 Mark all read

**Mark all read** on Notifications; clears the bell.

```bash
curl --location --request POST '{{baseUrl}}/api/v1/patient/notifications/read-all/' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}'
```

**200:** `{ "updated": 5 }`.

### ME-03 Connected record systems (Access)

Access → Health records and the connected count on Profile use the same call as ONB-15 (above): each connection's `hospital_name`, `system.name`, `status` and `last_synced_at`.

## Home, Record and medicines

Wired 2026-12-17 behind `EXPO_PUBLIC_USE_MOCK_RECORD` (missing: follows `EXPO_PUBLIC_USE_MOCK_AUTH`). The lists are **paged**: `?page=` and `?page_size=` (default 15, max 100), with `{ count, next, previous, results }`; Swagger wrongly shows them as plain arrays. Missing text is `""`, decimals are strings, a `date` is a calendar day to show as is. `outside_clinic`, `outside_visits` and `records_differ` are `null` until the practice's own health system is set up.

### HOME-01 Home cards

Home: Upcoming, New in your record (outside visits), Your medicines and the supplements line.

```bash
curl --location '{{baseUrl}}/api/v1/patient/home/' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}'
```

**200:**

```json
{
  "upcoming": {
    "id": "<appointment id>", "title": "Annual physical", "type": "Physical",
    "start_at": "2026-12-22T17:30:00Z", "utc_offset": "-08:00",
    "provider_name": "<provider>", "location_name": "<location>"
  },
  "outside_visits": [ { "id": "<visit id>", "title": "Urgent care visit", "date": "2026-12-05", "source_name": "<health system>" } ],
  "medicines": { "items": [], "active_count": 4, "action_needed_count": 1 },
  "supplements": ["Vitamin D"]
}
```

`medicines.items` has the MED-01 shape. **Errors:** `400 tenant_header_missing`, `401 token_not_valid`, `403 consent_required`.

### REC-02 Biomarkers

```bash
curl --location '{{baseUrl}}/api/v1/patient/biomarkers/' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}'
```

Optional query: `category` (`cardiometabolic`, `lipids`, `hormones`, `thyroid`, `inflammation`, `liver`, `kidney`, `blood_count`, `nutrients`) and `watch=true`. Not paged.

**200:**

```json
{
  "score": { "value": 60, "graded": 4, "in_range": 1, "borderline": 1, "out_of_range": 2, "history": [] },
  "counts": { "total": 5, "to_watch": 3, "in_range": 1, "borderline": 1, "out_of_range": 2 },
  "categories": [ { "value": "lipids", "label": "Lipids", "score": 33, "count": 3 } ],
  "biomarkers": [
    {
      "id": "<biomarker id>", "code": "ldl_c", "name": "LDL cholesterol", "category": "lipids", "unit": "mg/dL",
      "latest": { "value": "162.00", "collected_at": "2026-08-14T10:00:00Z", "status": "out_of_range", "not_graded_reason": "",
                  "lab_flag": "above", "needs_review": false, "original_value": "162.00", "original_unit": "mg/dL",
                  "source_name": "Sample Lab", "source_type": "lab" },
      "previous": { "...": "same shape as latest" },
      "recent": [ "up to 6 results like latest, newest first" ],
      "target": { "low": null, "high": "100.00", "source": "optimal" },
      "lab_range": { "low": null, "high": "129.00" },
      "movement": "rising", "meaning": "away", "watch_rank": 1, "count": 3
    }
  ]
}
```

A result's `status` is `""` when it couldn't be graded. **Errors:** `400 tenant_header_missing`, `401 token_not_valid`, `403 consent_required`.

### REC-03 One biomarker

```bash
curl --location '{{baseUrl}}/api/v1/patient/biomarkers/<biomarker id>/' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}'
```

**200:** a REC-02 biomarker plus `patient_description`, `optimal_range`, `physician_range`, `first` and `points` (every result, newest first, at most 200). **Errors:** `404 not_found`.

### REC-05 Record sections

```bash
curl --location '{{baseUrl}}/api/v1/patient/record/categories/' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}'
```

**200:** `{ "categories": [ { "key": "biomarkers", "label": "Biomarkers", "count": 24 }, … ] }`: all six (`biomarkers`, `tests`, `medicines`, `conditions`, `visits`, `allergies`), in display order.

### REC-06 A section's items

`kind` is `tests`, `conditions`, `visits` or `allergies` (required). The app asks for 100 a page and follows `next`.

```bash
curl --location '{{baseUrl}}/api/v1/patient/record/items/?kind=tests&page=1&page_size=100' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}'
```

**200:**

```json
{
  "count": 1, "next": null, "previous": null,
  "results": [
    { "id": "<item id>", "kind": "lab_report", "title": "Lipid panel", "meta": "<lab>", "date": "2026-11-30",
      "source_name": "<health system>", "outside_clinic": false }
  ]
}
```

A row's `kind` (`lab_report`, `imaging_report`, `condition`, `visit`, `allergy`) is what REC-07 takes.

### REC-07 One record item

```bash
curl --location '{{baseUrl}}/api/v1/patient/record/items/lab_report/<item id>/' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}'
```

**200:**

```json
{
  "id": "<item id>", "kind": "lab_report", "title": "Lipid panel", "date": "2026-11-30", "outside_clinic": false, "text": "",
  "facts": [ { "key": "collected", "label": "Collected", "value": "2026-11-30", "value_type": "date" } ],
  "results": [
    { "name": "LDL cholesterol", "value": "162", "value_text": "", "unit": "mg/dL", "normal_range": "0-99",
      "flag_name": "High", "status": "out_of_range", "biomarker_id": "<biomarker id>" }
  ],
  "source": { "name": "<health system>", "last_updated": "2026-12-01T09:00:00Z" }
}
```

**Errors:** `404 not_found` (not this patient's, or doesn't exist).

### REC-08 Timeline

`kind` (optional): `labs`, `vitals`, `medicines`, `imaging` or `visits`.

```bash
curl --location '{{baseUrl}}/api/v1/patient/record/timeline/?page=1&page_size=100' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}'
```

**200:**

```json
{
  "count": 1, "next": null, "previous": null,
  "results": [
    {
      "id": "<item id>", "kind": "labs", "date": "2026-11-30", "title": "Lipid panel", "detail": "<lab>",
      "source_name": "<health system>", "outside_clinic": false,
      "readings": [ { "name": "LDL cholesterol", "value": "162", "unit": "mg/dL", "status": "out_of_range", "biomarker_id": "<biomarker id>" } ],
      "opens": { "kind": "lab_report", "id": "<item id>" }
    }
  ]
}
```

`opens`: `null` for vitals; `kind: "medicine"` → MED-02; any other kind → REC-07.

### MED-01 Medicines and supplements

`status` (optional): `action_needed`, `active` or `past`. `kind` (optional): `medicine` or `supplement`. The app loads all and splits them into its chips.

```bash
curl --location '{{baseUrl}}/api/v1/patient/medications/?page=1&page_size=100' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}'
```

**200:**

```json
{
  "count": 1, "next": null, "previous": null,
  "counts": { "action_needed": 1, "active": 4, "past": 2 },
  "results": [
    {
      "id": "<medication id>", "kind": "medicine", "name": "Atorvastatin 20 mg tablet", "is_current": true,
      "dose": "20", "dose_unit": "mg", "dose_text": "", "frequency": "Once daily", "prescriber_name": "<prescriber>",
      "records_differ": true, "difference": "dose_or_frequency", "needs_answer": true, "answer": null,
      "versions": [
        { "id": "<medication id>", "origin": "your_clinic", "source_name": "<clinic>", "name": "Atorvastatin 20 mg tablet",
          "is_current": true, "dose": "20", "dose_unit": "mg", "dose_text": "", "frequency": "Once daily",
          "instructions": "", "prescriber_name": "<prescriber>", "date": "2026-10-01", "end_date": null, "stop_reason": "", "notes": [] }
      ]
    }
  ]
}
```

### MED-02 One medicine

```bash
curl --location '{{baseUrl}}/api/v1/patient/medications/<medication id>/' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}'
```

**200:** one MED-01 item. **Errors:** `404 not_found`.

### MED-03 How the patient takes it

`detail` only with `differently` (required then); `stopped_reason` only with `stopped` (required then: `doctor_told_me`, `ran_out`, `side_effect`, `other`); `note` always optional. Anything else is a 400.

```bash
curl --location '{{baseUrl}}/api/v1/patient/medications/<medication id>/answer/' \
--header 'Authorization: Bearer {{access}}' \
--header 'Tenant-Name: {{tenant}}' \
--header 'Content-Type: application/json' \
--data '{ "answer": "stopped", "stopped_reason": "side_effect", "note": "Felt dizzy" }'
```

**201:** `{ "answered_at": "2026-12-17T10:00:00Z" }`. **Errors:** `400 validation_error`, `404 not_found`.
