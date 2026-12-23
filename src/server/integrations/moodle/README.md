# Moodle integration

This folder will own server-side Moodle requests, response validation, and mapping to the dashboard's data model. The future client will pass validated student-visible data to `src/server/sync/`. [The synthetic fixture](synthetic-student-view.json) can be read locally without any dependencies or network access.

## Step 1 status

**Pending NU IT confirmation and approved service checks.** The signed-in account confirmed linked course and activity IDs, an assignment due date and submission state, blank and published grades, visible weighting and categories, and `.ics` file download. Approval for a private dashboard, credential provisioning, available service fields, and polling limits remain open.

### Institutional evidence

- CiLT documents normal sign-in, links to an NU Moodle Student Guide, and directs Moodle technical questions to `helpdesk@nu.edu.kz`. The linked student guide could not be opened in the public documentation check. [CiLT Moodle guides](https://cilt.nu.edu.kz/moodle) · [CiLT Moodle FAQs](https://cilt.nu.edu.kz/moodlefaqs)
- NU's orientation materials describe registered courses, assignments, and grades as uses of the Moodle website. The public NU material reviewed gave no policy for using a personal dashboard, provisioning a read-only student service, polling it, or using calendar export as the sole supported source. [NU orientation guide](https://prev.nu.edu.kz/en/page/orientatsiya)
- Upstream Moodle documents administrator-controlled external services, enabled functions and capabilities, and administrator-issued or permission-based personal tokens. NU IT needs to confirm its own configuration and authorization. [Moodle web service administration](https://docs.moodle.org/503/en/Using_web_services)

### Student view and service verification

The following checks used the student's signed-in Moodle pages. Service checks require NU IT approval, provisioned student access, and documentation for the functions NU enables.

| Data | Authenticated Moodle UI check | Approved service check |
| --- | --- | --- |
| Enrolled courses | My Courses shows course names with numeric IDs in official course links. | Pending. Verify the enrolled course and stable course ID. |
| Assignment deadlines | The sampled assignment linked by numeric activity ID and displayed a due date and time. | Pending. Verify the activity ID, due date, and how a missing due date is represented. |
| Submission status | The assignment showed a submitted-for-grading state and a separate grading status. | Pending. Record observed statuses and how an unavailable status is represented. |
| Published grades | Grade reports showed numeric positive grades, score ranges, and course totals. | Pending. Compare values and visibility with the student view. |
| Blank grade and numeric zero | Blank grades appeared as a dash. A published zero was absent from the sampled reports. | Pending. Record the actual representation of each and how an item outside the student's view is handled. |
| Categories and weights | Reports showed category headings and a calculated-weight column with percentages or a dash. | Pending. Verify which category and weight fields are returned and when they are omitted. |

Upstream Moodle describes the user report's grade breakdown, calculated weights, and course total. Course settings can hide weights. UI visibility and service field availability need separate checks. Record field presence and semantics. Replace all identifiers, names, dates, and values with invented equivalents before saving any observed response shapes. [Moodle user report](https://docs.moodle.org/503/en/User_report)

### Calendar export

The authenticated export page provides a file download and a subscription URL control. The course-events export for this month contained quiz opening and closing events with distinct event UIDs, categories, descriptions, and UTC timestamps. The sampled export contained no direct activity URLs, even though the dashboard calendar linked to the quizzes. Assignment deadline coverage remains unverified. The recent-and-upcoming range returned a valid empty calendar in this session. Keep a subscription URL private because it grants access to the feed.

The deadlines milestone is pending confirmation that calendar export is the only NU-supported source for the dashboard. Once confirmed, compare an exported course event with its assignment page and check deadline coverage, time zone, export range, event identity, and availability of a link back to the activity. Confirm whether subscriptions and automated refresh are permitted. A file-only export would support manual imports.

## Synthetic development data

[`synthetic-student-view.json`](synthetic-student-view.json) models the observed student view using invented dashboard-side data. It includes a course, a submitted assignment with a UTC deadline, an assignment of unknown status, and three grade items. `score: null` represents a blank grade, `score: 0` exercises a synthetic published-zero edge case, and `score: 8` represents a published nonzero grade. An example category and percentage weight demonstrate optional metadata. Actual response keys and values await service verification.

[`synthetic-course-calendar.ics`](synthetic-course-calendar.ics) mirrors the observed event properties with invented data. Its opening and closing events have distinct UIDs and no activity URLs. Check the fixtures by parsing the JSON and verifying `null`, `0`, and `8` remain distinct, then checking that both calendar events have UTC timestamps and unique UIDs. The roadmap example check remains open for a published zero and approved service samples.

## Unsent Helpdesk draft

**To** `helpdesk@nu.edu.kz`  
**Subject** Read-only Moodle access for a private student dashboard

Hello NU IT Helpdesk,

Does NU offer an approved way for a student to connect a private, read-only dashboard to their own Moodle data? I would like to read only my enrolled courses, assignment due dates and submission status, and published grades with available category and weight information.

If NU supports this use, could you point me to the approved service, how a student requests access, the documentation for its available functions and fields, and any credential expiry or renewal requirements? Are hourly daytime refreshes and occasional checks of a single course's gradebook every 10 minutes permitted? Please include any request limits or required minimum interval.

If a student web service is unavailable for this use, is Moodle calendar export the only supported option for a private dashboard? Is it available as a downloadable file, a subscription, or both, and are there limits on automated subscription refresh?

Thank you.
