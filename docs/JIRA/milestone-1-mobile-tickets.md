# Inlay mobile app: tickets assigned to Akshay

Source: Jira project INLAY, every ticket assigned to Akshay Bodakhe, pulled on 2026-12-01. All of them are **To Do**.

## At a glance

| Milestone | Stories | Frontend subtasks |
|---|---|---|
| **Milestone 1** (no milestone label) | 31 | 31 |
| Milestone 2 | 48 | 48 |
| Milestone 3 | 31 | 31 |
| **Total** | 110 | 110 |

> **Assumption:** these tickets carry only a `Milestone-2` or `Milestone-3` label in Jira. Unlabelled tickets are treated here as Milestone 1. Please confirm this with the team.

> Each story has one subtask called "Frontend (UI+API)", which is the mobile work item. The subtask key is in the last column. Subtask keys are matched to stories from Jira's numbering pattern. I did not open each subtask to confirm its parent.

## Milestone 1

### Getting in (9)

| Story | Title | Frontend subtask | User story |
|---|---|---|---|
| INLAY-368 | Register via invite | INLAY-382 | As a patient, I can register through the secure invite link. |
| INLAY-369 | Invitation Email | INLAY-384 | As a Patient, I should receive an invitation email from my practice with a one-time activation code and an “Activate account” button. The code works once and expires in 48 hours. |
| INLAY-370 | Activate Account | INLAY-386 | As a Patient, I should be able to open the invite link in my system and activate my account by entering my email, date of birth and the 6-digit code from my invitation. |
| INLAY-371 | Download App | INLAY-388 | As a Patient, I should be able to download the Inlay Health app from the App Store or Google Play using the links in my invitation email. |
| INLAY-372 | Identity verification | INLAY-390 | As a patient, I can verify my identity at onboarding. |
| INLAY-374 | Create Password | INLAY-394 | As a Patient, I should be able to create my password by entering and confirming it, with an option to show or hide what I type. |
| INLAY-373 | 2FA / login | INLAY-392 | As a patient, I can log in with 2FA and biometrics. |
| INLAY-377 | Forgot Password | INLAY-400 | As a Patient, I should be able to click “Forgot password?” on the sign-in screen to reset my password. |
| INLAY-378 | Log Out | INLAY-402 | As a Patient, I should be able to log out of the app. |

### Consent (2)

| Story | Title | Frontend subtask | User story |
|---|---|---|---|
| INLAY-379 | Sign consent | INLAY-404 | As a patient, I can review and sign consent before any data is collected. |
| INLAY-380 | Withdraw consent | INLAY-406 | As a patient, I can withdraw consent and stop the data pull. |

### First-time setup (4)

| Story | Title | Frontend subtask | User story |
|---|---|---|---|
| INLAY-375 | First-Time Setup | INLAY-396 | As a Patient signing in for the first time, I should be guided step by step to confirm my details, connect my health records and choose how Inlay contacts me about my care. |
| INLAY-410 | Updates About Your Care | INLAY-413 | As a Patient, I should be able to choose whether Inlay can text, call or email me about my care, and agree to the messaging terms. |
| INLAY-376 | Record Building & Ready | INLAY-398 | As a Patient, I should see my record being built from each source after connecting, be able to go to my dashboard while it builds, and see a summary by type once my record is ready. |
| INLAY-671 | Record Building & Ready | INLAY-672 | As a Patient, I should see what my free account does for me and tell Inlay what matters most while my record builds, until my record is ready. |

### Devices (2)

| Story | Title | Frontend subtask | User story |
|---|---|---|---|
| INLAY-411 | Connect device (Terra) | INLAY-415 | As a patient, I can connect a wearable via Terra. |
| INLAY-412 | Connection status | INLAY-417 | As a patient, I can see device connection & sync status. |

### Home & navigation (5)

| Story | Title | Frontend subtask | User story |
|---|---|---|---|
| INLAY-422 | Home Header | INLAY-436 | As a Patient, I should see a greeting with my name and photo, and a notifications bell showing how many unread notifications I have. |
| INLAY-423 | Bottom Navigation | INLAY-438 | As a Patient, I should be able to move between Home, Record, To do and Upgrade from the bottom menu. |
| INLAY-427 | Upcoming Appointments | INLAY-446 | As a Patient, I should see my next upcoming appointment details on Home, with an option to view every upcoming appointment. |
| INLAY-428 | Your Medicines | INLAY-448 | As a Patient, I should see my current medicines with the dose, how often I take them and who prescribed them, plus my supplements, and tap “See all” to view the full list. |
| INLAY-429 | Notifications | INLAY-450 | As a Patient, I should be able to open my notifications from Home, see what’s new, and go to the item each one is about. |

### Record (6)

| Story | Title | Frontend subtask | User story |
|---|---|---|---|
| INLAY-452 | Chronological record | INLAY-462 | As a patient, I can view my longitudinal record (labs, vitals, meds, DEXA). |
| INLAY-453 | Biomarker tracker | INLAY-464 | As a patient, I can view biomarkers with value, target, trend, status. |
| INLAY-454 | Biomarker Details | INLAY-466 | As a Patient, I should be able to open a biomarker and see its latest value against its range, how it has changed over time, and every result with its date and source. |
| INLAY-455 | Record tabs Details | INLAY-468 | As a Patient, I should be able to open any item in my record, such as an imaging report, visit, condition or procedure, and see its details and source. |
| INLAY-456 | Record Sections | INLAY-470 | As a Patient, I should be able to move between the sections of my record and see my conditions, visits, allergies, immunizations and procedures, and open any of them. |
| INLAY-457 | Medicines | INLAY-472 | As a Patient, I should see my medicines and supplements by status, open any of them to see its details and any record that lists it differently, and confirm how I take it. |

### Profile & account (3)

| Story | Title | Frontend subtask | User story |
|---|---|---|---|
| INLAY-482 | Change password | INLAY-487 | As a patient, I should be able to change my password. |
| INLAY-483 | Profile & connections | INLAY-489 | As a patient, I can manage profile, connected sources, goals, payment. |
| INLAY-484 | Your Doctor & Practice | INLAY-491 | As a Patient, I should see my physician and practice on my profile, and be able to call my practice from there. |

## Milestone 2

| Story | Title | Frontend subtask |
|---|---|---|
| INLAY-381 | AI-proposed goals | INLAY-408 |
| INLAY-419 | Overall & domain scores | INLAY-430 |
| INLAY-420 | Top priorities & tasks | INLAY-432 |
| INLAY-421 | Live data & trends | INLAY-434 |
| INLAY-425 | New Results | INLAY-442 |
| INLAY-458 | Add to Record – Allergy | INLAY-474 |
| INLAY-459 | Add to Record – Condition | INLAY-476 |
| INLAY-460 | Add to Record – Visit | INLAY-478 |
| INLAY-461 | Add to Record – Test Result | INLAY-480 |
| INLAY-485 | Alerts | INLAY-493 |
| INLAY-486 | Notification preferences | INLAY-495 |
| INLAY-593 | Today’s To-do | INLAY-619 |
| INLAY-594 | Free To Do – Filters & Completed | INLAY-621 |
| INLAY-606 | Ask HOL | INLAY-645 |
| INLAY-607 | Ask a Question | INLAY-647 |
| INLAY-608 | Medical Disclaimer | INLAY-649 |
| INLAY-609 | Voice chat | INLAY-651 |
| INLAY-610 | Chat History | INLAY-653 |
| INLAY-611 | Chats by Category | INLAY-655 |
| INLAY-612 | Ask Inlay – Home | INLAY-657 |
| INLAY-613 | Ask Inlay – To Do | INLAY-659 |
| INLAY-614 | Ask Inlay – Record | INLAY-661 |
| INLAY-615 | Ask Inlay – Plan | INLAY-663 |
| INLAY-616 | Ask Inlay – Care | INLAY-665 |
| INLAY-617 | Ask Inlay – Chat Sessions | INLAY-667 |
| INLAY-618 | Ask Inlay – Response Guardrails | INLAY-669 |
| INLAY-674 | Ways to Ask | INLAY-675 |
| INLAY-678 | Ask Inlay – Free Patient | INLAY-679 |
| INLAY-682 | Add to Record – Supplement | INLAY-683 |
| INLAY-685 | Plan Overview | INLAY-686 |
| INLAY-688 | Today – Exercise – Session & Logging | INLAY-689 |
| INLAY-691 | Today – Exercise – Easier Version or Own Programme | INLAY-692 |
| INLAY-694 | Today – Eat – Today’s Meals & Logging | INLAY-695 |
| INLAY-697 | Today – Eat – Diet Plan | INLAY-698 |
| INLAY-700 | Today – Eat – Drinks & History | INLAY-701 |
| INLAY-703 | Today – Mind – Today’s Practice | INLAY-704 |
| INLAY-706 | Today – Medication | INLAY-707 |
| INLAY-709 | Today – Measure | INLAY-710 |
| INLAY-712 | Today – Sleep | INLAY-713 |
| INLAY-715 | History – Overview | INLAY-716 |
| INLAY-718 | History – Yesterday | INLAY-719 |
| INLAY-721 | History – Your History | INLAY-722 |
| INLAY-724 | History – Exercise & Eat | INLAY-725 |
| INLAY-727 | History – Sleep & Mind | INLAY-728 |
| INLAY-730 | History – Medication | INLAY-731 |
| INLAY-733 | Progress – Overview | INLAY-734 |
| INLAY-736 | Progress – Add Weight | INLAY-737 |
| INLAY-739 | Outlook – Projection | INLAY-740 |

## Milestone 3

| Story | Title | Frontend subtask |
|---|---|---|
| INLAY-424 | Member App Tour | INLAY-440 |
| INLAY-426 | Cancelled Membership | INLAY-444 |
| INLAY-595 | Book a Test Through Inlay | INLAY-623 |
| INLAY-596 | Tests Scheduled & View | INLAY-625 |
| INLAY-597 | Pay & Place Order | INLAY-627 |
| INLAY-598 | Booking Confirmation | INLAY-629 |
| INLAY-599 | Member To Do – Today's To Do Overview | INLAY-631 |
| INLAY-600 | Member To Do – Upcoming & Booked | INLAY-633 |
| INLAY-601 | Member To Do – Filters & Completed | INLAY-635 |
| INLAY-602 | Care Tab | INLAY-637 |
| INLAY-603 | Category List | INLAY-639 |
| INLAY-604 | Item Details & Order | INLAY-641 |
| INLAY-605 | Book a Time | INLAY-643 |
| INLAY-891 | Enroll in package | INLAY-892 |
| INLAY-894 | Start Your Plan | INLAY-895 |
| INLAY-897 | You’re Enrolled | INLAY-898 |
| INLAY-900 | Bundled diagnostics | INLAY-901 |
| INLAY-903 | Establish Your Baseline | INLAY-904 |
| INLAY-906 | Schedule Your Tests | INLAY-907 |
| INLAY-909 | Package progress | INLAY-910 |
| INLAY-912 | Results to record | INLAY-913 |
| INLAY-915 | Subscribe to membership | INLAY-916 |
| INLAY-918 | Choose Billing | INLAY-919 |
| INLAY-921 | Payment Method | INLAY-922 |
| INLAY-924 | Manage subscription | INLAY-925 |
| INLAY-927 | Buy add-ons & packages | INLAY-928 |
| INLAY-930 | Invoices & receipts | INLAY-931 |
| INLAY-933 | Failed-payment handling | INLAY-934 |
| INLAY-936 | AI usage & overage | INLAY-937 |
| INLAY-939 | Refunds | INLAY-940 |
| INLAY-942 | Credit Nearly Used | INLAY-943 |
