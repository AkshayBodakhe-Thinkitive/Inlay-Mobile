# Milestone 1: backend APIs the patient app needs

What the Inlay Health patient app needs from the backend to finish Milestone 1: which APIs exist already, and the ones still to build, each with its stories, the request it sends and the response it expects.

Checked against the backend's OpenAPI schema on 2026-12-14. The full contract, including the APIs already built, is in [milestone-1-api-reference.md](milestone-1-api-reference.md).

> **Update 2026-12-17:** the backend built Home, the Record (sections, items, item details, timeline), appointments, medicines with answers, vitals and supplements (merged to `dev`, PR #39), under the paths and with the shapes in [milestone-1-api-reference.md](milestone-1-api-reference.md) (HOME-01, APPT-01/02, MED-01 to 03, REC-05 to 08). The app is wired to them. Some differ from what's proposed below: medicines are merged `versions`, record items are fetched by `{kind}/{id}`, and lists use `page` / `page_size`. **Still to build:** REC-04 (report files), CON-01 / CON-02 (sharing and withdraw), ME-01 (membership), ME-04 (export), ONB-12 (What Matters Most), DEV-01 to 04 (devices), and procedures and immunizations in the record. **Biomarkers** (REC-02 / 03) are built too and the app is wired to them (`GET /api/v1/patient/biomarkers/`, `{id}/`, shape from the schema); the proposal below is superseded. Still missing for biomarkers: clinical zones (HbA1c), home-kit results and method notes.

## Contents

1. [Conventions](#1-conventions)
2. [Summary by story](#2-summary-by-story)
3. [APIs still to build](#3-apis-still-to-build)
4. [Built already](#4-built-already)
5. [Open questions](#5-open-questions)

## 1. Conventions

These follow the APIs already in the backend:

- **Base path:** `/api/v1/patient/…`. The paths below are proposals; any path works as long as it's in the schema.
- **Headers:** `Authorization: Bearer <access token>` and `Tenant-Name: <practice>` on every call.
- **Scope:** everything is for the signed-in patient only. No patient id goes in the path, and the providers' `chart.view` endpoints can't be used with a patient token.
- **Field names:** snake_case.
- **Dates:** `YYYY-MM-DD`. Timestamps are ISO 8601 in UTC.
- **Errors:** the usual error envelope (`code`, `detail`, `errors`, `request_id`). A `404` uses `code: "not_found"`.
- **Empty values:** a missing value is `null`, not left out, unless the field notes say otherwise.
- **Lists:** paged lists return `{ "results": [...], "next": "<cursor or null>" }`, like notifications.
- **Clinical wording:** ranges and status words ("Above target", "Borderline") come from the clinic's data. The app shows them and never works them out itself.
- **Free and member patients:** some data is members-only. The backend filters it by the patient's membership, not the app.

## 2. Summary by story

✅ = the backend has it. ❌ = still to build. **App** = what the app does with it today.

| Story | Title | APIs | Backend | App |
|---|---|---|---|---|
| INLAY-368 | Register via invite | None (the link opens Activate, AUTH-01) | ✅ | Done |
| INLAY-369 | Invitation email | INV-01 (backend to backend) | Backend only | No app work |
| INLAY-370 | Activate account | AUTH-01 | ✅ | Integrated |
| INLAY-371 | Download app | None | – | No app work |
| INLAY-372 | Identity verification | ONB-02, ONB-03 | ✅ | Integrated |
| INLAY-373 | 2FA / login | AUTH-03 to AUTH-06, ONB-01 | ✅ | Integrated |
| INLAY-374 | Create password | AUTH-02 | ✅ | Integrated |
| INLAY-377 | Forgot password | AUTH-07, AUTH-08 | ✅ | Integrated |
| INLAY-378 | Log out | AUTH-09 | ✅ | Integrated |
| INLAY-379 | Sign consent | ONB-05, ONB-06 | ✅ | Wired (mocked by the `USE_MOCK_EHR` flag) |
| INLAY-380 | Withdraw consent | **CON-01, CON-02** | ❌ | Mocked |
| INLAY-375 | First-time setup | ONB-07, ONB-08, ONB-11, ONB-13 to ONB-15 | ✅ | Wired (mocked by the `USE_MOCK_EHR` flag) |
| INLAY-410 | Updates about your care | ONB-04, ONB-09, ONB-16 | ✅ | Wired (mocked by the `USE_MOCK_EHR` flag) |
| INLAY-376 | Record building and ready | ONB-10, push devices | ✅ | Record sync wired; push not built in the app |
| INLAY-671 | What Matters Most | **ONB-12** | ❌ | Mocked |
| INLAY-411 | Connect device (Terra) | **DEV-01, DEV-02** | ❌ | Not built |
| INLAY-412 | Device connection status | **DEV-03, DEV-04** | ❌ | Not built |
| INLAY-422 | Home header | ONB-02, ONB-01 (photo), NOT-01 (bell count) | ✅ | Integrated |
| INLAY-423 | Bottom navigation | None | – | No API |
| INLAY-427 | Upcoming appointments | **HOME-01, APPT-01, APPT-02** | ❌ | Mocked |
| INLAY-428 | Your medicines (Home card) | **HOME-01, MED-01** | ❌ | Mocked |
| INLAY-429 | Notifications | NOT-01 to NOT-03, push devices | ✅ | Feed integrated; push not built in the app |
| INLAY-452 | Chronological record | **REC-08** | ❌ | Mocked |
| INLAY-453 | Biomarker tracker | **REC-02** | ❌ | Mocked |
| INLAY-454 | Biomarker details | **REC-03** | ❌ | Mocked |
| INLAY-455 | Record item details | **REC-07, REC-04** | ❌ | Mocked |
| INLAY-456 | Record sections | **REC-05, REC-06** | ❌ | Mocked |
| INLAY-457 | Medicines | **MED-01, MED-02, MED-03** | ❌ | Mocked |
| INLAY-482 | Change password | AUTH-10 | ✅ | Wired |
| INLAY-483 | Profile and connections | ONB-02, ME-03 ✅; **ME-01 (membership), ME-04, CON-01** ❌ | Partly | Partly mocked |
| INLAY-484 | Your doctor and practice | ME-02 | ✅ | Integrated |

**22 APIs are still to build.** In order of how many stories each one unblocks:

1. **Record:** REC-02 to REC-08 (7 APIs: INLAY-452 to 456).
2. **Medicines:** MED-01 to MED-03 (INLAY-428, 457).
3. **Home and appointments:** HOME-01, APPT-01, APPT-02 (INLAY-427, 428).
4. **Consent and account:** CON-01, CON-02, ME-01, ME-04 (INLAY-380, 483).
5. **What Matters Most:** ONB-12 (INLAY-671).
6. **Devices:** DEV-01 to DEV-04 (INLAY-411, 412). Who may connect a device is still an open question, see section 5.

## 3. APIs still to build

### Record

#### REC-05 · GET `/api/v1/patient/record/categories/`

**Record sections and their counts.** Stories: INLAY-456. Screen: Record tab, the category chips.

Response `200`:

```json
{
  "categories": [
    { "key": "biomarkers", "label": "Biomarkers", "count": 9 },
    { "key": "tests", "label": "Tests and orders", "count": 6 },
    { "key": "medicines", "label": "Medicines", "count": 7 },
    { "key": "conditions", "label": "Conditions", "count": 5 },
    { "key": "visits", "label": "Visits", "count": 14 },
    { "key": "allergies", "label": "Allergies", "count": 2 },
    { "key": "immunizations", "label": "Immunizations", "count": 9 },
    { "key": "procedures", "label": "Procedures", "count": 3 }
  ]
}
```

| Field | Notes |
|---|---|
| key | Also the `kind` value for REC-06. |
| count | Imaging is for members only: leave it out for free patients. |

#### REC-06 · GET `/api/v1/patient/record/items/?kind=…`

**One section's items.** Stories: INLAY-456. Screen: Record tab, the list under each chip.

Query parameters:

| Parameter | Notes |
|---|---|
| `kind` | One of `tests`, `conditions`, `visits`, `allergies`, `immunizations`, `procedures`. |
| `limit` | Optional; defaults to 30. |
| `cursor` | Optional. |

Response `200`:

```json
{
  "results": [
    {
      "id": "sulfa",
      "kind": "allergies",
      "title": "Sulfa drugs",
      "meta": "Rash, Scripps Memorial only",
      "caution": "Records differ",
      "provided_by": null,
      "report_id": null
    },
    {
      "id": "ct-chest",
      "kind": "tests",
      "title": "CT chest",
      "meta": "Scripps Memorial, Sep 24, 2024",
      "caution": null,
      "provided_by": null,
      "report_id": "ct-chest-2024-09-24"
    }
  ],
  "next": null
}
```

| Field | Notes |
|---|---|
| meta | The facts line under the title. |
| caution | e.g. "Records differ", when the clinic's list and another list disagree. Otherwise `null`. |
| provided_by | A badge such as "Outside your clinic" or "Told by you". Otherwise `null`. |
| report_id | When set, tapping the row opens the imaging report (REC-04) instead of REC-07. |

#### REC-07 · GET `/api/v1/patient/record/items/{id}/`

**One record item** (a visit, condition, allergy, procedure and so on). Stories: INLAY-455. Screen: Record item details.

Response `200`:

```json
{
  "id": "penicillin",
  "kind": "allergies",
  "title": "Penicillin",
  "provided_by": null,
  "facts": [
    { "label": "Reaction", "value": "Hives" },
    { "label": "Type", "value": "Drug allergy" },
    { "label": "On Dr. Patel's list", "value": "Yes" }
  ],
  "source": {
    "name": "Harborview Longevity Clinic and Scripps Memorial Hospital",
    "last_updated": "2026-08-12"
  }
}
```

| Field | Notes |
|---|---|
| facts[] | Label and value rows, in display order. Which rows appear depends on the kind of item. |
| source | Where the item came from. `null` when unknown. |

Errors: `404` when there's no such item; the app shows "We couldn't find that item".

#### REC-04 · GET `/api/v1/patient/record/reports/{id}/`

**One imaging report, in plain words.** Stories: INLAY-454, INLAY-455. Screen: Imaging report.

Response `200`:

```json
{
  "id": "ct-chest-2024-09-24",
  "title": "CT chest",
  "from": "Scripps Memorial Hospital",
  "date": "2024-09-24",
  "ordered_by": "Dr. Lee",
  "summary": "A short summary of the finding in plain words.",
  "images": [
    { "url": "https://…signed…", "width": 1600, "height": 2000 }
  ]
}
```

| Field | Notes |
|---|---|
| images[].url | A short-lived signed URL. The app shows the pages one at a time and opens them full screen. |

Errors: `404`.

#### REC-02 · GET `/api/v1/patient/record/biomarkers/`

**Every biomarker with its latest standing and recent results.** Stories: INLAY-453. Screen: Record tab, Biomarkers chip.

Query parameters, both optional:

| Parameter | Notes |
|---|---|
| `group` | A body-system key. |
| `status` | `out`, `borderline` or `in`. |

Response `200`:

```json
{
  "groups": [ { "key": "cholesterol", "label": "Cholesterol" } ],
  "results": [
    {
      "id": "ldl",
      "name": "LDL cholesterol",
      "group": "cholesterol",
      "unit": "mg/dL",
      "target": { "low": null, "high": 100, "text": "Below 100" },
      "status": "out",
      "side": "above",
      "direction": "up",
      "status_word": "Above target",
      "min_change": null,
      "readings": [
        { "at": "2024-05-14", "value": 150, "shown": null, "source": "Quest Diagnostics", "method": "lab", "level": "out", "severity": 1 },
        { "at": "2026-08-14", "value": 162, "shown": null, "source": "Quest Diagnostics", "method": "lab", "level": "out", "severity": 1 }
      ]
    }
  ]
}
```

| Field | Notes |
|---|---|
| status | The latest result's standing: `out`, `borderline` or `in`. Comes from the clinic. |
| side | `above`, `below` or `null`. Gives "Above target" or "Below target". |
| direction | The trend badge: `up`, `down` or `steady`. |
| status_word | "Above target", "Below target" or "Borderline". |
| target | `low` and `high` (either may be `null`), plus display `text`. |
| min_change | The smallest change that counts as moving. `null` when not set. |
| readings[] | At least the last 5, **oldest first**. |
| readings[].shown | Display text when it isn't a plain number, e.g. blood pressure "134/86". |
| readings[].method | `lab` or `home_kit`. Home-kit results are drawn separately on the chart. |
| readings[].level / severity | That result's own standing, and how far outside its range it is, from 0 (at the edge) to 1 (well beyond). |

Free patients see out-of-range and borderline biomarkers only; in-range ones are for members.

#### REC-03 · GET `/api/v1/patient/record/biomarkers/{id}/`

**One biomarker with every result.** Stories: INLAY-454. Screen: Biomarker details.

Response `200`: the same fields as one REC-02 item, with **every** reading (oldest first), plus these:

```json
{
  "id": "vitd",
  "name": "Vitamin D, 25 hydroxy",
  "…": "same fields as REC-02",
  "zones": null,
  "needs_review": false,
  "method_note": "One result is from a home finger prick kit, measured differently from a blood draw."
}
```

| Field | Notes |
|---|---|
| zones | Clinical ranges, e.g. HbA1c: Normal, Prediabetes, Diabetes. Each is `{ name, range, below }`. `null` when not used. |
| needs_review | When `true`, the app shows "Your doctor will review this result" and a Call link. |
| method_note | A caveat shown under the chart. `null` when there is none. |

Errors: `404`; the app shows "We couldn't find that result".

#### REC-08 · GET `/api/v1/patient/record/timeline/`

**The whole record by date, newest first.** Stories: INLAY-452. Screen: Record → Timeline.

Query parameters, all optional:

| Parameter | Notes |
|---|---|
| `kind` | Filter to one kind. The app filters on its side for now. |
| `limit` | Defaults to 100. |
| `cursor` | For paging. |

Response `200`:

```json
{
  "results": [
    {
      "id": "labs-2026-08-14-quest",
      "kind": "labs",
      "date": "2026-08-14",
      "title": "Lipid and metabolic panel",
      "detail": "Quest Diagnostics",
      "readings": [
        { "biomarker_id": "ldl", "name": "LDL cholesterol", "value": "162 mg/dL", "level": "out" },
        { "biomarker_id": "a1c", "name": "Hemoglobin A1c", "value": "5.9%", "level": "borderline" }
      ],
      "opens": null
    },
    {
      "id": "medicine-metformin-doctor",
      "kind": "medicines",
      "date": "2026-08-12",
      "title": "Metformin",
      "detail": "500 mg twice a day, Dr. Patel's list",
      "readings": null,
      "opens": { "target": "medicine", "id": "metformin" }
    },
    {
      "id": "item-flu",
      "kind": "immunizations",
      "date": "2025-10",
      "title": "Influenza",
      "detail": "Harborview Longevity Clinic",
      "readings": null,
      "opens": { "target": "item", "id": "flu" }
    }
  ],
  "next": null
}
```

| Field | Notes |
|---|---|
| kind | `labs`, `vitals`, `medicines`, `imaging`, `visits`, `procedures` or `immunizations`. |
| date | `YYYY-MM-DD`, or just `YYYY-MM` / `YYYY` when only that much is known. |
| readings[] | For labs and vitals: every result from that day and place. `biomarker_id` opens REC-03. |
| opens | `target` is `item` (REC-07), `report` (REC-04) or `medicine` (MED-02), with its `id`. |

Conditions and allergies have no single date, so they aren't on the timeline. A lab order and its results from the same day are one entry.

### Medicines

#### MED-01 · GET `/api/v1/patient/medications/`

**Every medicine and supplement, with each list that mentions it.** Stories: INLAY-428, INLAY-457. Screens: Your medicines (Action needed / Active / Past), and the Home card's See all.

Query parameters, both optional:

| Parameter | Notes |
|---|---|
| `status` | `active` or `past`. |
| `kind` | `medicine` or `supplement`. |

Response `200`:

```json
{
  "results": [
    {
      "id": "atorvastatin",
      "name": "Atorvastatin",
      "kind": "medicine",
      "lists": [
        { "origin": "doctor", "source": "Harborview Longevity Clinic", "dose": "20 mg once a day", "date": "2026-08-12" },
        { "origin": "hospital", "source": "Scripps Memorial", "dose": "10 mg once a day", "date": "2026-06-03" }
      ],
      "ended": null,
      "answer": null
    }
  ],
  "next": null
}
```

| Field | Notes |
|---|---|
| lists[].origin | `doctor` (the clinic's list), `hospital` (another provider) or `you` (told by the patient). |
| ended | How a past medicine ended, e.g. "Short course, finished". `null` while current. |
| answer | The patient's last MED-03 answer plus `answered_at`, or `null`. |

The app decides "Records differ" itself: a medicine missing from the doctor's list, or with a different dose on another list. The backend has `GET /api/v1/practice/patients/{patient_id}/medications/`, but that needs the providers' `chart.view` permission, so the app needs this patient-scoped version.

#### MED-02 · GET `/api/v1/patient/medications/{id}/`

**One medicine.** Stories: INLAY-457. Screen: Medicine details.

Response `200`: the same object as one MED-01 item. Errors: `404`.

#### MED-03 · POST `/api/v1/patient/medications/{id}/answer/`

**What the patient actually takes.** The doctor sees the answer. Stories: INLAY-457. Screens: Your medicines and Medicine details (Taking as listed, Taking differently, I stopped it, I never started it).

Request body:

```json
{ "answer": "differently", "detail": "10 mg in the evening", "stopped_reason": null, "note": null }
```

| Field | Required | Notes |
|---|---|---|
| answer | yes | `as_listed`, `differently`, `stopped` or `never_started`. |
| detail | when `differently` | How they take it. |
| stopped_reason | when `stopped` | `doctor_told_me`, `ran_out`, `side_effect` or `other`. |
| note | no | Free text. |

Response `201`: `{ "answered_at": "2026-12-04T11:05:00Z" }`

Errors: `422` when a required follow-up field is missing.

If `stopped_reason` is `side_effect`, alert the care team. The app shows the practice's number (ME-02).

### Home and appointments

#### HOME-01 · GET `/api/v1/patient/home/`

**The cards on Home, in one call.** Stories: INLAY-427, INLAY-428. Screen: Home.

The header doesn't need anything new: the name comes from ONB-02, the photo from `photo_url` on ONB-01, and the bell count from NOT-01.

Response `200`:

```json
{
  "upcoming": {
    "id": "apt_91",
    "kind": "review",
    "title": "Record review by Dr. Patel",
    "note": "No visit needed",
    "starts_at": "2026-12-08T00:00:00Z",
    "all_day": true
  },
  "new_in_record": {
    "items": [
      { "id": "rec_17", "title": "Urgent care visit", "meta": "Scripps Memorial Hospital, Jun 3", "outside_clinic": true }
    ],
    "note": "Now in your record. Dr. Patel can see it."
  },
  "medicines": {
    "items": [
      { "id": "atorvastatin", "name": "Atorvastatin", "meta": "20 mg once a day, Dr. Patel", "records_differ": true }
    ],
    "supplements": "Vitamin D3, Fish oil"
  }
}
```

| Field | Notes |
|---|---|
| upcoming | The next item only. `null` when nothing is coming up. |
| new_in_record | Outside visits that arrived and haven't been opened, at most 2, plus the note. `null` when there are none. |
| medicines | One medicine (one whose records differ first) and the supplements line. `null` when there are none. |

The other Home cards (biological age, trends, To do, Ask about your results) belong to later milestones. If you'd rather not build a combined endpoint, the app can call APPT-01 and MED-01 and build the cards itself.

#### APPT-01 · GET `/api/v1/patient/appointments/?when=upcoming`

**Upcoming appointments, reviews and booked tests** (the next 30 days, soonest first), plus tests that are ordered but not yet due. Stories: INLAY-427. Screen: Home → Upcoming → See all.

Query parameters: `limit` (default 20) and `cursor`.

Response `200`:

```json
{
  "results": [
    {
      "id": "apt_91",
      "kind": "review",
      "title": "Record review by Dr. Patel",
      "note": "No visit needed",
      "starts_at": "2026-12-08T00:00:00Z",
      "all_day": true,
      "due_by": null,
      "location": null,
      "preparation": null,
      "status": "scheduled"
    }
  ],
  "next": null
}
```

| Field | Notes |
|---|---|
| kind | `appointment`, `review`, `test` or `order`. |
| starts_at / due_by | An `order` has no date yet: it has `due_by` instead of `starts_at`. |
| all_day | When `true`, the app hides the time. |
| preparation | e.g. fasting instructions for a booked test. |
| status | `scheduled`, `booked` or `overdue`. |

The backend has `GET /api/v1/practice/patients/{patient_id}/appointments/`, but it needs the providers' `chart.view` permission.

#### APPT-02 · GET `/api/v1/patient/appointments/{id}/`

**One appointment.** Stories: INLAY-427. Screen: Home → Upcoming, tapping the row.

Response `200`: the same fields as one APPT-01 item, plus `"provider": "Dr. Maya Patel"`. Errors: `404`.

### Consent and account

#### CON-01 · Sharing status: add a `sharing` block to GET `/api/v1/patient/consents/`

**Whether Inlay is still collecting the patient's records.** Stories: INLAY-380, INLAY-483. Screen: Access, the Sharing switch.

The existing `GET /api/v1/patient/consents/` returns `documents` and `communication`. The app needs one more block:

```json
{
  "documents": ["…as today…"],
  "communication": ["…as today…"],
  "sharing": {
    "enabled": true,
    "signed_at": "2026-12-04T10:20:00Z",
    "signed_as": "Olivia Bennett",
    "withdrawn_at": null,
    "shared_with": [ { "name": "Harborview Longevity Clinic" } ]
  }
}
```

| Field | Notes |
|---|---|
| sharing.enabled | `false` after the patient withdraws (CON-02). |
| sharing.withdrawn_at | When collection was turned off. `null` while sharing. |
| sharing.shared_with[] | Who can see the record. |

#### CON-02 · POST `/api/v1/patient/consents/withdraw/`

**Stop collecting the patient's records.** Records already collected stay, and the care team can still see them. Stories: INLAY-380. Screen: Access → Sharing off → "Stop sharing your records?" → Stop sharing.

Request body: `{ "reason": null }`. `reason` is optional free text.

Response `200`:

```json
{ "withdrawn_at": "2026-12-04T11:00:00Z", "collection": "stopped" }
```

Errors: `409 already_withdrawn`.

The backend should:

- Cancel the running record pull and any scheduled syncs.
- Keep an audit record of the withdrawal.
- To turn collection back on, the patient signs again with ONB-06 (`POST /api/v1/patient/consents/`).

#### ME-01 · Membership: add `membership` to GET `/api/v1/user/profile/`

**The patient's plan.** It decides which offers the app shows (the Plan tab and Profile's Membership row). Stories: INLAY-483 (and INLAY-422 / 423 for the Plan tab). Screens: Profile, the tab bar.

Add to the profile response:

```json
{ "membership": { "status": "free" } }
```

| Field | Notes |
|---|---|
| membership.status | `free`, `active`, `paused` or `cancelled`. Free patients see the upgrade offer; a paused member doesn't. |

The photo is already there (`photo_url`), and the sharing state comes from CON-01, so nothing else is needed.

#### ME-04 · POST `/api/v1/patient/record-export/`

**Download my record.** Emails the patient a secure link to a copy of their record. Stories: INLAY-483. Screen: Profile → Download my record.

Request body: `{ "format": "pdf" }`. `format` is optional and defaults to `pdf`.

Response `202`:

```json
{ "request_id": "exp_208", "status": "queued", "email_to": "o•••@example.com" }
```

| Field | Notes |
|---|---|
| email_to | The masked address the app shows in its message. |

Errors: `429` when the patient asks more than once an hour.

The email must not contain the record itself, only a time-limited secure link.

### What Matters Most

#### ONB-12 · POST `/api/v1/patient/what-matters/`

**The patient's top symptoms, each rated 1 to 10.** They come from the short chat shown while the record builds. Stories: INLAY-671. Screen: What Matters Most → Looks right, continue.

Request body:

```json
{
  "symptoms": [
    { "name": "back pain", "rating": 7 },
    { "name": "poor sleep", "rating": 8 },
    { "name": "anxiety", "rating": 5 }
  ]
}
```

| Field | Required | Notes |
|---|---|---|
| symptoms | yes | 1 to 3 items, sent once. |
| symptoms[].name | yes | Free text, at most 80 characters. |
| symptoms[].rating | yes | An integer from 1 to 10. |

Response `201`: `{ "saved_at": "2026-12-04T10:31:00Z" }`

Store them as patient-reported and share them with the care team. If the product decides not to store them in Milestone 1, the app drops this call.

### Devices (Terra)

Stories: INLAY-411 (connect), INLAY-412 (status). The device screens aren't designed yet. Background on Terra: [terra-integration.html](terra-integration.html).

#### DEV-01 · GET `/api/v1/patient/devices/providers/`

The devices a patient can connect.

Response `200`:

```json
{
  "providers": [
    { "id": "OURA", "name": "Oura", "kind": "ring" },
    { "id": "WITHINGS", "name": "Withings", "kind": "scale" }
  ]
}
```

| Field | Notes |
|---|---|
| id | Terra's provider code. |
| kind | `watch`, `ring`, `scale`, `bp_cuff` or `phone`. |

#### DEV-02 · POST `/api/v1/patient/devices/connections/`

Starts a Terra connection and returns the URL where the patient signs in to the device's service.

Request body:

```json
{ "provider": "OURA", "redirect_uri": "inlay://devices/callback" }
```

Response `201`:

```json
{ "connection_id": "dc_44f", "auth_url": "https://widget.tryterra.co/session/…", "expires_in": 900 }
```

The app opens `auth_url` in the system browser. Terra tells the backend the result by webhook. The backend then redirects to `inlay://devices/callback?status=success` (or `error`), and the app reloads DEV-03.

#### DEV-03 · GET `/api/v1/patient/devices/connections/`

Every connected device with its sync state.

Response `200`:

```json
{
  "results": [
    {
      "id": "dc_44f",
      "provider": "OURA",
      "name": "Oura",
      "status": "connected",
      "last_sync_at": "2026-12-04T09:58:00Z",
      "data_types": ["sleep", "activity", "heart_rate"],
      "error": null
    }
  ]
}
```

| Field | Notes |
|---|---|
| status | `connecting`, `connected`, `syncing`, `error` or `disconnected`. |
| error | When `status` is `error`: the reason, in plain words the app can show. |

#### DEV-04 · DELETE `/api/v1/patient/devices/connections/{id}/`

Disconnects one device and stops its data. Data already collected stays in the record.

Response `204`: no body.

## 4. Built already

These are in the backend now and need no backend work. The full request and response for each is in [milestone-1-api-reference.md](milestone-1-api-reference.md), and copy-paste curls are in [api-curls.md](api-curls.md).

| API | Endpoint | Stories |
|---|---|---|
| AUTH-01 | `POST /api/v1/auth/patient/activate/` | 368, 370 |
| AUTH-02 | `POST /api/v1/auth/patient/activate/password/` | 374 |
| AUTH-03 | `POST /api/v1/auth/patient/sign-in/` | 373 |
| AUTH-04 / 05 | `POST /api/v1/auth/two-factor/verify/`, `…/code/` | 373 |
| AUTH-06 | `POST /api/v1/auth/token/refresh/` | 373 |
| AUTH-07 / 08 | `POST /api/v1/auth/forgot-password/`, `/reset-password/` | 377 |
| AUTH-09 | `POST /api/v1/auth/logout/` | 378 |
| AUTH-10 | `POST /api/v1/auth/change-password/` | 482 |
| ONB-01 | `GET /api/v1/user/profile/` (`onboarding`, `pending_consents`, `photo_url`) | 373, 375, 422, 483 |
| ONB-02 / 03 | `GET /api/v1/patient/me/`, `POST /api/v1/patient/me/confirmation/` | 372, 422, 483 |
| ONB-04 | `GET /api/v1/patient/legal-documents/{kind}/` | 410 |
| ONB-05 / 06 | `GET /api/v1/patient/consents/pending/`, `POST /api/v1/patient/consents/` | 379 |
| ONB-07, 11 | `GET /api/v1/patient/ehr/systems/`, `…/systems/{id}/hospitals/` | 375 |
| ONB-08, 13, 14, 15 | `/api/v1/patient/ehr/connections/` (create, list, `{id}/`, `{id}/login/`) | 375, 483 |
| ONB-09 / 16 | `POST` / `GET /api/v1/patient/communication-consent/` | 410 |
| ONB-10 | `GET /api/v1/patient/ehr/record-sync/` | 376 |
| ME-02 | `GET /api/v1/patient/care-team/` | 484, 457 |
| NOT-01 to 03 | `GET /api/v1/patient/notifications/`, `{id}/read/`, `read-all/` | 422, 429 |
| NOT-04 | `POST` / `DELETE /api/v1/patient/push-devices/` | 376, 429 |

NOT-04 is in the backend, but the app hasn't set up push yet: it needs `expo-notifications`, Firebase config and a new build. Push messages must never carry a health detail; send a generic line and let the app load the detail after sign-in.

## 5. Open questions

| Topic | Question |
|---|---|
| Devices | The spec puts devices in the paid plan, but INLAY-411 and 412 are Milestone 1 patient stories. Can free patients connect a device? (DEV-01 to 04) |
| What Matters Most | Is it stored in Milestone 1? If not, the app drops ONB-12. (INLAY-671) |
| Home | One combined call (HOME-01), or should the app call APPT-01 and MED-01 itself? |
| Skipping Connect your records | Can a patient continue without connecting a hospital? Today `onboarding.step` stays at `connect_records` until one is connected. (ONB-08) |
| Return to the app after the hospital login | `EHR_APP_RETURN_URL` isn't set yet. The app is ready for `inlay://ehr-connect?status=ok&connection_id=…`; until then it polls (ONB-13). |
| Apple Health | The building screen shows an "Apple Health" source. Is it a Terra provider, or read on the phone? (ONB-10, DEV-01) |
| Signed URLs | Report images (REC-04) and the export link (ME-04) should be short-lived signed URLs, like `photo_url`. |
