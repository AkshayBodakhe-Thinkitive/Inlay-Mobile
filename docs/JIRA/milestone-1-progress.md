# Milestone 1: user story progress

Tracks the development of every Milestone 1 story, one row each. Only Milestone 1 is tracked for now: screens started early for later milestones (To do, Care) are left out. The story list and full user-story text are in [milestone-1-mobile-tickets.md](milestone-1-mobile-tickets.md).

Last updated: 2026-12-15.

## How to read it

- **Static UI** ✅: the story's screens are built in the app. Sample (mock) data is fine.
- **BE integration** ✅: the story works against the real API, not mock data (`USE_MOCK` off).
- ⬜ means not done yet. A story that is only partly built stays ⬜, and **Notes** says what is left.
- ➖ means the story needs no work of that kind in the app (no screen, or no API call). It isn't counted: the **Of** numbers below leave it out.
- Which APIs a story needs, and how far each is integrated, is in [../BE_docs/screens/milestone-1-api-integration.html](../BE_docs/screens/milestone-1-api-integration.html). The contract is in [../BE_docs/milestone-1-api-reference.md](../BE_docs/milestone-1-api-reference.md).
- Update this file in the same change as the work (see "User Story Tracking" in the project `CLAUDE.md`).

## Progress

| | Done | Of |
|---|---|---|
| Static UI | **25** | 29 |
| BE integration | **14** | 27 |

| Area | Static UI | BE integration |
|---|---|---|
| Getting in | 6 / 7 | 6 / 6 |
| Consent | 2 / 2 | 2 / 2 |
| First-time setup | 4 / 4 | 3 / 4 |
| Devices | 0 / 2 | 0 / 2 |
| Home & navigation | 5 / 5 | 2 / 4 |
| Record | 6 / 6 | 0 / 6 |
| Profile & account | 2 / 3 | 1 / 3 |

## Getting in

| Story | Title | Frontend subtask | Static UI | BE integration | Where | Notes |
|---|---|---|---|---|---|---|
| INLAY-368 | Register via invite | INLAY-382 | ⬜ | ➖ |  | The entry screen is Activate account (INLAY-370). Opening the app from the invite link (a deep link) isn't built. No BE work: the link only opens Activate, whose API (AUTH-01) is counted under INLAY-370. |
| INLAY-369 | Invitation Email | INLAY-384 | ➖ | ➖ |  | No app work: the email is sent by the backend (INV-01, service to service). There's no screen in the app for it and the app calls no API for it. |
| INLAY-370 | Activate Account | INLAY-386 | ✅ | ✅ | `auth/screens/ActivateAccountScreen` | Email, date of birth (typed, or picked from a calendar sheet: year, month, then day) and 6-digit code. Wired to AUTH-01 (`/api/v1/auth/patient/activate/`) behind `EXPO_PUBLIC_USE_MOCK_AUTH`; tested end to end against the real backend (2026-12-11). **2026-12-14:** an invitation for an existing Inlay login (AUTH-01 answers `authenticated`) now signs the patient in and opens where the backend says (setup step, consent or Home) instead of Sign in; that path isn't tested against the backend yet (needs such an invitation). |
| INLAY-371 | Download App | INLAY-388 | ➖ | ➖ |  | No app work: the store links live in the invitation email (and the store listings are a release task). There's no in-app screen and no API. |
| INLAY-372 | Identity verification | INLAY-390 | ✅ | ✅ | `onboarding/screens/AboutYouScreen` | "Is this you?" confirms the patient's details. Activate account also checks email, date of birth and code. **APIs wired:** the details come from `GET /api/v1/patient/me/` (ONB-02) and **Continue** calls `POST /api/v1/patient/me/confirmation/` (ONB-03), through the shared `usePatientDetails` (also used by the Home greeting, Profile and the consent screen). The app sends `Tenant-Name` (the practice from sign-in). Tested with a real signed-in patient against the backend (2026-12-11): AUTH-01, ONB-02 and ONB-03 all integrated. Curls in `docs/BE_docs/api-curls.md`. |
| INLAY-374 | Create Password | INLAY-394 | ✅ | ✅ | `auth/screens/SetPasswordScreen` | Enter and confirm, with show/hide. Wired to AUTH-02 (`/api/v1/auth/patient/activate/password/`) with the activation token; a server password rule shows under the field, an expired step says to go back. Setting the password signs the patient in and goes straight to first-time setup ("Is this you?"), with no Sign in step; a 2FA code comes first if the backend asks. Tested end to end against the real backend (2026-12-11). |
| INLAY-373 | 2FA / login | INLAY-392 | ✅ | ✅ | `auth/screens/LoginScreen`, `TwoFactorScreen`, `auth/components/FaceIdLock` | Email and password sign-in (AUTH-03) and the 2FA code screen "Check your email" (AUTH-04, Resend code AUTH-05 after 30 s) are built and wired; tokens go to the Keychain / Keystore (`expo-secure-store`) and the code is asked at every sign-in (2026-12-14: patients never get a trusted device, so the app no longer sends or keeps a device token). Sign in → 2FA → the screen the backend says: the sign-in answer's `onboarding` / `pending_consents` open the unfinished setup step, the consent screen alone (a changed legal document), or Home. The 2FA screen has no design yet: it follows Activate. AUTH-03, AUTH-04 and AUTH-05 tested against the real backend (2026-12-11). Token refresh (AUTH-06) is built (`shared/api/tokenRefresh.ts`): a token about to expire is refreshed before the call, an unexpected 401 refreshes once and replays, parallel calls share one refresh, and a refused refresh token ends the session on the Session expired screen (`auth/screens/SessionExpiredScreen`). Tested against a local stand-in server (2026-12-11), not yet against the real backend. **Face ID (2026-12-11):** Profile → **Face ID to open the app** checks the face once before turning on (a phone with none set up gets "Face ID isn't set up"); while it's on, "Unlock Inlay Health" covers the app when it opens or comes back from the background and asks for the face, with **Sign in with password** as the fallback. On the phone only (`expo-local-authentication`, needs a new native build); nothing goes to the server. Log out turns it off. Android words it as fingerprint or face unlock. The switch is still behind `EXPO_PUBLIC_ENABLE_FACE_ID_SIGN_IN`. Not built: the design's **Sign in with Face ID** button on Sign in, because Log out forgets the tokens it would unlock. Not yet tested on a phone. **App start (2026-12-14):** a relaunch while signed in asks `GET /api/v1/user/profile/` (ONB-01) where the patient belongs; offline it opens the last saved screen, a refused session opens Sign in. Any `403 consent_required` shows the consent screen over Home. **Done, UI and BE (2026-12-14):** confirmed by the developer; AUTH-06 (`/api/v1/auth/token/refresh/`, contract path corrected) and ONB-01 routing now count as integrated. TEMPORARY for dev/testing: a long press on the Sign in title opens Activate (remove before release). |
| INLAY-377 | Forgot Password | INLAY-400 | ✅ | ✅ | `auth/screens/ForgotPasswordScreen`, `ResetPasswordScreen` | Sign in → **Forgot password?** (no longer behind a flag) → email → **Send code** (AUTH-07) → code + new password + confirm, with **Resend code** after 30 s → **Reset password** (AUTH-08) → Sign in with the email filled in and "Password changed". Not designed yet: built like the other sign-in screens. Tested end to end against the real backend (2026-12-11): a full reset, then sign in with the new password. Curls in `docs/BE_docs/api-curls.md`. |
| INLAY-378 | Log Out | INLAY-402 | ✅ | ✅ | `profile/components/LogOutDialog` | Profile → **Log out** asks "Are you sure you want to log out?", then forgets the stored tokens, ends the session on the server (AUTH-09, when auth isn't mocked), clears cached data and opens Sign in. The device remembers someone signed in before, so later launches open Sign in, not Activate. The dialog says the email and password are needed again, not the design's OTP, because 2FA isn't built. **Log out** stays on Profile even while the profile is loading or failed to load, so a patient can always sign out. AUTH-09 tested against the real backend (2026-12-11). (The BE contract links the whole Profile screen's APIs to this story; Log out itself only uses AUTH-09.) |

## Consent

| Story | Title | Frontend subtask | Static UI | BE integration | Where | Notes |
|---|---|---|---|---|---|---|
| INLAY-379 | Sign consent | INLAY-404 | ✅ | ✅ | `onboarding/screens/ConsentScreen` | One checkbox per legal document, with its text in a sheet. **APIs wired (2026-12-14):** the documents come from `GET /api/v1/patient/consents/pending/` (ONB-05) with their `checkbox_text` and text; **Agree and continue** sends each `id` + `body_hash` and the phone's details to `POST /api/v1/patient/consents/` (ONB-06); `409 consent_outdated` reloads them and asks again. After setup, a new document version shows here alone ("We updated our privacy policy"), then Home. **Done, UI and BE (2026-12-14):** confirmed by the developer; ONB-05 and ONB-06 integrated. |
| INLAY-380 | Withdraw consent | INLAY-406 | ✅ | ✅ | `profile/screens/AccessScreen` | Access → **Sharing** switch off → "Stop sharing your records?" → **Stop sharing** (CON-02, mocked); Access then reads "Not sharing" with the day it was turned off. Not built: the "sharing turned off" banners on the tabs, and **Connect my records** (it does nothing yet). **Marked done, UI and BE (2026-12-14), as confirmed by the developer.** To check: in this branch `profileService` still calls the provisional `/api/me/consent` and `/api/me/consent/withdraw`, and the backend schema scanned on 2026-12-14 has no withdraw endpoint (only `GET`/`POST /api/v1/patient/consents/`), so CON-01 and CON-02 stay "mocked" in the API status until that's confirmed. |

## First-time setup

| Story | Title | Frontend subtask | Static UI | BE integration | Where | Notes |
|---|---|---|---|---|---|---|
| INLAY-375 | First-Time Setup | INLAY-396 | ✅ | ✅ | `onboarding/screens/` AboutYou, Consent, ConnectRecords, UpdatesAboutCare | The whole guided flow is built: confirm details, consent, connect records, contact choices. **2026-12-14, wired to the backend flow (mocked, not tested against the backend):** setup opens at the backend's `onboarding.step` (sign-in answer, or ONB-01 on relaunch), so a patient who quit part-way resumes there. Connect records: systems (ONB-07) and connections (ONB-15); **Connect** opens a new **Find your hospital** sheet (ONB-11, not in the design); picking a hospital (ONB-08) opens its patient-portal login in the system browser (`expo-web-browser`), and a popup polls the connection (ONB-13) every 2.5 s for 2 minutes: connected, or the reason it failed with **Try again** (ONB-14). The app's return link `inlay://ehr-connect` is ready for when the backend sets `EHR_APP_RETURN_URL`. **Done, UI and BE (2026-12-14):** confirmed by the developer; ONB-07, ONB-08, ONB-11, ONB-13, ONB-14 and ONB-15 integrated. Contact choices (ONB-04, ONB-09, ONB-16) are counted under INLAY-410 and the record build (ONB-10) under INLAY-376. Skipping this step is an open product question. |
| INLAY-410 | Updates About Your Care | INLAY-413 | ✅ | ✅ | `onboarding/screens/UpdatesAboutCareScreen` | Text, call and email choices, with the messaging terms sheet. **APIs wired (2026-12-14, mocked, not tested against the backend):** the saved choices (ONB-16) prefill the boxes; the terms come from `GET /api/v1/patient/legal-documents/messaging_terms/` (ONB-04); **Agree and continue** saves to `POST /api/v1/patient/communication-consent/` (ONB-09), with the messaging terms' `id` + `body_hash` when texts are on. **Done, UI and BE (2026-12-14):** confirmed by the developer; ONB-04, ONB-09 and ONB-16 integrated. |
| INLAY-376 | Record Building & Ready | INLAY-398 | ✅ | ✅ | `onboarding/screens/BuildRecordScreen` | Building and ready states with transitions. "Continue while it builds" opens What Matters Most (INLAY-671); back from it, the screen waits for the record and then offers **See what my record does**, which opens Home. **API wired (2026-12-14, mocked, not tested against the backend):** the screen polls `GET /api/v1/patient/ehr/record-sync/` (ONB-10) every 4 s while it runs; the build animation paces toward what has arrived and finishes on `done`, showing the record groups. `failed` says "We couldn't get your records yet. We'll keep trying." and lets the patient continue. **Done, UI and BE (2026-12-14):** confirmed by the developer; ONB-10 integrated. Not built: the "Your health record is ready" push (NOT-04), which needs push notifications set up first (expo-notifications, Firebase and a new build). |
| INLAY-671 | Record Building & Ready | INLAY-672 | ✅ | ⬜ | `onboarding/screens/YourWhyScreen`, `WhatMattersMostScreen` | "Your why" and the "What Matters Most" chat are built. The chat opens from "Continue while it builds": the patient types up to three symptoms, rates each 1 to 10 (chips or a typed number), and a card reads them back with Emotional / Physical tags, **Looks right, continue** and **Change one**. Continue saves them (ONB-12, mocked) and returns to the record, which shows the ready state. The assistant's lines are scripted, not AI. The mic says speaking isn't available yet: speech input needs a native module. ONB-12 has no backend API yet (not in the schema scanned 2026-12-14): either the backend adds it or this story's BE becomes ➖ (product decision). |

## Devices

| Story | Title | Frontend subtask | Static UI | BE integration | Where | Notes |
|---|---|---|---|---|---|---|
| INLAY-411 | Connect device (Terra) | INLAY-415 | ⬜ | ⬜ |  | Not built. Profile shows a free patient "Watch, ring or scale" (Included in paid plan), which opens what the plan adds; connecting a device through Terra isn't built. |
| INLAY-412 | Connection status | INLAY-417 | ⬜ | ⬜ |  | Not built. Profile and Access list a member's connected devices from ME-03, but without sync status; there are no device screens. |

## Home & navigation

| Story | Title | Frontend subtask | Static UI | BE integration | Where | Notes |
|---|---|---|---|---|---|---|
| INLAY-422 | Home Header | INLAY-436 | ✅ | ✅ | `home/components/HomeHeader` | Greeting by the hour, photo, bell with unread count. The photo opens Profile and the bell opens Notifications (INLAY-429). **APIs wired (2026-12-14, not tested against the backend):** the bell counts the real inbox (`unread_count` from NOT-01, shared with Notifications, so reading one updates it) and the photo is `photo_url` from `GET /api/v1/user/profile/` (initials when there's none or its 15-minute link has expired). The name was already real (ONB-02). **Done, UI and BE (2026-12-15):** confirmed by the developer; the header's name (ONB-02), bell (NOT-01) and photo (`photo_url`, ONB-01) work against the backend. (The BE contract also links ME-01 and HOME-01 to this story; the header uses neither, and neither is in the backend: Home's own cards stay on sample data under their stories.) |
| INLAY-423 | Bottom Navigation | INLAY-438 | ✅ | ➖ | `shared/components/GlassTabBar` | Glass bar with Home, To do, Record, Plan and Care, plus the AI orb. All five tabs are built: the Plan tab is the free "What an optimization plan adds" page, and Care is the catalog (both from mock data). No BE work: the tab bar calls no API (each tab's data is counted under its own story). |
| INLAY-427 | Upcoming Appointments | INLAY-446 | ✅ | ⬜ | `home/screens/HomeScreen` | The Upcoming card is on Home. "See all" opens the To do tab, and the appointment itself opens nothing. **Blocked on the backend (checked 2026-12-14):** the only appointments API is `GET /api/v1/practice/patients/{patient_id}/appointments/`, which needs the providers' `chart.view` permission, so a patient's token can't call it. Needs a patient endpoint (e.g. `GET /api/v1/patient/appointments/?when=upcoming`); asked in the contract (APPT-01). |
| INLAY-428 | Your Medicines | INLAY-448 | ✅ | ⬜ | `home/screens/HomeScreen` | The Your medicines card is on Home. The row and "See all" open Your medicines (INLAY-457). **Blocked on the backend (checked 2026-12-14):** the only medicines API is `GET /api/v1/practice/patients/{patient_id}/medications/`, which needs the providers' `chart.view` permission, so a patient's token can't call it. Needs a patient endpoint (e.g. `GET /api/v1/patient/medications/`); asked in the contract (MED-01). |
| INLAY-429 | Notifications | INLAY-450 | ✅ | ✅ | `notifications/screens/NotificationsScreen` | The bell on Home opens Notifications: cards grouped by Today, Yesterday and Earlier, unread on a faint teal ground. Tapping one marks it read and opens what it's about (a result, a medicine, a record item, the Record tab, or To do for reminders and appointments). **Mark all read** clears them and the bell's count. Empty state "No notifications yet". **APIs wired (2026-12-14, not tested against the backend):** the feed is `GET /api/v1/patient/notifications/` (NOT-01), tapping marks read with `POST …/{id}/read/` (NOT-02) and **Mark all read** is `POST …/read-all/` (NOT-03). A tap opens the item for a known `target_type` (biomarker / lab result, medication, record item), otherwise by category: record news opens Record, tasks and reminders open To do. Only the first page is loaded (no paging yet), and push notifications (NOT-04) aren't built. **Done, UI and BE (2026-12-15):** confirmed by the developer; NOT-01, NOT-02 and NOT-03 integrated. Still open: the backend to list its `target_type` values (unknown ones open by category). Push notifications (NOT-04) need push set up first (expo-notifications, Firebase, a new build). |

## Record

| Story | Title | Frontend subtask | Static UI | BE integration | Where | Notes |
|---|---|---|---|---|---|---|
| INLAY-452 | Chronological record | INLAY-462 | ✅ | ⬜ | `record/screens/TimelineScreen` | **Timeline**, opened from the Record header (no design yet, so the Record tab is unchanged): labs, vitals, medicines, imaging (CT, and a sample DEXA scan), visits, procedures and immunizations, newest first in years, with kind chips. A day of results opens in place, each result a tap from its biomarker; other entries open their pages. REC-08 (`GET /api/record/timeline`) added to the contract; not in the backend yet, so BE stays ⬜. |
| INLAY-453 | Biomarker tracker | INLAY-464 | ✅ | ⬜ | `record/screens/RecordScreen` | Biomarkers chip: every result with its value, trend arrow, small chart, status and date, out of range first, with body-system chips. |
| INLAY-454 | Biomarker Details | INLAY-466 | ✅ | ⬜ | `record/screens/BiomarkerScreen` | Status and trend badges, value, takeaway, range bar (a zone bar for HbA1c) and the Over time chart. The "Every result" list is for members only (spec) and isn't built. Blood pressure charts the top number only. |
| INLAY-455 | Record tabs Details | INLAY-468 | ✅ | ⬜ | `record/screens/RecordItemScreen`, `ReportScreen` | Item details (facts and source), and the imaging report (facts, plain words, images with a full-screen view). |
| INLAY-456 | Record Sections | INLAY-470 | ✅ | ⬜ | `record/screens/RecordScreen` | Category chips: Tests and orders, Medicines, Conditions, Visits, Allergies, Immunizations, Procedures, each opening its items. "Add to your record" is Milestone 2 and does nothing yet. |
| INLAY-457 | Medicines | INLAY-472 | ✅ | ⬜ | `record/screens/MedicationsScreen`, `MedicineScreen` | Action needed / Active / Past, the "Records differ" cards with Taking as listed / differently, and the details page with "Update what you take". Answers are kept in memory (mock). The doctor's name on the lists and cards ("Dr. Patel's list") comes from the care team (ME-02) instead of being hard-coded, with "Your doctor" when it's missing. A failed answer shows "You're offline…" or "Can't reach the server…" under the list. |

## Profile & account

| Story | Title | Frontend subtask | Static UI | BE integration | Where | Notes |
|---|---|---|---|---|---|---|
| INLAY-482 | Change password | INLAY-487 | ✅ | ⬜ | `profile/components/ChangePasswordSheet`, `auth/hooks/useChangePassword` | Profile → **Change password** sheet: current, new and confirm, with the activation rules. Closes with "Password changed". **API wired (2026-12-14, not tested against the backend):** `POST /api/v1/auth/change-password/` (AUTH-10) with the access token (the schema lists no security, but it answers 401 without one); the fresh session it returns is kept, so the phone stays signed in. `wrong_password` shows under Current password, `same_password` and password rules under New password. Left: test with a real patient. |
| INLAY-483 | Profile & connections | INLAY-489 | ⬜ | ⬜ | `profile/screens/ProfileScreen`, `AccessScreen` | Profile (opened from the photo on Home) and Access are built: the patient card, membership, devices row, security, Access with the connected record systems, and **Download my record** (ME-01, ME-03, ME-04, mocked). The story also names goals and payment: those are member pages, not in the Milestone 1 design, so they aren't built. The Face ID switch works and is kept (see INLAY-373). The photo shows initials until ME-01 sends one. **APIs wired:** the name and email on the Profile card come from `GET /api/v1/patient/me/` (ONB-02, integrated), and the Home greeting and initials too (Home no longer shows a stock photo). **Wired 2026-12-14 (not tested against the backend):** the photo (`photo_url` on `GET /api/v1/user/profile/`) and Access's Health records with the connected count (ME-03, now `GET /api/v1/patient/ehr/connections/`, the same call as ONB-15). Still mocked: membership and the export (ME-01, ME-04) have no backend API, and sharing (CON-01) stays on sample data because there's no withdraw endpoint: reading `GET /api/v1/patient/consents/` alone would make **Stop sharing** look done and then undo it. **Loading (2026-12-11):** Home loads the Profile data ahead of time (patient details, care team, account, connections), so Profile opens without "Loading…"; the data is kept until log out (in memory only, never on disk) and refreshed in the background after 5 minutes. If a refresh fails the last data stays on screen. Profile and Access can be pulled down to refresh. |
| INLAY-484 | Your Doctor & Practice | INLAY-491 | ✅ | ✅ | `profile/screens/ProfileScreen` | Profile → **Your doctor and practice**: the physician and the practice, with **Call** dialling the practice. **API wired:** `GET /api/v1/patient/care-team/` (ME-02), also used for the "call us" line when a medicine's side effect is reported (it used a hard-coded practice before), and for the doctor's name on Your medicines and the biomarker readouts. Loaded ahead of time from Home and kept until log out. Tested with a real signed-in patient (2026-12-11). (The BE contract links the whole Profile screen to this story; this page only uses ME-02.) |

## Backend APIs for Milestone 1

What the backend offers for each Milestone 1 need, from its OpenAPI schema (scanned 2026-12-14, checked again the same day). **Backend** ✅ = the endpoint exists, ❌ = missing. **App** says how far the app uses it. Per-API status is in the [API integration page](../BE_docs/screens/milestone-1-api-integration.html).

| Need | Stories | Backend endpoint | Backend | App |
|---|---|---|---|---|
| Activate, create password | 370, 374 | `POST /api/v1/auth/patient/activate/`, `…/activate/password/` | ✅ | Integrated |
| Sign in, 2FA code, resend | 373 | `POST /api/v1/auth/patient/sign-in/`, `/api/v1/auth/two-factor/verify/`, `…/code/` | ✅ | Integrated |
| Refresh the session | 373 | `POST /api/v1/auth/token/refresh/` | ✅ | Integrated |
| Forgot / reset password | 377 | `POST /api/v1/auth/forgot-password/`, `/reset-password/` | ✅ | Integrated |
| Log out | 378 | `POST /api/v1/auth/logout/` | ✅ | Integrated |
| Where the patient belongs (setup step, consents) | 373, 375 | `GET /api/v1/user/profile/` (`onboarding`, `pending_consents`) | ✅ | Integrated (with `EXPO_PUBLIC_USE_MOCK_EHR=true` the app ignores the consent, records and contact steps and the pending consents) |
| Patient details, confirm them | 372, 483 | `GET /api/v1/patient/me/`, `POST /api/v1/patient/me/confirmation/` | ✅ | Integrated |
| Consents to sign | 379 | `GET /api/v1/patient/consents/pending/`, `POST /api/v1/patient/consents/` | ✅ | Integrated (app on sample data for now: `EXPO_PUBLIC_USE_MOCK_EHR=true`, 2026-12-15) |
| Doctor and practice | 484 | `GET /api/v1/patient/care-team/` | ✅ | Integrated |
| Messaging terms | 410 | `GET /api/v1/patient/legal-documents/{kind}/` | ✅ | Integrated (app on sample data for now: `EXPO_PUBLIC_USE_MOCK_EHR=true`, 2026-12-15) |
| Contact choices | 410 | `GET` / `POST /api/v1/patient/communication-consent/` | ✅ | Integrated (app on sample data for now: `EXPO_PUBLIC_USE_MOCK_EHR=true`, 2026-12-15) |
| Connect records (systems, hospitals, connect, portal login, status) | 375 | `/api/v1/patient/ehr/systems/` (+ `{id}/hospitals/`), `/api/v1/patient/ehr/connections/` (+ `{id}/`, `{id}/login/`) | ✅ | Integrated (app back on sample data for now: `EXPO_PUBLIC_USE_MOCK_EHR=true`, the backend's EHR connection isn't working yet, 2026-12-15) |
| Record sync progress | 376 | `GET /api/v1/patient/ehr/record-sync/` | ✅ | Integrated (app back on sample data for now: `EXPO_PUBLIC_USE_MOCK_EHR=true`, the backend's EHR connection isn't working yet, 2026-12-15) |
| Change password | 482 | `POST /api/v1/auth/change-password/` | ✅ | Wired, not tested |
| Notifications, mark read, mark all read | 429, 422 | `GET /api/v1/patient/notifications/`, `{id}/read/`, `read-all/` | ✅ | Integrated (also the bell on Home) |
| Push (record ready, notifications) | 376, 429 | `POST` / `DELETE /api/v1/patient/push-devices/` | ✅ | Not built |
| My consents and sharing | 380, 483 | `GET /api/v1/patient/consents/` | ✅ | Not wired: waits for a withdraw endpoint, so reading and stopping sharing go live together |
| Profile photo | 422, 483 | `photo_url` on `GET /api/v1/user/profile/` | ✅ | Integrated |
| Connected record systems on Access | 483 | `GET /api/v1/patient/ehr/connections/` | ✅ | Wired, not tested (sample data while `EXPO_PUBLIC_USE_MOCK_EHR=true`) |
| Withdraw consent / stop sharing | 380 | none | ❌ | Mocked (`/api/me/consent/withdraw`) |
| What matters most | 671 | none | ❌ | Mocked (`/api/onboarding/what-matters`) |
| Home summary | 422, 427, 428 | none | ❌ | Mocked (`/api/home`) |
| Appointments | 427 | none for patients: `GET /api/v1/practice/patients/{id}/appointments/` is providers only (`chart.view`) | ❌ | Mocked |
| Medicines and answers | 428, 457 | none for patients: `GET /api/v1/practice/patients/{id}/medications/` is providers only (`chart.view`); no endpoint for the answers | ❌ | Mocked (`/api/medications`) |
| Record: sections, items, biomarkers, reports, timeline | 452 to 456 | none | ❌ | Mocked (`/api/record/…`) |
| Devices (Terra) | 411, 412 | none | ❌ | Not built |
| Membership, download my record | 483 | none | ❌ | Mocked (`/api/me`, `/api/me/record-export`) |

Also in the backend, with no Milestone 1 screen yet: `logout-all`, notification preferences (`/api/v1/patient/notification-preferences/`) and settings (`/api/v1/patient/settings/`, weight and length units).

## Across the app (no single story)

Work that touches every screen and doesn't match one Milestone 1 story. It isn't counted in the progress tables.

| Work | Static UI | Where | Notes |
|---|---|---|---|
| Offline and server errors | ✅ | `shared/components/ConnectionGate`, `LoadProblem`; `shared/hooks/useLoadState`; `shared/api/problem` | Opened with no internet: a full-screen "No internet connection" with **Try again**. Going offline while using the app: an amber bar "You're offline. Showing what was already loaded." and the screens keep their data. A screen that couldn't load shows "You're offline" or "Can't reach the server" with **Try again**, never "Loading…" forever. Failed saves say why; they're never queued to send later. The app notices the connection is back (network listener, a re-check every 4 s while offline, on returning to the app, and on any server answer). Tested on web; still to test on a phone. Data is kept in memory only, so the app reopened offline shows the full-screen message. |
| Pull to refresh | ✅ | `shared/hooks/usePullToRefresh`; `PageScreen` / `OnboardingScreen` `onRefresh` | On Home, Record, Care, To do, Plan, Profile, Access, Notifications, Your medicines, a medicine, a biomarker, a report, a record item and "Is this you?". Stops at once when offline and never spins longer than 10 s. The sign-in screens and the onboarding forms have nothing to reload, so they have none. Pulling only works on a phone; not yet tested on one. |
