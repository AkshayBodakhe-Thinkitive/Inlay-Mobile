# Milestone 1: user story progress

Tracks the development of every Milestone 1 story, one row each. The story list and full user-story text are in [milestone-1-mobile-tickets.md](milestone-1-mobile-tickets.md).

Last updated: 2026-12-10.

## How to read it

- **Static UI** ✅: the story's screens are built in the app. Sample (mock) data is fine.
- **BE integration** ✅: the story works against the real API, not mock data (`USE_MOCK` off).
- ⬜ means not done yet. A story that is only partly built stays ⬜, and **Notes** says what is left.
- Which APIs a story needs, and how far each is integrated, is in [../BE_docs/screens/milestone-1-api-integration.html](../BE_docs/screens/milestone-1-api-integration.html). The contract is in [../BE_docs/milestone-1-api-reference.md](../BE_docs/milestone-1-api-reference.md).
- Update this file in the same change as the work (see "User Story Tracking" in the project `CLAUDE.md`).

## Progress

| | Done | Of |
|---|---|---|
| Static UI | **22** | 31 |
| BE integration | **0** | 31 |

| Area | Static UI | BE integration |
|---|---|---|
| Getting in | 5 / 9 | 0 / 9 |
| Consent | 2 / 2 | 0 / 2 |
| First-time setup | 3 / 4 | 0 / 4 |
| Devices | 0 / 2 | 0 / 2 |
| Home & navigation | 5 / 5 | 0 / 5 |
| Record | 5 / 6 | 0 / 6 |
| Profile & account | 2 / 3 | 0 / 3 |

## Getting in

| Story | Title | Frontend subtask | Static UI | BE integration | Where | Notes |
|---|---|---|---|---|---|---|
| INLAY-368 | Register via invite | INLAY-382 | ⬜ | ⬜ |  | The entry screen is Activate account (INLAY-370). Opening the app from the invite link (a deep link) isn't built. |
| INLAY-369 | Invitation Email | INLAY-384 | ⬜ | ⬜ |  | The email is sent by the backend. There's no screen in the app for it. |
| INLAY-370 | Activate Account | INLAY-386 | ✅ | ⬜ | `auth/screens/ActivateAccountScreen` | Email, date of birth and 6-digit code. Wired to AUTH-01 (`/api/v1/auth/patient/activate/`) behind `EXPO_PUBLIC_USE_MOCK_AUTH`; wrong details checked against the real backend. Still to test: a real invitation end to end. An invitation for an existing login opens Sign in. |
| INLAY-371 | Download App | INLAY-388 | ⬜ | ⬜ |  | The store links live in the invitation email. There's no in-app screen. |
| INLAY-372 | Identity verification | INLAY-390 | ✅ | ⬜ | `onboarding/screens/AboutYouScreen` | "Is this you?" confirms the patient's details. Activate account also checks email, date of birth and code. **APIs wired:** the details come from `GET /api/v1/patient/me/` (ONB-02) and **Continue** calls `POST /api/v1/patient/me/confirmation/` (ONB-03), through the shared `usePatientDetails` (also used by the Home greeting, Profile and the consent screen). The app sends `Tenant-Name` (the practice from sign-in). Tested in mock mode; the real backend refuses without a token (`400 tenant_header_missing` without the header). **Left:** test with a real signed-in patient, then mark BE ✅. Curls in `docs/BE_docs/api-curls.md`. |
| INLAY-374 | Create Password | INLAY-394 | ✅ | ⬜ | `auth/screens/SetPasswordScreen` | Enter and confirm, with show/hide. Wired to AUTH-02 (`/api/v1/auth/patient/activate/password/`) with the activation token; a server password rule shows under the field, an expired step says to go back. Setting the password signs the patient in and goes straight to first-time setup ("Is this you?"), with no Sign in step; a 2FA code comes first if the backend asks. Still to test with a real invitation. |
| INLAY-373 | 2FA / login | INLAY-392 | ⬜ | ⬜ | `auth/screens/LoginScreen`, `TwoFactorScreen` | Email and password sign-in (AUTH-03) and the 2FA code screen "Check your email" (AUTH-04, Resend code AUTH-05 after 30 s) are built and wired; tokens go to the Keychain / Keystore (`expo-secure-store`) and the 2FA device token skips the code for 7 days. Sign in → 2FA → Home (setup is only reached through activation). The 2FA screen has no design yet: it follows Activate. Wrong password checked against the real backend. Left: Face ID (the Sign in button was removed until it's built; Profile's switch is behind a flag), token refresh (AUTH-06), and a real end-to-end test. TEMPORARY for dev/testing: a long press on the Sign in title opens Activate (remove before release). |
| INLAY-377 | Forgot Password | INLAY-400 | ✅ | ⬜ | `auth/screens/ForgotPasswordScreen`, `ResetPasswordScreen` | Sign in → **Forgot password?** (no longer behind a flag) → email → **Send code** (AUTH-07) → code + new password + confirm, with **Resend code** after 30 s → **Reset password** (AUTH-08) → Sign in with the email filled in and "Password changed". Not designed yet: built like the other sign-in screens. Tested against the real backend: AUTH-07 answers 202 and a wrong code shows the backend's error. Still to test: a real reset end to end. Curls in `docs/BE_docs/api-curls.md`. |
| INLAY-378 | Log Out | INLAY-402 | ✅ | ⬜ | `profile/components/LogOutDialog` | Profile → **Log out** asks "Are you sure you want to log out?", then forgets the stored tokens, ends the session on the server (AUTH-09, when auth isn't mocked), clears cached data and opens Sign in. The device remembers someone signed in before, so later launches open Sign in, not Activate. The dialog says the email and password are needed again, not the design's OTP, because 2FA isn't built. |

## Consent

| Story | Title | Frontend subtask | Static UI | BE integration | Where | Notes |
|---|---|---|---|---|---|---|
| INLAY-379 | Sign consent | INLAY-404 | ✅ | ⬜ | `onboarding/screens/ConsentScreen` | Authorization and terms checkboxes, with the document sheets. |
| INLAY-380 | Withdraw consent | INLAY-406 | ✅ | ⬜ | `profile/screens/AccessScreen` | Access → **Sharing** switch off → "Stop sharing your records?" → **Stop sharing** (CON-02, mocked); Access then reads "Not sharing" with the day it was turned off. Not built: the "sharing turned off" banners on the tabs, and **Connect my records** (it does nothing yet). |

## First-time setup

| Story | Title | Frontend subtask | Static UI | BE integration | Where | Notes |
|---|---|---|---|---|---|---|
| INLAY-375 | First-Time Setup | INLAY-396 | ✅ | ⬜ | `onboarding/screens/` AboutYou, Consent, ConnectRecords, UpdatesAboutCare | The whole guided flow is built: confirm details, consent, connect records, contact choices. |
| INLAY-410 | Updates About Your Care | INLAY-413 | ✅ | ⬜ | `onboarding/screens/UpdatesAboutCareScreen` | Text, call and email choices, with the messaging terms sheet. |
| INLAY-376 | Record Building & Ready | INLAY-398 | ✅ | ⬜ | `onboarding/screens/BuildRecordScreen` | Building and ready states with transitions. "Continue while it builds" goes to Home for now, because What Matters Most isn't built. |
| INLAY-671 | Record Building & Ready | INLAY-672 | ⬜ | ⬜ | `onboarding/screens/YourWhyScreen` | "Your why" is built. The "What Matters Most" chat is not. |

## Devices

| Story | Title | Frontend subtask | Static UI | BE integration | Where | Notes |
|---|---|---|---|---|---|---|
| INLAY-411 | Connect device (Terra) | INLAY-415 | ⬜ | ⬜ |  | Not built. Profile shows a free patient "Watch, ring or scale" (Included in paid plan), which opens what the plan adds; connecting a device through Terra isn't built. |
| INLAY-412 | Connection status | INLAY-417 | ⬜ | ⬜ |  | Not built. Profile and Access list a member's connected devices from ME-03, but without sync status; there are no device screens. |

## Home & navigation

| Story | Title | Frontend subtask | Static UI | BE integration | Where | Notes |
|---|---|---|---|---|---|---|
| INLAY-422 | Home Header | INLAY-436 | ✅ | ⬜ | `home/components/HomeHeader` | Greeting by the hour, photo, bell with unread count. The photo opens Profile and the bell opens Notifications (INLAY-429). |
| INLAY-423 | Bottom Navigation | INLAY-438 | ✅ | ⬜ | `shared/components/GlassTabBar` | Glass bar with Home, To do, Record, Plan and Care, plus the AI orb. All five tabs are built: the Plan tab is the free "What an optimization plan adds" page, and Care is the catalog (both from mock data). |
| INLAY-427 | Upcoming Appointments | INLAY-446 | ✅ | ⬜ | `home/screens/HomeScreen` | The Upcoming card is on Home. "See all" opens the To do tab, and the appointment itself opens nothing. |
| INLAY-428 | Your Medicines | INLAY-448 | ✅ | ⬜ | `home/screens/HomeScreen` | The Your medicines card is on Home. The row and "See all" open Your medicines (INLAY-457). |
| INLAY-429 | Notifications | INLAY-450 | ✅ | ⬜ | `notifications/screens/NotificationsScreen` | The bell on Home opens Notifications: cards grouped by Today, Yesterday and Earlier, unread on a faint teal ground. Tapping one marks it read and opens what it's about (a result, a medicine, a record item, the Record tab, or To do for reminders and appointments). **Mark all read** clears them and the bell's count. Empty state "No notifications yet". NOT-01 to NOT-03 are mocked; only the first page is loaded (no paging yet), and push notifications (NOT-04) aren't built. |

## Record

| Story | Title | Frontend subtask | Static UI | BE integration | Where | Notes |
|---|---|---|---|---|---|---|
| INLAY-452 | Chronological record | INLAY-462 | ⬜ | ⬜ |  | The Record tab shows each section on its own chip. A single date-ordered timeline (labs, vitals, medicines and DEXA together) isn't built. |
| INLAY-453 | Biomarker tracker | INLAY-464 | ✅ | ⬜ | `record/screens/RecordScreen` | Biomarkers chip: every result with its value, trend arrow, small chart, status and date, out of range first, with body-system chips. |
| INLAY-454 | Biomarker Details | INLAY-466 | ✅ | ⬜ | `record/screens/BiomarkerScreen` | Status and trend badges, value, takeaway, range bar (a zone bar for HbA1c) and the Over time chart. The "Every result" list is for members only (spec) and isn't built. Blood pressure charts the top number only. |
| INLAY-455 | Record tabs Details | INLAY-468 | ✅ | ⬜ | `record/screens/RecordItemScreen`, `ReportScreen` | Item details (facts and source), and the imaging report (facts, plain words, images with a full-screen view). |
| INLAY-456 | Record Sections | INLAY-470 | ✅ | ⬜ | `record/screens/RecordScreen` | Category chips: Tests and orders, Medicines, Conditions, Visits, Allergies, Immunizations, Procedures, each opening its items. "Add to your record" is Milestone 2 and does nothing yet. |
| INLAY-457 | Medicines | INLAY-472 | ✅ | ⬜ | `record/screens/MedicationsScreen`, `MedicineScreen` | Action needed / Active / Past, the "Records differ" cards with Taking as listed / differently, and the details page with "Update what you take". Answers are kept in memory (mock). |

## Profile & account

| Story | Title | Frontend subtask | Static UI | BE integration | Where | Notes |
|---|---|---|---|---|---|---|
| INLAY-482 | Change password | INLAY-487 | ✅ | ⬜ | `profile/components/ChangePasswordSheet`, `auth/hooks/useChangePassword` | Profile → **Change password** sheet: current, new and confirm, with the activation rules; a wrong current password is refused (AUTH-10, mocked). Closes with "Password changed". |
| INLAY-483 | Profile & connections | INLAY-489 | ⬜ | ⬜ | `profile/screens/ProfileScreen`, `AccessScreen` | Profile (opened from the photo on Home) and Access are built: the patient card, membership, devices row, security, Access with the connected record systems, and **Download my record** (ME-01, ME-03, ME-04, mocked). The story also names goals and payment: those are member pages, not in the Milestone 1 design, so they aren't built. The Face ID switch only remembers its state while the page is open. The photo shows initials until ME-01 sends one. **APIs wired:** the name and email on the Profile card come from `GET /api/v1/patient/me/` (ONB-02), and the Home greeting and initials too (Home no longer shows a stock photo). Membership, sharing, photo, connections and the export (ME-01, ME-03, ME-04, CON-01) have no backend API yet and stay mocked. |
| INLAY-484 | Your Doctor & Practice | INLAY-491 | ✅ | ⬜ | `profile/screens/ProfileScreen` | Profile → **Your doctor and practice**: the physician and the practice, with **Call** dialling the practice. **API wired:** `GET /api/v1/patient/care-team/` (ME-02), also used for the "call us" line when a medicine's side effect is reported (it used a hard-coded practice before). Tested in mock mode. **Left:** test with a real signed-in patient, then mark BE ✅. |

## Milestone 2: To do

Milestone 2 stories started early. They aren't counted in the Milestone 1 progress tables above.

| Story | Title | Frontend subtask | Static UI | BE integration | Where | Notes |
|---|---|---|---|---|---|---|
| INLAY-593 | Today’s To-do | INLAY-619 | ✅ | ⬜ | `todo/screens/ToDoScreen` | The To do tab: Needs your attention (with the overdue count and each row's action pill), Upcoming, For your next visit, Booked and Done recently, from mock data. "Check" opens Your medicines. The other actions and rows open nothing yet: the questionnaire, booking, care gap and visit pages aren't built. "Call" opens the phone dialler. |
| INLAY-594 | Free To Do – Filters & Completed | INLAY-621 | ✅ | ⬜ | `todo/screens/ToDoScreen` | Chips All, Overdue, Upcoming and Completed, with counts, and an empty message for each. The "sharing turned off" banner isn't built. |

## Milestone 3: Care

Milestone 3 stories started early. They aren't counted in the Milestone 1 progress tables above.

| Story | Title | Frontend subtask | Static UI | BE integration | Where | Notes |
|---|---|---|---|---|---|---|
| INLAY-602 | Care Tab | INLAY-637 | ✅ | ⬜ | `care/screens/CareScreen` | The Care tab: "Browse" with the nine catalog categories, each with its partners and starting price ("from $39", or the exact $299 for sleep), from mock data. A category row opens nothing yet: the category list (INLAY-603) isn't built. |
