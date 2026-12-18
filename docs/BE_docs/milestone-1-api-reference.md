# Milestone 1: API reference for the backend team

What the Inlay Health mobile app needs from the backend for Milestone 1: **55 endpoints** covering the 31 Milestone 1 stories. Written 2026-12-04. It is a **proposal from the app side**: the backend team confirms or changes each endpoint, and the app adapts.

Related files:

- [screens/milestone-1-api-integration.html](screens/milestone-1-api-integration.html): each screen next to the APIs it needs, with the expected response, and the integration status of each. Open it in a browser.
- [../JIRA/milestone-1-mobile-tickets.md](../JIRA/milestone-1-mobile-tickets.md): the Milestone 1 stories.
- [../JIRA/milestone-1-progress.md](../JIRA/milestone-1-progress.md): static UI and backend progress per story.
- [../app-spec/](../app-spec/README.md): the product spec each screen comes from.

## Contents

1. How the app talks to the API
2. Conventions
3. API index
4. Stories to APIs
5. Endpoints
6. Changes the app will make
7. Open questions
8. Not in this milestone

## 1. How the app talks to the API

- One HTTP client (axios) with a base URL per environment: **dev, qa, uat, production** (`EXPO_PUBLIC_API_BASE_URL_*`). Paths below are appended to it.
- JSON in and out (`Content-Type: application/json`). Timeout 10 seconds.
- Today the app runs on **mock data** (`EXPO_PUBLIC_USE_MOCK=true`). Each service function checks that flag first. Switching it off sends the calls in this document.
- Every call except the public ones carries `Authorization: Bearer <accessToken>`.

## 2. Conventions

### Errors

Every error uses the same body. The app maps `code` to its own patient-friendly wording, so `message` is for logs and support.

```json
{
  "error": {
    "code": "ACTIVATION_FAILED",
    "message": "Could not verify the details.",
    "fields": {
      "code": "Enter all six digits."
    },
    "requestId": "req_8d1f"
  }
}
```

| Status | Meaning |
|---|---|
| 400 | Malformed request. |
| 401 | No or expired access token (`UNAUTHENTICATED`), or the session ended (`SESSION_EXPIRED`). |
| 403 | Signed in but not allowed. |
| 404 | `NOT_FOUND`. |
| 409 | The request conflicts with the current state. |
| 410 | A one-time thing has expired. |
| 422 | A field failed validation. List them in `error.fields`. |
| 423 | Account locked. |
| 429 | Rate limited. Send `Retry-After`. |
| 5xx | Server problem. The app shows "Something went wrong" and offers a retry. |

### Authentication and sessions

- **Access token:** short-lived (proposed 15 minutes). **Refresh token:** rotating, one per device (proposed 30 days).
- The session also ends after **15 minutes with no authenticated call** (spec). The app shows "Session expired" and opens Sign in.
- Passwords: at least 12 characters with upper and lower case letters, a number and a symbol. Never log a password or a code.

### Data

- Dates are ISO 8601: date only as `YYYY-MM-DD`, moments in UTC as `2026-12-04T10:20:00Z`.
- Ids are opaque strings.
- Lists are cursor-paged: `?limit=30&cursor=...` and the response has `nextCursor` (null on the last page).
- Write calls that create something may be sent twice by a flaky network, so accept an `Idempotency-Key` header and return the first result for a repeat.
- English (US) only. Weights and lengths in US units for now.

### Privacy and compliance

- This is protected health information. Use HTTPS only, encrypt at rest, and keep an **audit log** of who read or changed what (HIPAA).
- A push, text or email must **never** carry a health detail. Send a generic line ("Your record is ready") and let the app load the detail after sign-in.
- Consent is a stored, versioned record: which text, which version, when, from which device.

## 3. API index

| ID | Method | Path | What it does | Stories (INLAY-) |
|---|---|---|---|---|
| [INV-01](#inv-01--post-apiinternalinvitations) | POST | `/api/internal/invitations` | Invite a patient (backend only) | 368, 369, 371 |
| [AUTH-01](#auth-01--post-apiv1authpatientactivate) | POST | `/api/v1/auth/patient/activate/` | Verify the invitation code | 370, 372 |
| [AUTH-02](#auth-02--post-apiv1authpatientactivatepassword) | POST | `/api/v1/auth/patient/activate/password/` | Set the password and activate the account | 374 |
| [AUTH-03](#auth-03--post-apiv1authpatientsign-in) | POST | `/api/v1/auth/patient/sign-in/` | Sign in | 373 |
| [AUTH-04](#auth-04--post-apiv1authtwo-factorverify) | POST | `/api/v1/auth/two-factor/verify/` | Verify the 2FA code | 373 |
| [AUTH-05](#auth-05--post-apiv1authtwo-factorcode) | POST | `/api/v1/auth/two-factor/code/` | Send a new 2FA code | 373 |
| [AUTH-06](#auth-06--post-apiv1authtokenrefresh) | POST | `/api/v1/auth/token/refresh/` | Refresh the session | 373 |
| [AUTH-07](#auth-07--post-apiv1authforgot-password) | POST | `/api/v1/auth/forgot-password/` | Start a password reset | 377 |
| [AUTH-08](#auth-08--post-apiv1authreset-password) | POST | `/api/v1/auth/reset-password/` | Set a new password with the reset code | 377 |
| [AUTH-09](#auth-09--post-apiv1authlogout) | POST | `/api/v1/auth/logout/` | Log out | 378 |
| [AUTH-10](#auth-10--post-apiv1authchange-password) | POST | `/api/v1/auth/change-password/` | Change password | 482 |
| [ONB-01](#onb-01--get-apiv1userprofile) | GET | `/api/v1/user/profile/` | Where setup left off | 375, 379 |
| [ONB-02](#onb-02--get-apiv1patientme) | GET | `/api/v1/patient/me/` | The patient's details | 372, 375 |
| [ONB-03](#onb-03--post-apiv1patientmeconfirmation) | POST | `/api/v1/patient/me/confirmation/` | Confirm "Is this you?" | 372, 375 |
| [ONB-04](#onb-04--get-apiv1patientlegal-documentskind) | GET | `/api/v1/patient/legal-documents/{kind}/` | A legal document | 410 |
| [ONB-05](#onb-05--get-apiv1patientconsentspending) | GET | `/api/v1/patient/consents/pending/` | Documents to accept | 379 |
| [ONB-06](#onb-06--post-apiv1patientconsents) | POST | `/api/v1/patient/consents/` | Accept the legal documents | 379, 380 |
| [ONB-07](#onb-07--get-apiv1patientehrsystems) | GET | `/api/v1/patient/ehr/systems/` | Record systems | 375 |
| [ONB-08](#onb-08--post-apiv1patientehrconnections) | POST | `/api/v1/patient/ehr/connections/` | Connect a hospital | 375 |
| [ONB-09](#onb-09--post-apiv1patientcommunication-consent) | POST | `/api/v1/patient/communication-consent/` | Contact choices | 410, 375 |
| [ONB-10](#onb-10--get-apiv1patientehrrecord-sync) | GET | `/api/v1/patient/ehr/record-sync/` | Building the record | 376 |
| [ONB-11](#onb-11--get-apiv1patientehrsystemssystem_idhospitals) | GET | `/api/v1/patient/ehr/systems/{system_id}/hospitals/` | Find a hospital | 375 |
| [ONB-12](#onb-12--post-apionboardingwhat-matters) | POST | `/api/onboarding/what-matters` | What matters most | 671 |
| [ONB-13](#onb-13--get-apiv1patientehrconnectionsconnection_id) | GET | `/api/v1/patient/ehr/connections/{connection_id}/` | A connection's status | 375 |
| [ONB-14](#onb-14--post-apiv1patientehrconnectionsconnection_idlogin) | POST | `/api/v1/patient/ehr/connections/{connection_id}/login/` | A new login link | 375, 483 |
| [ONB-15](#onb-15--get-apiv1patientehrconnections) | GET | `/api/v1/patient/ehr/connections/` | The patient's connections | 375, 483 |
| [ONB-16](#onb-16--get-apiv1patientcommunication-consent) | GET | `/api/v1/patient/communication-consent/` | Saved contact choices | 410 |
| [CON-01](#con-01--get-apimeconsent) | GET | `/api/me/consent` | Sharing status | 380, 483 |
| [CON-02](#con-02--post-apimeconsentwithdraw) | POST | `/api/me/consent/withdraw` | Withdraw consent | 380 |
| [ME-01](#me-01--get-apime) | GET | `/api/me` | The patient's account state | 422, 423, 483 |
| [ME-02](#me-02--get-apiv1patientcare-team) | GET | `/api/v1/patient/care-team/` | Doctor and practice | 484 |
| [ME-03](#me-03--get-apiv1patientehrconnections) | GET | `/api/v1/patient/ehr/connections/` | Connected sources | 483 |
| [ME-04](#me-04--post-apimerecord-export) | POST | `/api/me/record-export` | Download my record | 483 |
| [HOME-01](#home-01--get-apiv1patienthome) | GET | `/api/v1/patient/home/` | Home cards | 422, 427, 428, 429 |
| [APPT-01](#appt-01--get-apiv1patientappointments) | GET | `/api/v1/patient/appointments/` | Appointments | 427 |
| [APPT-02](#appt-02--get-apiv1patientappointmentsid) | GET | `/api/v1/patient/appointments/{id}/` | One appointment | 427 |
| [NOT-01](#not-01--get-apiv1patientnotifications) | GET | `/api/v1/patient/notifications/` | Notifications feed | 429, 422 |
| [NOT-02](#not-02--post-apiv1patientnotificationsnotification_idread) | POST | `/api/v1/patient/notifications/{notification_id}/read/` | Mark one read | 429 |
| [NOT-03](#not-03--post-apiv1patientnotificationsread-all) | POST | `/api/v1/patient/notifications/read-all/` | Mark all read | 429 |
| [NOT-04](#not-04--post-apimepush-tokens) | POST | `/api/me/push-tokens` | Register for push | 376, 429 |
| [REC-01](#rec-01--get-apirecordtimeline) | GET | `/api/record/timeline` | Chronological record | 452 |
| [REC-02](#rec-02--get-apiv1patientbiomarkers) | GET | `/api/v1/patient/biomarkers/` | Biomarker tracker | 453 |
| [REC-03](#rec-03--get-apiv1patientbiomarkersid) | GET | `/api/v1/patient/biomarkers/{id}/` | Biomarker details | 454 |
| [REC-04](#rec-04--get-apirecordreportsid) | GET | `/api/record/reports/{id}` | Imaging report | 454, 455 |
| [REC-05](#rec-05--get-apiv1patientrecordcategories) | GET | `/api/v1/patient/record/categories/` | Record sections and counts | 456 |
| [REC-06](#rec-06--get-apiv1patientrecorditems) | GET | `/api/v1/patient/record/items/` | A section's items | 456 |
| [REC-07](#rec-07--get-apiv1patientrecorditemskindid) | GET | `/api/v1/patient/record/items/{kind}/{id}/` | Record item details | 455 |
| [REC-08](#rec-08--get-apiv1patientrecordtimeline) | GET | `/api/v1/patient/record/timeline/` | The record's timeline | 452 |
| [MED-01](#med-01--get-apiv1patientmedications) | GET | `/api/v1/patient/medications/` | Medicines and supplements | 428, 457 |
| [MED-02](#med-02--get-apiv1patientmedicationsid) | GET | `/api/v1/patient/medications/{id}/` | One medicine | 457 |
| [MED-03](#med-03--post-apiv1patientmedicationsidanswer) | POST | `/api/v1/patient/medications/{id}/answer/` | How the patient takes it | 457 |
| [DEV-01](#dev-01--get-apidevicesproviders) | GET | `/api/devices/providers` | Wearable providers | 411 |
| [DEV-02](#dev-02--post-apidevicesconnections) | POST | `/api/devices/connections` | Connect a device | 411 |
| [DEV-03](#dev-03--get-apidevicesconnections) | GET | `/api/devices/connections` | Connected devices and sync status | 412 |
| [DEV-04](#dev-04--delete-apidevicesconnectionsid) | DELETE | `/api/devices/connections/{id}` | Disconnect a device | 412 |

## 4. Stories to APIs

| Story | Title | APIs |
|---|---|---|
| INLAY-368 | Register via invite | INV-01 |
| INLAY-369 | Invitation Email | INV-01 |
| INLAY-370 | Activate Account | AUTH-01 |
| INLAY-371 | Download App | INV-01 |
| INLAY-372 | Identity verification | AUTH-01, ONB-02, ONB-03 |
| INLAY-373 | 2FA / login | AUTH-03, AUTH-04, AUTH-05, AUTH-06 |
| INLAY-374 | Create Password | AUTH-02 |
| INLAY-375 | First-Time Setup | ONB-01, ONB-02, ONB-03, ONB-07, ONB-08, ONB-09, ONB-11, ONB-13, ONB-14, ONB-15 |
| INLAY-376 | Record Building & Ready | ONB-10, NOT-04 |
| INLAY-377 | Forgot Password | AUTH-07, AUTH-08 |
| INLAY-378 | Log Out | AUTH-09 |
| INLAY-379 | Sign consent | ONB-01, ONB-05, ONB-06 |
| INLAY-380 | Withdraw consent | ONB-06, CON-01, CON-02 |
| INLAY-410 | Updates About Your Care | ONB-04, ONB-09, ONB-16 |
| INLAY-411 | Connect device (Terra) | DEV-01, DEV-02 |
| INLAY-412 | Connection status | DEV-03, DEV-04 |
| INLAY-422 | Home Header | ME-01, HOME-01, NOT-01 |
| INLAY-423 | Bottom Navigation | ME-01 |
| INLAY-427 | Upcoming Appointments | HOME-01, APPT-01, APPT-02 |
| INLAY-428 | Your Medicines | HOME-01, MED-01 |
| INLAY-429 | Notifications | HOME-01, NOT-01, NOT-02, NOT-03, NOT-04 |
| INLAY-452 | Chronological record | REC-01, REC-08 |
| INLAY-453 | Biomarker tracker | REC-02 |
| INLAY-454 | Biomarker Details | REC-03, REC-04 |
| INLAY-455 | Record tabs Details | REC-04, REC-07 |
| INLAY-456 | Record Sections | REC-05, REC-06 |
| INLAY-457 | Medicines | MED-01, MED-02, MED-03 |
| INLAY-482 | Change password | AUTH-10 |
| INLAY-483 | Profile & connections | ONB-14, ONB-15, CON-01, ME-01, ME-03, ME-04 |
| INLAY-484 | Your Doctor & Practice | ME-02 |
| INLAY-671 | Record Building & Ready | ONB-12 |

## 5. Endpoints

## Getting in and sign-in

### INV-01 · POST `/api/internal/invitations`

**Invite a patient (backend only)**

- **Stories:** INLAY-368, INLAY-369, INLAY-371
- **Auth:** Internal (service to service)
- **Screens:** Invitation email (backend only)

The practice invites a patient. The backend creates a one-time activation code and sends the invitation email. The app never calls this; it is listed so the email content and the code rules are agreed.

**Used for:** No screen. The email's "Activate account" button opens the app on Activate your account with the email filled in.

**Request body**

```json
{
  "patientId": "pat_01HV8Y",
  "email": "olivia.bennett@example.com",
  "practiceId": "prac_harborview"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| patientId | string | yes | The patient's id in Inlay. |
| email | string | yes | Where the invitation goes. |
| practiceId | string | yes | The inviting practice (name and phone appear in the email). |

**Response `201`**

```json
{
  "invitationId": "inv_7a1",
  "expiresAt": "2026-12-06T10:00:00Z"
}
```

| Field | Type | Notes |
|---|---|---|
| invitationId | string | Id of the invitation. |
| expiresAt | string (ISO 8601) | 48 hours after creation. |

**Errors**

| Status | Code | When |
|---|---|---|
| 409 | ALREADY_ACTIVE | The patient already activated an account. |
| 422 | VALIDATION_FAILED | Bad or missing field. |

**Notes**

- **Code:** 6 digits, works once, expires in 48 hours. Store only a hash of it. Issuing a new invitation invalidates the old code.
- **Email content:** the practice's name, the code, an **Activate account** button, and the App Store and Google Play links (INLAY-371).
- **Button link:** a universal link that opens the app when installed (`inlay://activate?email=<email>`), otherwise a page that points to the stores.
- The email must not contain any health detail.

### AUTH-01 · POST `/api/v1/auth/patient/activate/`

**Verify the invitation code**

- **Stories:** INLAY-370, INLAY-372
- **Auth:** None (public)
- **Screens:** Activate your account

Step 1 of activation. Checks the email, date of birth and the 6-digit code from the invitation. A new patient gets `password_setup_required` and an activation token for the next step; an invitation for a login that already exists signs it in instead.

**Used for:** Activate your account: the **Verify code** button (also fired when the sixth digit is typed).

**Request body**

```json
{
  "email": "olivia.bennett@example.com",
  "date_of_birth": "1981-03-14",
  "code": "123456"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| email | string | yes | Trimmed by the app. |
| date_of_birth | string (YYYY-MM-DD) | yes | Must match the clinic's record. The app shows MM/DD/YYYY and converts. |
| code | string | yes | Exactly 6 digits. |

**Response `200`**

```json
{
  "status": "password_setup_required",
  "activation_token": "act_3b9e..."
}
```

| Field | Type | Notes |
|---|---|---|
| status | "password_setup_required" \| "authenticated" | `password_setup_required` for a new patient: Create your password (AUTH-02). `authenticated`: the person already has an Inlay login (e.g. from another practice), so they are signed in here, with the same body as AUTH-02 (tokens, `user`, `pending_consents`, `onboarding`), and the app opens where ONB-01's rules say. |
| activation_token | string | With `password_setup_required`. Kept in memory only and sent to AUTH-02 with the new password. |

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | invalid_code | Any wrong part (email, code, date of birth), or a used or expired code. One code for all, so nobody can probe which part was wrong. |
| 409 | patient_in_other_practice | The invitation is for another practice. |
| 429 | throttled | Too many requests. |

**Notes**

- Every error uses the envelope `{ status, code, detail, errors, request_id }`.
- Going back from Create password drops the token, so the code must be entered again.

### AUTH-02 · POST `/api/v1/auth/patient/activate/password/`

**Set the password and activate the account**

- **Stories:** INLAY-374
- **Auth:** Activation token in the body
- **Screens:** Create your password

Step 2 of activation. Saves the patient's first password, which activates the account and signs it in.

**Used for:** Create your password: the **Set password** button.

**Request body**

```json
{
  "activation_token": "act_3b9e...",
  "password": "Correct-horse-battery-9!"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| activation_token | string | yes | From AUTH-01. |
| password | string | yes | Confirm password is checked only in the app. Never logged. |

**Response `200`**

```json
{
  "status": "authenticated",
  "access": "eyJhbGciOi...",
  "refresh": "eyJhbGciOi...",
  "user": {
    "id": "usr_7c1...",
    "email": "olivia.bennett@example.com",
    "organization_id": "org_harborview"
  },
  "pending_consents": [],
  "onboarding": {
    "step": "confirm_details",
    "done": false,
    "steps": [
      {
        "code": "confirm_details",
        "done": false
      }
    ]
  }
}
```

| Field | Type | Notes |
|---|---|---|
| status | "authenticated" | Signed in. No email code: the invitation code already proved the email. |
| access / refresh | string | Kept in the Keychain / Keystore. |
| user.organization_id | string | Kept with the tokens and sent as the `Tenant-Name` header on every `/patient/...` call. |
| pending_consents / onboarding | object | Where the patient goes next: see ONB-01. A new patient gets `onboarding.step: confirm_details` (Is this you?). |

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | validation_error | Password rules not met: the message is in `errors[]` with `field: "password"`, shown under the field. |
| 401 | session_expired / too_many_attempts | Token expired or the invite can no longer be used. The patient starts again at AUTH-01. |
| 409 | patient_in_other_practice |  |
| 429 | throttled |  |

### AUTH-03 · POST `/api/v1/auth/patient/sign-in/`

**Sign in**

- **Stories:** INLAY-373
- **Auth:** None (public)
- **Screens:** Sign in (Welcome back)

Checks email and password. A patient always gets `mfa_required`: a 6-digit code is emailed and checked by AUTH-04, at every password sign-in.

**Used for:** Sign in (Welcome back): the **Sign in** button.

**Request body**

```json
{
  "email": "olivia.bennett@example.com",
  "password": "Correct-horse-battery-9!",
  "remember_me": true
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| email | string | yes |  |
| password | string | yes |  |
| remember_me | boolean | no | The app always sends `true`: a phone stays signed in until Log out. |
| organization_id | string | no | Only signs in at that practice. The patient app doesn't send it. |

**Response `200`**

```json
{
  "status": "mfa_required",
  "mfa_token": "mfa_81c...",
  "two_factor_method": "email"
}
```

| Field | Type | Notes |
|---|---|---|
| status | "authenticated" \| "mfa_required" \| "mfa_setup_required" | `mfa_required`: a code was emailed, go to AUTH-04. `authenticated`: tokens are in the body. `mfa_setup_required` is the staff authenticator setup; the app shows "Contact your practice". |
| mfa_token | string | With `mfa_required`. Sent to AUTH-04 and AUTH-05. |
| two_factor_method | "email" \| "totp" | Patients get `email`. |
| access / refresh | string | With `authenticated`. Kept in the Keychain / Keystore; `access` is sent as `Authorization: Bearer`. |
| user | object | id, email, scope, organization_id, role, practice_name, membership_id. |

**Errors**

| Status | Code | When |
|---|---|---|
| 401 | invalid_credentials | Wrong email or password. Same response for an unknown email. |
| 403 | account_deactivated / patient_inactive / patient_app_disabled | The app says the account isn't active. |
| 429 | throttled |  |

**Notes**

- Patients never get a "trust this device" option, so the app sends no `device_token`.
- The signed-in answer (AUTH-04) carries `onboarding` and `pending_consents`, so a patient who quit setup half way returns to the right step (ONB-01).

### AUTH-04 · POST `/api/v1/auth/two-factor/verify/`

**Verify the 2FA code**

- **Stories:** INLAY-373
- **Auth:** Challenge id in the body
- **Screens:** 2FA code

Completes a sign-in that asked for a 2FA code.

**Used for:** The 2FA screen (Check your email): the **Verify** button, also fired when the sixth digit is typed.

**Request body**

```json
{
  "mfa_token": "mfa_81c...",
  "code": "482913"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| mfa_token | string | yes | From AUTH-03. |
| code | string | yes | 6 digits. |

**Response `200`**

```json
{
  "status": "authenticated",
  "access": "eyJhbGciOi...",
  "refresh": "eyJhbGciOi...",
  "user": {
    "id": "usr_7c1...",
    "email": "olivia.bennett@example.com",
    "organization_id": "org_harborview"
  },
  "pending_consents": [],
  "onboarding": {
    "step": null,
    "done": true,
    "steps": []
  }
}
```

| Field | Type | Notes |
|---|---|---|
| access / refresh | string | Kept in the Keychain / Keystore. |
| user.organization_id | string | Sent as the `Tenant-Name` header on every `/patient/...` call. |
| pending_consents / onboarding | object | Where the patient goes next: the setup step, the consent screen, or Home (ONB-01). |

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | invalid_code | Wrong code. The code box is cleared. |
| 401 | session_expired / too_many_attempts | The step expired. The patient goes back to Sign in. |
| 429 | throttled |  |

### AUTH-05 · POST `/api/v1/auth/two-factor/code/`

**Send a new 2FA code**

- **Stories:** INLAY-373
- **Auth:** Challenge id in the body
- **Screens:** 2FA code

Emails another code for the same sign-in.

**Used for:** The 2FA screen: **Resend code**, available 30 seconds after the last code.

**Request body**

```json
{
  "mfa_token": "mfa_81c..."
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| mfa_token | string | yes | From AUTH-03. |

**Response `202`**

```json
{
  "detail": "If allowed, a new code was sent."
}
```

| Field | Type | Notes |
|---|---|---|
| detail | string | The same 202 whether or not an email went out (cooldown, daily cap). |

**Errors**

| Status | Code | When |
|---|---|---|
| 401 | session_expired | The step expired. The patient goes back to Sign in. |
| 429 | throttled |  |

### AUTH-06 · POST `/api/v1/auth/token/refresh/`

**Refresh the session**

- **Stories:** INLAY-373
- **Auth:** Refresh token in the body
- **Screens:** App start and session (no screen), Sign in (Welcome back), Session expired

Swaps a refresh token for a new access token.

**Used for:** No screen: the app calls it before a call when the access token expires within 30 seconds, and once after an unexpected 401 (then replays the call). Calls made together share one refresh.

**Request body**

```json
{
  "refresh": "eyJhbGciOi..."
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| refresh | string | yes | The refresh token from sign-in. |

**Response `200`**

```json
{
  "access": "eyJhbGciOi...",
  "refresh": "eyJhbGciOi..."
}
```

| Field | Type | Notes |
|---|---|---|
| access | string | The new access token. |
| refresh | string | A new refresh token when the server rotates it; the app keeps the old one otherwise. |

**Errors**

| Status | Code | When |
|---|---|---|
| 401 | session_expired | Refresh token expired or revoked. The app shows Session expired and goes to Sign in. |

**Notes**

- **Idle timeout:** the spec signs a patient out after 15 minutes with no taps. The app enforces it on the phone; the backend should also expire the session after 15 minutes without an authenticated call.
- **Face ID** needs no endpoint: it only unlocks the app on the phone.

### AUTH-07 · POST `/api/v1/auth/forgot-password/`

**Start a password reset**

- **Stories:** INLAY-377
- **Auth:** None (public)
- **Screens:** Forgot and reset password

Emails a 6-digit reset code. Always answers the same, so it can't be used to find out which emails have an account.

**Used for:** Forgot your password?: the **Send code** button. Also **Resend code** on Set a new password (every 30 seconds).

**Request body**

```json
{
  "email": "olivia.bennett@example.com"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| email | string | yes | Trimmed by the app. |
| organization_id | string | no | Left out: blank means the patient app. |

**Response `202`**

```json
{
  "detail": "If the account exists, a reset code has been sent to the email."
}
```


**Errors**

| Status | Code | When |
|---|---|---|
| 429 | throttled | Too many requests. |

### AUTH-08 · POST `/api/v1/auth/reset-password/`

**Set a new password with the reset code**

- **Stories:** INLAY-377
- **Auth:** None (public)
- **Screens:** Forgot and reset password

Checks the reset code and sets the new password.

**Used for:** Set a new password: the **Reset password** button. Then Sign in, with the email filled in and "Password changed".

**Request body**

```json
{
  "email": "olivia.bennett@example.com",
  "code": "604218",
  "new_password": "A-new-Passphrase-42!"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| email | string | yes |  |
| code | string | yes | 6 digits, from the email. |
| new_password | string | yes | Confirm password is checked only in the app. |
| organization_id | string | no | Left out: blank means the patient app. |

**Response `200`**

```json
{
  "detail": "Password reset."
}
```


**Errors**

| Status | Code | When |
|---|---|---|
| 400 | invalid_code | Wrong, used or expired code. The app clears the code box and shows the detail. |
| 400 | validation_error | Password rules not met, in `errors[]` with `field: "new_password"`, shown under the field. |
| 401 |  | Expired step. |
| 429 | throttled |  |

### AUTH-09 · POST `/api/v1/auth/logout/`

**Log out**

- **Stories:** INLAY-378
- **Auth:** Refresh token in the body
- **Screens:** Profile

Ends the session on the server. The refresh token proves the session, so an expired access token can still log out.

**Used for:** Profile: the red **Log out** row, after the patient confirms "Are you sure you want to log out?".

**Request body**

```json
{
  "refresh": "eyJhbGciOi..."
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| refresh | string | yes | This session's refresh token. |

**Response `204`:** no body.

**Notes**

- The app clears its stored tokens first and makes this call after, so a log out never gets stuck offline. The 2FA device token stays on the phone.

### AUTH-10 · POST `/api/v1/auth/change-password/`

**Change password**

- **Stories:** INLAY-482
- **Auth:** Bearer access token
- **Screens:** Profile

Changes the password for a signed-in patient. The session is re-checked and a fresh one is returned.

**Used for:** Profile → Change password sheet.

**Request body**

```json
{
  "current_password": "Correct-horse-battery-9!",
  "new_password": "A-new-Passphrase-42!"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| current_password | string | yes |  |
| new_password | string | yes | Same rules as AUTH-02. Must differ from the current one. |

**Response `200`**

```json
{
  "access": "eyJhbGciOi...",
  "refresh": "eyJhbGciOi..."
}
```

| Field | Type | Notes |
|---|---|---|
| access / refresh | string | The new session. The app keeps it, so this phone stays signed in. |

**Errors**

| Status | Code | When |
|---|---|---|
| 4xx | wrong_password | The current password is wrong: shown under Current password. |
| 4xx | same_password | New equals current: shown under New password. |
| 400 | validation_error | A password rule (`errors[].field` is `new_password`): shown under New password. |
| 401 | not_authenticated | No access token. |

**Notes**

- **Schema fix needed:** the schema lists no security for this endpoint, but it answers 401 without a token. The app sends the access token anyway.
- Revoke the refresh tokens of the patient's other devices. Keep this device signed in (the new tokens).

## First-time setup

### ONB-01 · GET `/api/v1/user/profile/`

**Where setup left off**

- **Stories:** INLAY-375, INLAY-379
- **Auth:** Bearer access token
- **Screens:** App start and session (no screen)

The signed-in user, with the same `onboarding` and `pending_consents` as the sign-in answer. The app uses those two to decide where a signed-in patient belongs.

**Used for:** No screen: every sign-in answer (AUTH-01 / AUTH-02 / AUTH-04) carries the two fields, and the app calls this on every cold start while signed in.

**Response `200`**

```json
{
  "pending_consents": [
    {
      "id": "ld_31a...",
      "kind": "privacy_policy",
      "title": "Privacy Policy",
      "version": 3,
      "updated": true
    }
  ],
  "onboarding": {
    "step": "connect_records",
    "done": false,
    "steps": [
      {
        "code": "confirm_details",
        "done": true
      },
      {
        "code": "consent",
        "done": true
      },
      {
        "code": "connect_records",
        "done": false
      },
      {
        "code": "care_updates",
        "done": false
      },
      {
        "code": "building_record",
        "done": false
      }
    ]
  }
}
```

| Field | Type | Notes |
|---|---|---|
| onboarding.done | boolean | `false`: open the screen for `onboarding.step`. `true`: setup is finished for good. |
| onboarding.step | string \| null | `confirm_details` (Is this you?) → `consent` → `connect_records` → `care_updates` → `building_record`. The backend works it out from what exists, so a killed app resumes in the right place. |
| pending_consents[] | object[] | With `done: true` and a non-empty list: only the consent screen (ONB-05), then Home. `updated: true` → "We updated our privacy policy". |

**Errors**

| Status | Code | When |
|---|---|---|
| 401 | token_not_valid | Refreshed once (AUTH-06); a refused refresh shows Session expired. |

**Notes**

- Offline on a cold start, the app falls back to the last screen it saved (Home, or setup from the top).
- Any `/patient/...` call can answer 403 `consent_required` when a new document version is published: the app then shows the consent screen over Home.

### ONB-02 · GET `/api/v1/patient/me/`

**The patient's details**

- **Stories:** INLAY-372, INLAY-375
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Is this you?, Connect your health records (consent), Home, Profile

The details the patient's clinic holds. Read-only. The app loads it once after sign-in and every screen that shows the patient uses it.

**Used for:** Is this you?: the identity card (name, preferred name, sex, age), the **From your clinic** tag, **Your details** (date of birth, mobile phone, email, home address) and **Your clinic**. Also the Home greeting and initials, the Profile card (name, email) and "You and <practice>" on the consent screen.

**Response `200`**

```json
{
  "first_name": "Olivia",
  "middle_name": "",
  "last_name": "Bennett",
  "preferred_name": "Liv",
  "sex_at_birth": "female",
  "date_of_birth": "1981-03-14",
  "age": 45,
  "mobile_phone": "+16195550143",
  "email": "olivia.bennett@example.com",
  "address": {
    "line1": "2140 Coast Boulevard",
    "line2": "Apt 3",
    "city": "Del Mar",
    "state": "CA",
    "zip_code": "92014"
  },
  "practice": {
    "name": "Harborview Longevity Clinic"
  },
  "details_confirmed_at": null
}
```

| Field | Type | Notes |
|---|---|---|
| first_name / middle_name / last_name | string | The app shows them joined as the full name. Middle name may be missing. |
| preferred_name | string | "Goes by …" and the Home greeting. May be empty: the app then greets by first name. |
| sex_at_birth | "female" \| "male" \| "unknown" | Shown as Female, Male or Unknown. |
| date_of_birth | string (YYYY-MM-DD) | Shown as "March 14, 1981". |
| age | integer | Shown as "45 years". |
| mobile_phone | string (E.164) | Shown as (619) 555-0143. May be missing: "Not on file". |
| email | string | The login email. |
| address | object | line1, line2, city, state, zip_code. The app shows line1, line2, then "City, ST zip", leaving out blank parts. |
| practice.name | string | The clinic that shares the record with the patient. |
| details_confirmed_at | string (ISO) \| null | When the patient confirmed "Is this you?". Not used by the app yet. |

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | tenant_header_missing | No Tenant-Name header. The app always sends it. |
| 401 |  | Missing or expired token. |

**Notes**

- No way to correct the details in the app (spec). Works before the consents are accepted.
- The app adds `Tenant-Name` itself: the generated client sends only the token. Sign-in saves the practice; an older session looks it up once from `GET /api/v1/user/profile/` (`practice.organization_id`).

### ONB-03 · POST `/api/v1/patient/me/confirmation/`

**Confirm "Is this you?"**

- **Stories:** INLAY-372, INLAY-375
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Is this you?

Records that the patient confirmed the details are theirs. Completes the `confirm_details` step.

**Used for:** Is this you?: the **Continue** button (shows a busy state while saving), then the consent screen.

**Request body:** none.

**Response `200`**

```json
{
  "details_confirmed_at": "2026-12-10T09:30:00Z"
}
```


**Errors**

| Status | Code | When |
|---|---|---|
| 400 | tenant_header_missing |  |
| 401 |  | Missing or expired token. |

**Notes**

- Request body: none.

### ONB-04 · GET `/api/v1/patient/legal-documents/{kind}/`

**A legal document**

- **Stories:** INLAY-410
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Updates about your care

One document's current version. The app uses it for the messaging terms, which go with a yes to texts (ONB-09).

**Used for:** Updates about your care: the **Messaging terms** link (a bottom sheet). The consent screen's documents come with their text from ONB-05.

**Parameters**

| Name | Type | Notes |
|---|---|---|
| kind (path) | string | `ehr_authorization`, `privacy_policy`, `terms_of_service`, `lab_request_terms` or `messaging_terms`. |

**Response `200`**

```json
{
  "id": "ld_31a...",
  "kind": "messaging_terms",
  "version": 2,
  "title": "Messaging Terms",
  "body": "…",
  "checkbox_text": "Inlay can text me about my care.",
  "body_hash": "9f2c…",
  "updated": false
}
```

| Field | Type | Notes |
|---|---|---|
| id / body_hash | string | Sent back as `messaging_terms` with ONB-09 when texts are on. |
| body | string | Plain text, line breaks kept. |

**Errors**

| Status | Code | When |
|---|---|---|
| 404 | not_found | Unknown kind, or none published. |

**Notes**

- Today the text is placeholder. Counsel-approved wording is needed before release.

### ONB-05 · GET `/api/v1/patient/consents/pending/`

**Documents to accept**

- **Stories:** INLAY-379
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Connect your health records (consent)

The legal documents the patient still has to accept, one per checkbox, in screen order, each with its full text. During setup: all of them. Later: only the ones with a new version.

**Used for:** Consent: one checkbox per document (its `checkbox_text`), with a **Read the …** link that opens `body` in a sheet. After setup, when a document changes: the same list under "We updated our privacy policy".

**Response `200`**

```json
[
  {
    "id": "ld_31a...",
    "kind": "ehr_authorization",
    "version": 2,
    "title": "Health Records Authorization",
    "body": "…",
    "checkbox_text": "I authorize Inlay Health to collect my health records.",
    "body_hash": "9f2c…",
    "updated": false
  }
]
```

| Field | Type | Notes |
|---|---|---|
| checkbox_text | string | The words next to the box. |
| body_hash | string | Fingerprint of the version shown; sent back with ONB-06. |
| updated | boolean | An older version was accepted: the screen says "We updated our …". |

**Notes**

- "What we collect" (Visits, labs and 7 more) is a fixed list in the app: no API.
- Answers even while other `/patient/...` calls are blocked by `consent_required`.

### ONB-06 · POST `/api/v1/patient/consents/`

**Accept the legal documents**

- **Stories:** INLAY-379, INLAY-380
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Connect your health records (consent)

Accepts exactly the versions the patient was shown. Completes the `consent` step, and lifts `consent_required`.

**Used for:** Consent: **Agree and continue**, once every box is ticked ("Tick each box to agree first." otherwise).

**Request body**

```json
{
  "documents": [
    {
      "id": "ld_31a...",
      "body_hash": "9f2c…"
    }
  ],
  "device": {
    "platform": "ios",
    "model": "iPhone 16",
    "os_version": "iOS 18.2",
    "app_version": "1.0.0"
  }
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| documents[] | object[] | yes | `id` and `body_hash` of each document shown (ONB-05). |
| device | object | no | platform, model, os_version, app_version. Supporting proof only; not checked. |

**Response `201`**

```json
{
  "accepted": [
    {
      "id": "acc_8d2...",
      "kind": "ehr_authorization",
      "version": 2
    }
  ],
  "pending_consents": [],
  "onboarding": {
    "step": "connect_records",
    "done": false,
    "steps": [
      {
        "code": "confirm_details",
        "done": true
      },
      {
        "code": "consent",
        "done": true
      },
      {
        "code": "connect_records",
        "done": false
      },
      {
        "code": "care_updates",
        "done": false
      },
      {
        "code": "building_record",
        "done": false
      }
    ]
  }
}
```

| Field | Type | Notes |
|---|---|---|
| pending_consents / onboarding | object | As ONB-01. The app moves on to the next screen in order. |

**Errors**

| Status | Code | When |
|---|---|---|
| 409 | consent_outdated | A newer version was published while the screen was open: the app reloads ONB-05, clears the ticks and asks again. |

**Notes**

- Store an audit record: who, when, what version, from which device and IP. Needed for HIPAA.

### ONB-07 · GET `/api/v1/patient/ehr/systems/`

**Record systems**

- **Stories:** INLAY-375
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Connect your health records

The record systems the practice can read from. Epic MyChart today; Oracle Health later.

**Used for:** Connect your health records: one card per system, with **Connect**, or a green dot and the sync time once a hospital on it is connected (from ONB-15).

**Response `200`**

```json
[
  {
    "id": "sys_01a2...",
    "ehr": "epic",
    "name": "Epic MyChart"
  }
]
```

| Field | Type | Notes |
|---|---|---|
| id | string (uuid) | Sent as `system_id` to ONB-11 and ONB-08. |
| ehr | string | Vendor. The app adds the card line ("Hospitals and clinics on Epic"). |

**Errors**

| Status | Code | When |
|---|---|---|
| 503 | ehr_unavailable / ehr_not_ready | "Connecting isn't available right now." |

### ONB-08 · POST `/api/v1/patient/ehr/connections/`

**Connect a hospital**

- **Stories:** INLAY-375
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Connect your health records

Starts connecting a hospital: a pending connection and the hospital's patient-portal login link (valid 15 minutes).

**Used for:** Find your hospital: tapping a hospital opens its login in the system browser, with the "Connecting to …" popup over the screen.

**Request body**

```json
{
  "system_id": "sys_01a2...",
  "hospital_id": "hosp_4411"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| system_id | string (uuid) | yes | From ONB-07. |
| hospital_id | string | yes | From ONB-11. |

**Response `201`**

```json
{
  "connection": {
    "id": "con_019...",
    "system": {
      "id": "sys_01a2...",
      "ehr": "epic",
      "name": "Epic MyChart"
    },
    "hospital_name": "Scripps Memorial Hospital",
    "status": "pending",
    "error_code": null,
    "connected_at": null,
    "last_synced_at": null,
    "sync": null
  },
  "login_url": "https://mychart.example.org/oauth2/authorize?..."
}
```

| Field | Type | Notes |
|---|---|---|
| login_url | string | Opened in the system browser (ASWebAuthenticationSession / Custom Tabs), never a web view. |
| connection | object | Polled with ONB-13 until it settles. |

**Errors**

| Status | Code | When |
|---|---|---|
| 409 | already_connected | `meta.connection_id`: the app reads that connection and shows it connected. |
| 503 | ehr_unavailable / ehr_not_ready | "Connecting isn't available right now." |
| 429 | throttled | 10 login links a minute: "Too many tries. Wait a minute." |

**Notes**

- The callback page says Connected / Not connected. Until `EHR_APP_RETURN_URL` is set to the app's link (`inlay://ehr-connect`), the patient closes the browser; the app then polls ONB-13.
- Continue stays off until one hospital is connected: the backend keeps the step at `connect_records` until then (skipping is an open question).

### ONB-09 · POST `/api/v1/patient/communication-consent/`

**Contact choices**

- **Stories:** INLAY-410, INLAY-375
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Updates about your care

Saves how Inlay may contact the patient about their care. All three are optional. Completes the `care_updates` step.

**Used for:** Updates about your care: the **Agree and continue** button.

**Request body**

```json
{
  "texts": true,
  "calls": false,
  "emails": true,
  "messaging_terms": {
    "id": "ld_77c...",
    "body_hash": "c1e4…"
  },
  "device": {
    "platform": "ios",
    "model": "iPhone 16",
    "os_version": "iOS 18.2",
    "app_version": "1.0.0"
  }
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| texts / calls / emails | boolean | yes | Calls are stored only. |
| messaging_terms | object | with texts | `id` and `body_hash` of the messaging terms (ONB-04). Required when `texts` is true. |
| device | object | no | As ONB-06. |

**Response `201`**

```json
{
  "texts": true,
  "calls": false,
  "emails": true,
  "saved_at": "2026-12-04T10:26:00Z"
}
```


**Notes**

- A text, call or email must never contain a health detail.

### ONB-10 · GET `/api/v1/patient/ehr/record-sync/`

**Building the record**

- **Stories:** INLAY-376
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Building your record / Your record is ready

How the first record pull is going, and what it brought. Polled every 4 s while "Building your record" is open and the status is `running`.

**Used for:** Building your record: the stage line, running count and the hospital row. Your record is ready: "N records from N providers", the share bar and the chips.

**Response `200`**

```json
{
  "status": "running",
  "records_total": 16,
  "hospitals_connected": 1,
  "groups": {
    "lab_results": 2,
    "vitals": 243,
    "visits": 5,
    "medications": 1,
    "conditions": 7,
    "allergies": 1,
    "imaging": 1,
    "other": 5
  },
  "connections": [
    {
      "id": "con_019...",
      "hospital_name": "Epic Sandbox",
      "status": "connected",
      "sync_status": "running",
      "records_received": 16
    }
  ]
}
```

| Field | Type | Notes |
|---|---|---|
| status | "running" \| "done" \| "failed" \| "not_connected" | `done`: Your record is ready. `failed`: "We couldn't get your records yet. We'll keep trying." (the patient can continue). |
| groups | object | Records per group. The app shows the non-zero ones; Imaging stays dimmed at zero. |
| connections[].hospital_name | string | The providers line and the clinic row. |

**Notes**

- A first pull takes 20 s to a few minutes. "Continue while it builds" is fine: a push says "Your health record is ready" (NOT-04).
- Once the first pull is done, `onboarding.done` becomes true for good.

### ONB-11 · GET `/api/v1/patient/ehr/systems/{system_id}/hospitals/`

**Find a hospital**

- **Stories:** INLAY-375
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Connect your health records

Hospitals and clinics on a record system that match a search.

**Used for:** Find your hospital (a bottom sheet from **Connect**): the search field and the list. A hospital already connected shows "Connected" and can't be picked.

**Parameters**

| Name | Type | Notes |
|---|---|---|
| system_id (path) | string | From ONB-07. |
| search | string | What the patient typed (sent 300 ms after typing stops). |
| limit | integer | The app sends 20. |

**Response `200`**

```json
{
  "items": [
    {
      "id": "hosp_4411",
      "name": "Scripps Memorial Hospital",
      "city": "La Jolla",
      "state": "CA",
      "logo_url": "",
      "already_connected": false
    }
  ],
  "has_more": false
}
```

| Field | Type | Notes |
|---|---|---|
| has_more | boolean | More matches: "Keep typing to narrow the list." |
| logo_url | string | Empty: the app shows a hospital icon. |

**Errors**

| Status | Code | When |
|---|---|---|
| 503 | ehr_unavailable / ehr_not_ready | "Connecting isn't available right now." |
| 429 | throttled | 10 login links a minute: "Too many tries. Wait a minute." |

**Notes**

- Not in the design: the prototype connects without asking for a hospital. Built with the app's sheet and list rows.

### ONB-12 · POST `/api/onboarding/what-matters`

**What matters most**

- **Stories:** INLAY-671
- **Auth:** Bearer access token
- **Screens:** What Matters Most

Saves the up to three symptoms the patient says bother them most, each rated 1 to 10, from the short chat shown while the record builds.

**Used for:** What Matters Most (a chat): the typed symptoms and the 1-10 rating chips.

**Request body**

```json
{
  "symptoms": [
    {
      "name": "back pain",
      "rating": 7
    },
    {
      "name": "poor sleep",
      "rating": 8
    },
    {
      "name": "anxiety",
      "rating": 5
    }
  ]
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| symptoms | object[] | yes | 1 to 3 items. |
| symptoms[].name | string | yes | Free text, max 80 characters. |
| symptoms[].rating | number | yes | Integer 1 to 10. |

**Response `201`**

```json
{
  "savedAt": "2026-12-04T10:31:00Z"
}
```

| Field | Type | Notes |
|---|---|---|
| savedAt | string (ISO 8601) |  |

**Notes**

- **Not in the backend schema yet**: the path is provisional. Stored as patient-reported and shared with the care team.
- The app sends every symptom once, when the patient taps **Looks right, continue** on the read-back card.

### ONB-13 · GET `/api/v1/patient/ehr/connections/{connection_id}/`

**A connection's status**

- **Stories:** INLAY-375
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Connect your health records

One connection, polled after the hospital login: every 2.5 s, for 2 minutes at most.

**Used for:** The connect popup: "Waiting for your hospital…", then "<hospital> connected" or "We couldn't connect <hospital>" with **Try again**.

**Parameters**

| Name | Type | Notes |
|---|---|---|
| connection_id (path) | string (uuid) | From ONB-08 or ONB-14. |

**Response `200`**

```json
{
  "id": "con_019...",
  "system": {
    "id": "sys_01a2...",
    "ehr": "epic",
    "name": "Epic MyChart"
  },
  "hospital_name": "Scripps Memorial Hospital",
  "status": "connected",
  "error_code": null,
  "connected_at": "2026-12-04T10:24:00Z",
  "last_synced_at": null,
  "sync": null
}
```

| Field | Type | Notes |
|---|---|---|
| status | "pending" \| "connected" \| "error" \| "needs_reconnect" | `pending` keeps the poll going. No answer after 2 minutes: "We didn't hear back from your hospital." |
| error_code | string \| null | With `error`: login_cancelled, link_expired, login_failed / code_rejected / patient_missing, different_patient, ehr_account_in_use, ehr_unavailable / ehr_error, too_many_attempts. Each has its own sentence in the app. |

### ONB-14 · POST `/api/v1/patient/ehr/connections/{connection_id}/login/`

**A new login link**

- **Stories:** INLAY-375, INLAY-483
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Connect your health records

A new login link for a connection that failed or needs reconnecting.

**Used for:** The connect popup: **Try again**. Later, Connections: **Reconnect** / **Try again**.

**Parameters**

| Name | Type | Notes |
|---|---|---|
| connection_id (path) | string (uuid) |  |

**Request body:** none.

**Response `200`**

```json
{
  "connection": {
    "id": "con_019...",
    "system": {
      "id": "sys_01a2...",
      "ehr": "epic",
      "name": "Epic MyChart"
    },
    "hospital_name": "Scripps Memorial Hospital",
    "status": "pending",
    "error_code": null,
    "connected_at": null,
    "last_synced_at": null,
    "sync": null
  },
  "login_url": "https://mychart.example.org/oauth2/authorize?..."
}
```

| Field | Type | Notes |
|---|---|---|
| login_url | string | Same flow as ONB-08. |

**Errors**

| Status | Code | When |
|---|---|---|
| 409 | already_connected | It is connected: the app shows it connected. |
| 503 | ehr_unavailable / ehr_not_ready | "Connecting isn't available right now." |
| 429 | throttled | 10 login links a minute: "Too many tries. Wait a minute." |

**Notes**

- Request body: none.

### ONB-15 · GET `/api/v1/patient/ehr/connections/`

**The patient's connections**

- **Stories:** INLAY-375, INLAY-483
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Connect your health records

Every connected hospital, oldest first, each with its latest pull.

**Used for:** Connect your health records: the green dot and sync time on a system's card. Later, the Connections screen.

**Response `200`**

```json
[
  {
    "id": "con_019...",
    "system": {
      "id": "sys_01a2...",
      "ehr": "epic",
      "name": "Epic MyChart"
    },
    "hospital_name": "Scripps Memorial Hospital",
    "status": "connected",
    "error_code": null,
    "connected_at": "2026-12-04T10:24:00Z",
    "last_synced_at": "2026-12-05T00:05:00Z",
    "sync": {
      "status": "done",
      "records_received": 168,
      "started_at": "2026-12-05T00:01:00Z",
      "finished_at": "2026-12-05T00:05:00Z"
    }
  }
]
```

| Field | Type | Notes |
|---|---|---|
| last_synced_at | string \| null | Shown as the sync time ("16:46"). Records refresh every night on their own. |

### ONB-16 · GET `/api/v1/patient/communication-consent/`

**Saved contact choices**

- **Stories:** INLAY-410
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Updates about your care

The patient's last "Updates about your care" answer; null before the first one.

**Used for:** Updates about your care: the boxes start ticked as saved, for a patient who comes back to this step.

**Response `200`**

```json
{
  "texts": true,
  "calls": false,
  "emails": true,
  "saved_at": "2026-12-04T10:26:00Z"
}
```


## Consent and sharing

### CON-01 · GET `/api/me/consent`

**Sharing status**

- **Stories:** INLAY-380, INLAY-483
- **Auth:** Bearer access token
- **Screens:** Access (sharing and connections)

Whether Inlay is collecting the patient's records, and what is connected.

**Used for:** Access (from Profile): the **Sharing** switch, when it was signed, who signed it, and who it is shared with.

**Response `200`**

```json
{
  "sharing": {
    "enabled": true,
    "signedAt": "2026-12-04T10:20:00Z",
    "signedAs": "Olivia Bennett",
    "withdrawnAt": null,
    "sharedWith": [
      {
        "name": "Harborview Longevity Clinic"
      }
    ]
  }
}
```

| Field | Type | Notes |
|---|---|---|
| sharing.enabled | boolean | `false` after withdrawing. |
| sharing.withdrawnAt | string \| null | The day collection was turned off. |
| sharing.sharedWith[] | object[] | Who can see the record. |

**Notes**

- When `enabled` is false the app shows banners on every tab and a **Connect my records** button.

### CON-02 · POST `/api/me/consent/withdraw`

**Withdraw consent**

- **Stories:** INLAY-380
- **Auth:** Bearer access token
- **Screens:** Access (sharing and connections)

Stops collecting the patient's records. What is already collected stays, and the care team can still see it.

**Used for:** Access: turning the **Sharing** switch off, then **Stop sharing** in the "Stop sharing your records?" dialog.

**Request body**

```json
{
  "reason": "optional free text"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| reason | string | no |  |

**Response `200`**

```json
{
  "withdrawnAt": "2026-12-04T11:00:00Z",
  "collection": "stopped"
}
```

| Field | Type | Notes |
|---|---|---|
| collection | string | `stopped`. |

**Errors**

| Status | Code | When |
|---|---|---|
| 409 | ALREADY_WITHDRAWN |  |

**Notes**

- Cancel the running data pull and any scheduled syncs. Keep an audit record. To turn collection back on, the patient signs again with ONB-06.

## Account and profile

### ME-01 · GET `/api/me`

**The patient's account state**

- **Stories:** INLAY-422, INLAY-423, INLAY-483
- **Auth:** Bearer access token
- **Screens:** Home, Profile

The account state that decides which tabs and offers the app shows. **Not in the backend yet.** The name and email come from ONB-02 (`GET /api/v1/patient/me/`), and the photo from `photo_url` on `GET /api/v1/user/profile/` (ONB-01: a signed link, valid 15 minutes, null when there's none).

**Used for:** Home header (photo), the bottom tab bar (the Plan tab reads "Plan" or an upgrade offer by membership), and Profile (photo, membership, sharing).

**Response `200`**

```json
{
  "id": "pat_01HV8Y",
  "photoUrl": "https://cdn.inlay.example.com/p/pat_01HV8Y.jpg",
  "membership": {
    "status": "free"
  },
  "sharing": {
    "enabled": true
  }
}
```

| Field | Type | Notes |
|---|---|---|
| photoUrl | string \| null | Not needed here any more: the app takes `photo_url` from ONB-01 and shows initials when it's null or its link has expired. |
| membership.status | "free" \| "active" \| "paused" \| "cancelled" | Free patients see the upgrade offer; a paused member does not. |
| sharing.enabled | boolean | Drives the "sharing turned off" banner. |

**Notes**

- The app calls it once after sign-in and caches it.

### ME-02 · GET `/api/v1/patient/care-team/`

**Doctor and practice**

- **Stories:** INLAY-484
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Record, Your medicines, Medicine details, Profile

The patient's physician, practice, and the phone of the location they're seen at.

**Used for:** Profile: **Your doctor and practice**, with a **Call** button for the practice phone. Also the "call us" line when a medicine's side effect is reported (Record, Your medicines, Medicine details).

**Response `200`**

```json
{
  "physician": {
    "name": "Maya Patel, MD",
    "role": "Physician"
  },
  "practice": {
    "name": "Harborview Longevity Clinic"
  },
  "location": {
    "name": "Harborview Del Mar",
    "phone": "+16195550100"
  }
}
```

| Field | Type | Notes |
|---|---|---|
| physician.name / role | string | Shown as the name, then "<role>, <practice>". |
| location.phone | string (E.164) | Shown as (619) 555-0100 and dialed by the Call button. |

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | tenant_header_missing |  |
| 401 |  | Missing or expired token. |

### ME-03 · GET `/api/v1/patient/ehr/connections/`

**Connected sources**

- **Stories:** INLAY-483
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Access (sharing and connections)

Everything the patient's record is connected to. The same endpoint as ONB-15: the patient's hospital connections. Devices come later (DEV-03).

**Used for:** Profile → Access: the **Health records** list (hospital, system, last sync) and the connected count shown on Profile.

**Response `200`**

```json
[
  {
    "id": "<connection id>",
    "system": {
      "id": "<system id>",
      "ehr": "epic",
      "name": "Epic MyChart"
    },
    "hospital_name": "Scripps Memorial Hospital",
    "status": "connected",
    "error_code": null,
    "connected_at": "2026-12-04T10:24:00Z",
    "last_synced_at": "2026-12-05T00:05:00Z",
    "sync": null
  }
]
```

| Field | Type | Notes |
|---|---|---|
| hospital_name | string | The row's name (the system's name when empty). |
| status | "pending" \| "connected" \| "needs_reconnect" \| "error" | The app shows pending as syncing, and needs_reconnect or error as a problem. |
| last_synced_at | string \| null | The row's last sync. |

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | tenant_header_missing |  |
| 401 |  | Missing or expired token. |

**Notes**

- Nothing can be disconnected one by one in Milestone 1 (spec). To stop collection altogether use CON-02.
- Devices (a member's watch, ring or scale) aren't in the backend yet; the app shows none.

### ME-04 · POST `/api/me/record-export`

**Download my record**

- **Stories:** INLAY-483
- **Auth:** Bearer access token
- **Screens:** Profile

Starts an export of the patient's record. A copy is emailed to them.

**Used for:** Profile: the **Download my record** row.

**Request body**

```json
{
  "format": "pdf"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| format | "pdf" | no | Defaults to `pdf`. |

**Response `202`**

```json
{
  "requestId": "exp_208",
  "status": "queued",
  "emailTo": "o•••@example.com"
}
```

| Field | Type | Notes |
|---|---|---|
| emailTo | string | Masked address the app shows in its message. |

**Errors**

| Status | Code | When |
|---|---|---|
| 429 | RATE_LIMITED | One export per hour. |

**Notes**

- The email must not include the record itself, only a time-limited secure link.

## Home

### HOME-01 · GET `/api/v1/patient/home/`

**Home cards**

- **Stories:** INLAY-422, INLAY-427, INLAY-428, INLAY-429
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Home

The Milestone 1 cards on Home in one call: the next appointment, outside visits from the last 30 days, and up to three active medicines. Merged to the backend's `dev` on 2026-12-17 (PR #39, tags `patient-record` and `patient-medicines`).

**Used for:** Home: **Upcoming**, **New in your record** (a tap opens the visit, REC-07) and **Your medicines** (with the supplements line). The greeting, photo and bell count come from ONB-02, ONB-01 and NOT-01; biological age, trends, To do and Ask about your results are later milestones and stay on sample data.

**Response `200`**

```json
{
  "upcoming": {
    "id": "<appointment id>",
    "title": "Annual physical",
    "type": "Physical",
    "start_at": "2026-12-22T17:30:00Z",
    "utc_offset": "-08:00",
    "provider_name": "Dr. Sample",
    "location_name": "Main clinic"
  },
  "outside_visits": [
    {
      "id": "<visit id>",
      "title": "Urgent care visit",
      "date": "2026-12-05",
      "source_name": "Sample Health"
    }
  ],
  "medicines": {
    "items": [],
    "active_count": 4,
    "action_needed_count": 1
  },
  "supplements": [
    "Vitamin D"
  ]
}
```

| Field | Type | Notes |
|---|---|---|
| upcoming | object \| null | `null` when nothing is coming up. `start_at` is UTC; the app shows it on the clinic's clock with `utc_offset` (`""`: the phone's clock). |
| outside_visits | object[] \| null | Last 30 days, at most 2. `[]`: none. `null`: can't be told yet (the practice's own health system isn't set up), so the card is hidden. |
| medicines.items | object[] | At most 3 active medicines, those needing an answer first. The same shape as MED-01. The counts leave out supplements. |
| supplements | string[] | Names of the active supplements; the card's footnote. |

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | tenant_header_missing |  |
| 401 | token_not_valid | Refresh the token. |
| 403 | consent_required | Open the consent screen, then retry. |

### APPT-01 · GET `/api/v1/patient/appointments/`

**Appointments**

- **Stories:** INLAY-427
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Home

Upcoming (earliest first) or past (newest first) appointments, with both tab counts. Merged to the backend's `dev` on 2026-12-17 (PR #39, tags `patient-record` and `patient-medicines`).

**Used for:** Not used by a Milestone 1 screen yet: Home → Upcoming → **See all** opens the To do tab, and Home's card comes from HOME-01.

**Parameters**

| Name | Type | Notes |
|---|---|---|
| when | "upcoming" \| "past" | Default `upcoming`. |
| page / page_size | number | Default 15, max 100. |

**Response `200`**

```json
{
  "count": 1,
  "next": null,
  "previous": null,
  "counts": {
    "upcoming": 2,
    "past": 9
  },
  "results": [
    {
      "id": "<appointment id>",
      "title": "Annual physical",
      "type": "Physical",
      "start_at": "2026-12-22T17:30:00Z",
      "utc_offset": "-08:00",
      "provider_name": "Dr. Sample",
      "location_name": "Main clinic",
      "status": "booked",
      "end_at": "2026-12-22T18:00:00Z",
      "care_setting": "",
      "reason": "Yearly check",
      "preparation": "Do not eat for 8 hours before.",
      "source_name": "Sample Health",
      "outside_clinic": false
    }
  ]
}
```

| Field | Type | Notes |
|---|---|---|
| start_at / end_at | string \| null | UTC. Show on the clinic's clock with `utc_offset`. |
| status | string | `proposed`, `pending`, `booked`, `arrived`, `checked-in`, `waitlist`, `fulfilled`, `cancelled`, `noshow`. A cancelled or missed one is in **past** even if its date is ahead. |
| care_setting | string | Usually `""` today; don't depend on it. |

**Notes**

- Paged: `?page=` and `?page_size=` (default 15, max 100); the body is `{ count, next, previous, results }`. **Swagger shows a plain array** and leaves out `page`, `page_size` and `counts`, so the app calls it by hand, not through the generated client.

### APPT-02 · GET `/api/v1/patient/appointments/{id}/`

**One appointment**

- **Stories:** INLAY-427
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Home

One appointment, the same shape as an APPT-01 item.

**Used for:** Not used by a Milestone 1 screen yet (Home's Upcoming row opens nothing).

**Parameters**

| Name | Type | Notes |
|---|---|---|
| id (path) | string |  |

**Response `200`**

```json
{
  "id": "<appointment id>",
  "title": "Annual physical",
  "type": "Physical",
  "start_at": "2026-12-22T17:30:00Z",
  "utc_offset": "-08:00",
  "provider_name": "Dr. Sample",
  "location_name": "Main clinic",
  "status": "booked",
  "end_at": "2026-12-22T18:00:00Z",
  "care_setting": "",
  "reason": "Yearly check",
  "preparation": "Do not eat for 8 hours before.",
  "source_name": "Sample Health",
  "outside_clinic": false
}
```


**Errors**

| Status | Code | When |
|---|---|---|
| 404 | not_found | Not this patient's, or doesn't exist. |

## Notifications

### NOT-01 · GET `/api/v1/patient/notifications/`

**Notifications feed**

- **Stories:** INLAY-429, INLAY-422
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Notifications

What Inlay has told the patient, newest first, one page at a time, with the inbox's unread count. The app groups by day (Today, Yesterday, Earlier).

**Used for:** Notifications: the list of cards. Home: the red bell count (`unread_count`).

**Parameters**

| Name | Type | Notes |
|---|---|---|
| unread | boolean | Only unread ones. The app doesn't send it. |

**Response `200`**

```json
{
  "count": 12,
  "next": null,
  "previous": null,
  "unread_count": 5,
  "results": [
    {
      "id": "<uuid>",
      "category": "tests",
      "title": "New lab results",
      "body": "Your lipid panel is in.",
      "target_type": "lab_result",
      "target_id": "<uuid>",
      "created_at": "2026-12-04T08:30:00Z",
      "read_at": null
    }
  ]
}
```

| Field | Type | Notes |
|---|---|---|
| unread_count | number | The bell's number. |
| results[].read_at | string \| null | Null while unread. |
| results[].target_type / target_id | string / uuid \| null | What tapping opens. The app opens `biomarker` / `lab_result`, `medication`, `appointment` and `record_item` targets; otherwise the category decides (record news opens the Record tab, tasks and reminders open To do). |
| results[].body | string | Catalog text, never PHI. |

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | tenant_header_missing |  |
| 401 |  | Missing or expired token. |

**Notes**

- Empty feed: the app shows "No notifications yet".
- **Question for the backend:** list the `target_type` values the app should expect.
- Only the first page is loaded; `next` is kept for paging later.

### NOT-02 · POST `/api/v1/patient/notifications/{notification_id}/read/`

**Mark one read**

- **Stories:** INLAY-429
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Notifications

Marks one notification as read.

**Used for:** Notifications: tapping a card (before opening what it is about).

**Parameters**

| Name | Type | Notes |
|---|---|---|
| notification_id (path) | uuid |  |

**Request body:** none.

**Response `200`**

```json
{
  "id": "<uuid>",
  "read_at": "2026-12-04T09:00:00Z"
}
```

| Field | Type | Notes |
|---|---|---|
| (body) | object | The notification, as in NOT-01's `results[]`. |

**Errors**

| Status | Code | When |
|---|---|---|
| 404 | not_found |  |

### NOT-03 · POST `/api/v1/patient/notifications/read-all/`

**Mark all read**

- **Stories:** INLAY-429
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Notifications

Marks every notification as read and clears the bell count.

**Used for:** Notifications: **Mark all read**.

**Request body:** none.

**Response `200`**

```json
{
  "updated": 5
}
```

| Field | Type | Notes |
|---|---|---|
| updated | number | How many were marked read. |

### NOT-04 · POST `/api/me/push-tokens`

**Register for push**

- **Stories:** INLAY-376, INLAY-429
- **Auth:** Bearer access token
- **Screens:** Building your record / Your record is ready

Registers the phone for push notifications. Needed to say "Your record is ready" (INLAY-376) and for the notification feed's alerts.

**Used for:** No screen: the app registers after sign-in once the patient allows notifications.

**Request body**

```json
{
  "token": "ExponentPushToken[xxxxxxxx]",
  "platform": "ios",
  "deviceId": "6F1C2A9E-..."
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| token | string | yes | Expo push token. |
| platform | "ios" \| "android" | yes |  |
| deviceId | string | yes |  |

**Response `204`:** no body.

**Notes**

- A push, text or email must **never** carry a health detail (spec). Send a generic line and let the app load the detail after sign-in.
- AUTH-09 (log out) removes the device's token.

## Record and medicines

### REC-01 · GET `/api/record/timeline`

**Chronological record**

- **Stories:** INLAY-452
- **Auth:** Bearer access token
- **Screens:** Record

The patient's whole record in date order: labs, vitals, medicines, visits, imaging (including DEXA) and more, each with where it came from.

**Used for:** Replaced by REC-08 (the Timeline). Kept for the numbering.

**Parameters**

| Name | Type | Notes |
|---|---|---|
| types | string | Comma list of types to include. Omit for all. |
| from / to | string (date) |  |
| limit | number | Default 30. |
| cursor | string |  |

**Response `200`**

```json
{
  "items": [
    {
      "id": "rec_17",
      "type": "visit",
      "title": "Urgent care visit",
      "date": "2025-06-03",
      "summary": "Scripps Memorial Hospital",
      "source": {
        "name": "Scripps Memorial Hospital",
        "kind": "outside"
      },
      "valueText": null
    },
    {
      "id": "bm_ldl_5",
      "type": "lab",
      "title": "LDL cholesterol",
      "date": "2026-08-14",
      "summary": "162 mg/dL",
      "source": {
        "name": "Quest Diagnostics",
        "kind": "lab"
      },
      "valueText": "162 mg/dL"
    }
  ],
  "nextCursor": "c_9ab"
}
```

| Field | Type | Notes |
|---|---|---|
| type | string | `lab`, `vital`, `medication`, `visit`, `condition`, `allergy`, `immunization`, `procedure`, `imaging`, `document`. |
| source.kind | "clinic" \| "outside" \| "lab" \| "patient" | `patient` means added by the patient (Milestone 2). |
| valueText | string \| null | Display value for results. |

### REC-02 · GET `/api/v1/patient/biomarkers/`

**Biomarker tracker**

- **Stories:** INLAY-453
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Record

The patient's biomarkers with their newest results, the score, the counts and the categories. Not paged.

**Used for:** Record tab → Biomarkers: one row per biomarker (name, latest value and unit, arrow, small chart, status tag, date) and the category chips. Out of range first, then borderline, in range and not graded (the app sorts).

**Parameters**

| Name | Type | Notes |
|---|---|---|
| category | "cardiometabolic" \| "lipids" \| "hormones" \| "thyroid" \| "inflammation" \| "liver" \| "kidney" \| "blood_count" \| "nutrients" | Omit for all. The app filters on the device and doesn't send it. |
| watch | boolean | Only the biomarkers to watch. Not used by the app yet. |

**Response `200`**

```json
{
  "score": {
    "value": 60,
    "graded": 4,
    "in_range": 1,
    "borderline": 1,
    "out_of_range": 2,
    "history": [
      {
        "date": "2026-08-14",
        "value": 60
      }
    ]
  },
  "counts": {
    "total": 5,
    "to_watch": 3,
    "in_range": 1,
    "borderline": 1,
    "out_of_range": 2
  },
  "categories": [
    {
      "value": "lipids",
      "label": "Lipids",
      "score": 33,
      "count": 3
    }
  ],
  "biomarkers": [
    {
      "id": "<biomarker id>",
      "code": "ldl_c",
      "name": "LDL cholesterol",
      "category": "lipids",
      "unit": "mg/dL",
      "latest": {
        "value": "162.00",
        "collected_at": "2026-08-14T10:00:00Z",
        "status": "out_of_range",
        "not_graded_reason": "",
        "lab_flag": "above",
        "needs_review": true,
        "original_value": "162.00",
        "original_unit": "mg/dL",
        "source_name": "Sample Lab",
        "source_type": "lab"
      },
      "previous": {
        "value": "150.00",
        "collected_at": "2024-05-14T10:00:00Z",
        "status": "out_of_range"
      },
      "recent": [
        "<up to 6 results like latest, newest first>"
      ],
      "target": {
        "low": null,
        "high": "100.00",
        "source": "optimal"
      },
      "lab_range": {
        "low": null,
        "high": "129.00"
      },
      "movement": "rising",
      "meaning": "away",
      "watch_rank": 1,
      "count": 3
    }
  ]
}
```

| Field | Type | Notes |
|---|---|---|
| categories[] | object[] | `value` and `label` make the chips; the app shows only categories with a biomarker that has a result. |
| target | {low, high, source} \| null | "Your range" (physician, else HOL optimal, else lab). Either side may be null. Gives the range bar and "Above / Below target". |
| recent[] | ResultPoint[] | Newest 6 results with a number, **newest first**. The list row draws them as the small chart. |
| ResultPoint.status | "in_range" \| "borderline" \| "out_of_range" \| "" | "" = not graded (`not_graded_reason` says why): the app shows "Not graded" in grey. |
| ResultPoint.value | decimal string \| null | In the biomarker's unit; null when it couldn't be converted. The app skips results without a number. |
| movement | "rising" \| "falling" \| "steady" \| "unknown" | The trend badge and arrow. |
| latest.needs_review | boolean | Shows "Dr. Patel will review this result." on the biomarker page. |

**Notes**

- Integrated 2026-12-17 (`USE_MOCK_RECORD` off), tested against the dev backend. Shapes from the generated schema (`PatientBiomarkerList`).
- A biomarker with no numeric result isn't listed (nothing to draw).
- Not used yet: `score`, `counts`, `meaning`, `watch_rank`, `lab_range`. Home's trends card still uses sample data.
- **Free patients** only get out-of-range and borderline results here; in-range results are for members (spec). The backend should apply this by `membership.status`.

### REC-03 · GET `/api/v1/patient/biomarkers/{id}/`

**Biomarker details**

- **Stories:** INLAY-454
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Biomarker details

One biomarker with its results, newest first (at most 200).

**Used for:** Marker page (e.g. LDL cholesterol): the status and trend badges, the value, the takeaway ("Up from 128 in Apr 2022, across 3 results."), the range bar and the **Over time** chart.

**Parameters**

| Name | Type | Notes |
|---|---|---|
| id (path) | string | A REC-02 biomarker's `id`. |

**Response `200`**

```json
{
  "(same as a REC-02 biomarker)": "…",
  "patient_description": "",
  "optimal_range": {
    "low": null,
    "high": "100.00"
  },
  "physician_range": null,
  "first": {
    "value": "128.00",
    "collected_at": "2022-04-19T10:00:00Z",
    "status": "borderline"
  },
  "points": [
    "<every result like latest, newest first>"
  ]
}
```

| Field | Type | Notes |
|---|---|---|
| points[] | ResultPoint[] | Every result, newest first. The app draws the ones with a number, oldest to newest. |
| patient_description | string | Not shown yet. |
| optimal_range / physician_range | {low, high} \| null | Not shown yet; `target` is the one the app draws. |

**Errors**

| Status | Code | When |
|---|---|---|
| 404 | not_found | Unknown id. The app shows "We couldn't find that result". |

**Notes**

- Integrated 2026-12-17 (`USE_MOCK_RECORD` off), tested against the dev backend.
- The app works out the takeaway sentence from the results and `movement`. A biomarker without a `target` gets no range bar.
- Not in the backend: clinical zones (HbA1c Normal / Prediabetes / Diabetes), home-kit results and a method note. The app shows them only in sample data.

### REC-04 · GET `/api/record/reports/{id}`

**Imaging report**

- **Stories:** INLAY-454, INLAY-455
- **Auth:** Bearer access token
- **Screens:** Imaging report

One imaging report written up for the patient.

**Used for:** Imaging report: **From / Date / Ordered by**, **In plain words**, and the report images.

**Parameters**

| Name | Type | Notes |
|---|---|---|
| id (path) | string |  |

**Response `200`**

```json
{
  "id": "rpt_2024-09-24-ct-chest",
  "title": "CT chest",
  "from": "Scripps Memorial Hospital",
  "date": "2024-09-24",
  "orderedBy": "Dr. Lee",
  "summary": "A short summary of the finding in plain words.",
  "images": [
    {
      "url": "https://cdn.inlay.example.com/r/1.jpg",
      "width": 1600,
      "height": 2000
    }
  ]
}
```

| Field | Type | Notes |
|---|---|---|
| images[] | object[] | Signed, expiring URLs. Pages swipe one at a time and open full screen. |

**Errors**

| Status | Code | When |
|---|---|---|
| 404 | NOT_FOUND |  |

### REC-05 · GET `/api/v1/patient/record/categories/`

**Record sections and counts**

- **Stories:** INLAY-456
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Record

All six sections of the record in display order, with a count each (0 included). Merged to the backend's `dev` on 2026-12-17 (PR #39, tags `patient-record` and `patient-medicines`).

**Used for:** Record tab: the category chips (Biomarkers, Tests and orders, Medicines, Conditions, Visits, Allergies).

**Response `200`**

```json
{
  "categories": [
    {
      "key": "biomarkers",
      "label": "Biomarkers",
      "count": 24
    },
    {
      "key": "tests",
      "label": "Tests and orders",
      "count": 6
    },
    {
      "key": "medicines",
      "label": "Medicines",
      "count": 7
    },
    {
      "key": "conditions",
      "label": "Conditions",
      "count": 5
    },
    {
      "key": "visits",
      "label": "Visits",
      "count": 14
    },
    {
      "key": "allergies",
      "label": "Allergies",
      "count": 2
    }
  ]
}
```

| Field | Type | Notes |
|---|---|---|
| key | string | `biomarkers` → REC-02; `medicines` → MED-01; the others → REC-06 `?kind=<key>`. |
| count | number | `medicines` counts active and past medicines and supplements. |

**Notes**

- Immunizations and procedures aren't in the backend yet: the app has no chips for them.

### REC-06 · GET `/api/v1/patient/record/items/`

**A section's items**

- **Stories:** INLAY-456
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Record

The items in one section, newest first; items without a date come last.

**Used for:** Record tab: the list under each chip (Tests and orders, Conditions, Visits, Allergies).

**Parameters**

| Name | Type | Notes |
|---|---|---|
| kind | "tests" \| "conditions" \| "visits" \| "allergies" | Required. |
| page / page_size | number | Default 15, max 100. |

**Response `200`**

```json
{
  "count": 1,
  "next": null,
  "previous": null,
  "results": [
    {
      "id": "<item id>",
      "kind": "lab_report",
      "title": "Lipid panel",
      "meta": "Sample Lab",
      "date": "2026-11-30",
      "source_name": "Sample Health",
      "outside_clinic": false
    }
  ]
}
```

| Field | Type | Notes |
|---|---|---|
| kind | "lab_report" \| "imaging_report" \| "condition" \| "visit" \| "allergy" | **Not the section's kind**: the row's own kind, which REC-07 is fetched by. |
| meta | string | The line under the title; may be `""`. The app adds the date. |
| date | string \| null | A calendar day to show as is. |
| outside_clinic | boolean \| null | `true`: the "Outside your clinic" badge. `false` or `null` (can't be told yet): no badge. |

**Notes**

- Paged: `?page=` and `?page_size=` (default 15, max 100); the body is `{ count, next, previous, results }`. **Swagger shows a plain array** and leaves out `page`, `page_size` and `counts`, so the app calls it by hand, not through the generated client.

### REC-07 · GET `/api/v1/patient/record/items/{kind}/{id}/`

**Record item details**

- **Stories:** INLAY-455
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Record item details

One item (lab report, imaging report, condition, visit, allergy), all in one shape so one screen shows them all.

**Used for:** Record item details: the "Outside your clinic" badge, the facts card, a lab report's **Results** (each opening its biomarker), a report's **Conclusion**, and the **Source** card. Also opened from Home's outside visits and the timeline.

**Parameters**

| Name | Type | Notes |
|---|---|---|
| kind (path) | string | The row's `kind` from REC-06 or the timeline's `opens.kind`. |
| id (path) | string |  |

**Response `200`**

```json
{
  "id": "<item id>",
  "kind": "lab_report",
  "title": "Lipid panel",
  "date": "2026-11-30",
  "outside_clinic": false,
  "text": "",
  "facts": [
    {
      "key": "collected",
      "label": "Collected",
      "value": "2026-11-30",
      "value_type": "date"
    },
    {
      "key": "lab",
      "label": "Lab",
      "value": "Sample Lab",
      "value_type": "text"
    }
  ],
  "results": [
    {
      "name": "LDL cholesterol",
      "value": "162",
      "value_text": "",
      "unit": "mg/dL",
      "normal_range": "0-99",
      "flag_name": "High",
      "status": "out_of_range",
      "biomarker_id": "<biomarker id>"
    }
  ],
  "source": {
    "name": "Sample Health",
    "last_updated": "2026-12-01T09:00:00Z"
  }
}
```

| Field | Type | Notes |
|---|---|---|
| facts[] | object[] | In order; empty facts are left out. A `value_type` of `date` is shown as a date. |
| results[] | object[] | Lab reports only, else `[]`. When `value` is null the app shows `value_text` ("<5", "Negative"). |
| results[].status | "in_range" \| "borderline" \| "out_of_range" \| "" | `""`: not graded, no colour. |
| text | string | A lab or imaging report's conclusion, else `""`. |

**Errors**

| Status | Code | When |
|---|---|---|
| 404 | not_found | The app shows "We couldn't find that item". |

**Notes**

- Report files (imaging pages) can't be viewed or downloaded yet: imaging reports open this page, not REC-04.

### REC-08 · GET `/api/v1/patient/record/timeline/`

**The record's timeline**

- **Stories:** INLAY-452
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Timeline (chronological record)

Everything in the record that happened on a date, newest first: labs, vitals, medicines, imaging and visits.

**Used for:** Record → **Timeline**: kind chips, then the entries by year. A day of results opens in place; any other entry opens its page.

**Parameters**

| Name | Type | Notes |
|---|---|---|
| kind | "labs" \| "vitals" \| "medicines" \| "imaging" \| "visits" | Omit for all (the app filters on its side). |
| page / page_size | number | Default 15, max 100. |

**Response `200`**

```json
{
  "count": 1,
  "next": null,
  "previous": null,
  "results": [
    {
      "id": "<item id>",
      "kind": "labs",
      "date": "2026-11-30",
      "title": "Lipid panel",
      "detail": "Sample Lab",
      "source_name": "Sample Health",
      "outside_clinic": false,
      "readings": [
        {
          "name": "LDL cholesterol",
          "value": "162",
          "unit": "mg/dL",
          "status": "out_of_range",
          "biomarker_id": "<biomarker id>"
        }
      ],
      "opens": {
        "kind": "lab_report",
        "id": "<item id>"
      }
    }
  ]
}
```

| Field | Type | Notes |
|---|---|---|
| readings[] | object[] | Labs and vitals only. `value` is text to show as is ("140/80", "<5"); vitals have no status. |
| opens | object \| null | `null` (vitals): nothing. `kind: medicine`: MED-02. Any other kind: REC-07 `record/items/{kind}/{id}/`. |

**Notes**

- Paged: `?page=` and `?page_size=` (default 15, max 100); the body is `{ count, next, previous, results }`. **Swagger shows a plain array** and leaves out `page`, `page_size` and `counts`, so the app calls it by hand, not through the generated client.
- Conditions, allergies and anything without a date aren't on the timeline. Procedures and immunizations aren't in the backend yet.

### MED-01 · GET `/api/v1/patient/medications/`

**Medicines and supplements**

- **Stories:** INLAY-428, INLAY-457
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Home, Your medicines

Every medicine and supplement. The server merges every health system's list into one entry per medicine, says when the lists disagree, and when to ask the patient. Merged to the backend's `dev` on 2026-12-17 (PR #39, tags `patient-record` and `patient-medicines`).

**Used for:** Record → Medicines and Your medicines: the **Action needed / Active / Past** chips, the "Records differ" cards with each list side by side, and the supplements.

**Parameters**

| Name | Type | Notes |
|---|---|---|
| status | "action_needed" \| "active" \| "past" | Omit for all; `active` includes those needing action. The app loads all and splits them itself. |
| kind | "medicine" \| "supplement" | Omit for both. |
| page / page_size | number | Default 15, max 100. |

**Response `200`**

```json
{
  "count": 1,
  "next": null,
  "previous": null,
  "counts": {
    "action_needed": 1,
    "active": 4,
    "past": 2
  },
  "results": [
    {
      "id": "<medication id>",
      "kind": "medicine",
      "name": "Atorvastatin 20 mg tablet",
      "is_current": true,
      "dose": "20",
      "dose_unit": "mg",
      "dose_text": "",
      "frequency": "Once daily",
      "prescriber_name": "Dr. Sample",
      "records_differ": true,
      "difference": "dose_or_frequency",
      "needs_answer": true,
      "answer": null,
      "versions": [
        {
          "id": "<medication id>",
          "origin": "your_clinic",
          "source_name": "Sample Clinic",
          "name": "Atorvastatin 20 mg tablet",
          "is_current": true,
          "dose": "20",
          "dose_unit": "mg",
          "dose_text": "",
          "frequency": "Once daily",
          "instructions": "Take in the evening",
          "prescriber_name": "Dr. Sample",
          "date": "2026-10-01",
          "end_date": null,
          "stop_reason": "",
          "notes": []
        }
      ]
    }
  ]
}
```

| Field | Type | Notes |
|---|---|---|
| versions[] | object[] | What each list says, main one first. The top-level name and dose are the main one's. |
| versions[].origin | "your_clinic" \| "other_provider" \| "you" \| "unknown" | The app names the list "Dr. Patel's list", the provider's `source_name`, or "Told by you". |
| records_differ | boolean \| null | Show the tag only for `true`; `null`: can't be told yet. |
| needs_answer | boolean | Drives **Action needed** (not `records_differ`: lists can still differ after an answer). |
| answer | object \| null | The last answer (`answer`, `detail`, `stopped_reason`, `note`, `answered_at`, `is_current`). `is_current: false` once a list changed after it: the app asks again. |
| dose / dose_text | string \| null / string | A supplement's dose is free text in `dose_text`; decimals are strings. |

**Notes**

- Paged: `?page=` and `?page_size=` (default 15, max 100); the body is `{ count, next, previous, results }`. **Swagger shows a plain array** and leaves out `page`, `page_size` and `counts`, so the app calls it by hand, not through the generated client.
- The top-level `id` can change when another list's entry becomes the main one; old ids keep working in the URL, but the app never stores them.
- A medicine answered `stopped` or `never_started` stays **Active** (the health system's list is unchanged); a supplement moves to Past.
- Also available, not used in Milestone 1: `POST /api/v1/patient/supplements/` (`name`, `dose`, `frequency`; `409 supplement_exists`) for **Add to your record** (Milestone 2), and vitals (`GET /api/v1/patient/vitals/`, `vitals/{vital_type}/`).

### MED-02 · GET `/api/v1/patient/medications/{id}/`

**One medicine**

- **Stories:** INLAY-457
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Medicine details

One medicine, the same shape as an MED-01 item.

**Used for:** Medicine details: the status badge, the facts card (medication, dose, listed by, date, other lists), "You said", "Confirmed", and **Update what you take**.

**Parameters**

| Name | Type | Notes |
|---|---|---|
| id (path) | string |  |

**Response `200`**

```json
{
  "id": "<medication id>",
  "kind": "medicine",
  "name": "Atorvastatin 20 mg tablet",
  "is_current": true,
  "dose": "20",
  "dose_unit": "mg",
  "dose_text": "",
  "frequency": "Once daily",
  "prescriber_name": "Dr. Sample",
  "records_differ": true,
  "difference": "dose_or_frequency",
  "needs_answer": true,
  "answer": null,
  "versions": [
    {
      "id": "<medication id>",
      "origin": "your_clinic",
      "source_name": "Sample Clinic",
      "name": "Atorvastatin 20 mg tablet",
      "is_current": true,
      "dose": "20",
      "dose_unit": "mg",
      "dose_text": "",
      "frequency": "Once daily",
      "instructions": "Take in the evening",
      "prescriber_name": "Dr. Sample",
      "date": "2026-10-01",
      "end_date": null,
      "stop_reason": "",
      "notes": []
    }
  ]
}
```


**Errors**

| Status | Code | When |
|---|---|---|
| 404 | not_found |  |

### MED-03 · POST `/api/v1/patient/medications/{id}/answer/`

**How the patient takes it**

- **Stories:** INLAY-457
- **Auth:** Bearer access token + `Tenant-Name` header (the practice's organization ID: sign-in's `user.organization_id`)
- **Screens:** Your medicines, Medicine details

The patient says how they actually take a medicine. The provider sees it; `side_effect` alerts them.

**Used for:** Your medicines and Medicine details: **Taking as listed**, **Taking differently**, **I stopped it**, **I never started it** (the Update sheet).

**Parameters**

| Name | Type | Notes |
|---|---|---|
| id (path) | string |  |

**Request body**

```json
{
  "answer": "stopped",
  "stopped_reason": "side_effect",
  "note": "Felt dizzy"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| answer | "as_listed" \| "differently" \| "stopped" \| "never_started" | yes |  |
| detail | string (max 500) | only with `differently` | Required then; a value with any other answer is a 400. |
| stopped_reason | "doctor_told_me" \| "ran_out" \| "side_effect" \| "other" | only with `stopped` | Required then. The app's "Something else" sends `other`. |
| note | string (max 1,000) | no | Always allowed. |

**Response `201`**

```json
{
  "answered_at": "2026-12-17T10:00:00Z"
}
```

| Field | Type | Notes |
|---|---|---|
| answered_at | string (ISO 8601) | The app then reloads the medicines (and Home). |

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | validation_error | A required field is missing, or a field that must be blank was sent. |

**Notes**

- Sending the same answer twice is safe: the first one is returned.

## Devices

### DEV-01 · GET `/api/devices/providers`

**Wearable providers**

- **Stories:** INLAY-411
- **Auth:** Bearer access token
- **Screens:** Devices

The wearables and devices a patient can connect through Terra.

**Used for:** Devices screen (not designed yet): the list of devices to add (watch, ring, scale).

**Response `200`**

```json
{
  "providers": [
    {
      "id": "APPLE",
      "name": "Apple Health",
      "kind": "phone"
    },
    {
      "id": "OURA",
      "name": "Oura",
      "kind": "ring"
    },
    {
      "id": "WITHINGS",
      "name": "Withings",
      "kind": "scale"
    }
  ]
}
```

| Field | Type | Notes |
|---|---|---|
| id | string | Terra's provider code. |
| kind | string | `watch`, `ring`, `scale`, `bp_cuff`, `phone`. |

**Notes**

- **Open question:** the spec shows devices as part of the paid plan, but INLAY-411 is a Milestone 1 patient story. Confirm who may connect a device.

### DEV-02 · POST `/api/devices/connections`

**Connect a device**

- **Stories:** INLAY-411
- **Auth:** Bearer access token
- **Screens:** Devices

Starts a Terra connection for one provider and returns the URL the patient uses to sign in to it.

**Used for:** Devices: tapping a device.

**Request body**

```json
{
  "provider": "OURA",
  "redirectUri": "inlay://devices/callback"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| provider | string | yes | From DEV-01. |
| redirectUri | string | yes |  |

**Response `201`**

```json
{
  "connectionId": "dc_44f",
  "authUrl": "https://widget.tryterra.co/session/...",
  "expiresIn": 900
}
```

| Field | Type | Notes |
|---|---|---|
| authUrl | string | Opened in an in-app browser (Terra widget session). |

**Notes**

- Terra reports success to the backend by webhook; the backend then redirects the patient to `inlay://devices/callback?status=success`. The app refreshes with DEV-03.

### DEV-03 · GET `/api/devices/connections`

**Connected devices and sync status**

- **Stories:** INLAY-412
- **Auth:** Bearer access token
- **Screens:** Devices

Every connected device with its connection and sync state.

**Used for:** Devices (and the Devices group in Access): each device with its status and last sync.

**Response `200`**

```json
{
  "connections": [
    {
      "id": "dc_44f",
      "provider": "OURA",
      "name": "Oura",
      "status": "connected",
      "lastSyncAt": "2026-12-04T09:58:00Z",
      "dataTypes": [
        "sleep",
        "activity",
        "heart_rate"
      ]
    }
  ]
}
```

| Field | Type | Notes |
|---|---|---|
| status | "connecting" \| "connected" \| "syncing" \| "error" \| "disconnected" |  |
| lastSyncAt | string \| null |  |
| error | string | Present when `status` is `error`: the reason, in plain words the app can show. |

### DEV-04 · DELETE `/api/devices/connections/{id}`

**Disconnect a device**

- **Stories:** INLAY-412
- **Auth:** Bearer access token
- **Screens:** Devices

Disconnects one device and stops its data.

**Used for:** Devices: **Disconnect** on a device.

**Parameters**

| Name | Type | Notes |
|---|---|---|
| id (path) | string | The connection id. |

**Response `204`:** no body.

**Notes**

- Data already collected stays in the record.

## 6. Changes the app will make

The app's mock service layer was written before this contract. These are the app-side changes it implies, so nothing here needs to be changed by the backend to match the app:

- Rename `unreadCount` to `unreadNotifications` in the Home response.
- Register the phone for push (`POST /patient/push-devices/`) and remove it on sign-out, once push is set up.
- Move "What matters most" (ONB-12) to a backend endpoint once one exists.

## 7. Open questions

| Topic | Question |
|---|---|
| Skipping Connect your records | The prototype lets the patient continue without connecting; the backend keeps `onboarding.step` at `connect_records` until a hospital is connected. Is skipping allowed (a "skipped" flag)? (ONB-08) |
| Return to the app after the hospital login | `EHR_APP_RETURN_URL` isn't set yet. The app is ready for `inlay://ehr-connect?status=ok&connection_id=…`; until then the patient closes the browser and the app polls (ONB-13). |
| Oracle Health | Shown in the prototype, not offered by the backend yet (ONB-07). |
| Password reset | A 6-digit code in the app, or an email link? The contract assumes a code (AUTH-07, AUTH-08). |
| Token lifetimes | Proposed: access token 15 minutes, rotating refresh token (30 days), and the session ends after 15 minutes with no authenticated call. Confirm. |
| Date format | Dates of birth travel as `YYYY-MM-DD`. The app shows MM/DD/YYYY and converts. |
| Who may connect devices | The spec shows devices as part of the paid plan, but INLAY-411 is a Milestone 1 patient story (DEV-01 to DEV-04). |
| Apple Health | The building screen shows an "Apple Health" source. Is it a Terra provider or read on the phone? It decides who sends its records (ONB-10). |
| Push notifications | "Your health record is ready" is pushed (FCM). The app has no push setup yet: it needs expo-notifications, Firebase config and a new build before `POST /patient/push-devices/` can be wired. |
| Home as one call | Keep `GET /api/home` as one composite call, or split it into ME-01, APPT-01, MED-01 and NOT-01? The app can do either. |
| Clinical status words | Out-of-range, borderline and in-range status, targets and the "Above target" wording must come from the clinic's data, not be computed in the app (REC-02, REC-03). |
| Legal documents | Maintained and versioned in the HOL portal (ONB-04, ONB-05). The wording is placeholder today. |
| Who calls the invitation API | The practice portal, the EHR integration, or an admin tool (INV-01)? |
| Image and report URLs | Photos and report images should be short-lived signed URLs (ME-01, REC-04). |

## 8. Not in this milestone

These need APIs later and are **not** specified here: adding to the record by photo or typing (INLAY-458 to 461, 682), alerts and notification preferences (485, 486), Ask Inlay and voice chat (606 to 618, 674, 678), today's plan, history, progress and outlook (685 to 739), the To do tab and booking (593 to 605), the care catalog, enrolment, payment, billing and refunds (891 to 942), the member app tour (424) and cancelled membership (426).
