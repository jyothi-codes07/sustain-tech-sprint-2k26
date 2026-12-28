# Product Requirements Document (PRD)
# GreenCampus — Smart Campus Sustainability Action & Intelligence Platform

**Version:** 3.0  
**Status:** Hackathon MVP specification  
**Product type:** Responsive full-stack web application  
**Hackathon track:** Full Stack for Impact  
**Primary stack:** MongoDB, Express.js, React.js, Node.js (MERN)  
**AI assistance:** Google Gemini API (optional, with deterministic fallback)  
**Development tools:** Google Stitch, Google Antigravity  
**Deployment:** Vercel (frontend), Render (backend), MongoDB Atlas (database)

---

## 1. Executive Summary

GreenCampus is a campus sustainability operations platform that turns environmental observations into accountable maintenance actions and uses transparent, SDG-aligned indicators to help institutions identify recurring problems and improve campus operations.

Students and faculty report environmental issues. Administrators review and prioritize reports, assign work to maintenance staff, and verify completed work. Maintenance staff use a task-focused interface to carry out assigned work and submit completion notes and evidence. The platform then uses verified operational records to show issue trends, recurring hotspots, preventive actions and a Campus Sustainability Index.

GreenCampus addresses four core campus issue categories:

- Water wastage and leakage.
- Electricity wastage.
- Waste management and segregation.
- Green-space and plant maintenance.

**Core workflow:**

`Report → Understand → Assign → Act → Submit Evidence → Verify → Improve`

The product must be a reliable end-to-end application first. AI, advanced analytics and external integrations must never prevent the core workflow from functioning.

## 2. Problem Statement

Educational institutions face environmental challenges including water wastage, unnecessary electricity consumption, improper waste disposal and poorly maintained green spaces.

Students and faculty may notice these problems but lack a consistent way to report them and track progress. Administrators may lack a unified view of incoming issues, assignments, completion evidence, recurring locations and sustainability performance. Maintenance teams need clear task details and a simple way to report work completion.

GreenCampus provides a shared system for reporting, assigning, resolving and verifying environmental issues, while turning operational data into actionable sustainability insights.

## 3. Product Vision and Goals

### 3.1 Vision

Make every campus community member a participant in sustainability and give campus administrators the information and workflows needed to turn environmental concerns into verified action.

### 3.2 Primary goals

1. Make environmental issue reporting quick and accessible.
2. Provide a complete, accountable maintenance workflow.
3. Ensure final resolution is verified by an administrator.
4. Give administrators useful operational analytics and recurring-issue insights.
5. Track performance across five relevant Sustainable Development Goals.
6. Encourage preventive action rather than repeatedly reacting to the same issue.
7. Use AI only where it improves triage or decision support.

### 3.3 MVP success criteria

A judge must be able to see this complete journey on the deployed application:

1. A student/faculty user logs in and submits a water, electricity, waste or GreenCare issue.
2. The application stores the issue in MongoDB and generates a tracking ID.
3. An administrator reviews the issue and assigns it to maintenance staff.
4. The maintenance user sees the assigned task and starts work.
5. The maintenance user submits completion notes and, if configured, an after-work photograph.
6. The administrator verifies the submission or requests rework.
7. The reporter sees the updated status and history.
8. The administrator dashboard reflects the database-backed change.

## 4. Target Users and Roles

| Role | Primary needs | Permissions |
|---|---|---|
| Student | Report environmental problems and follow progress | Register, log in, submit issues, view own issues and permitted public/community issue summaries |
| Faculty | Report problems and follow progress | Same core permissions as student; optional department field |
| Administrator | Coordinate campus sustainability operations | View/manage all issues, set priority, assign staff, verify work, manage preventive actions and view analytics |
| Maintenance Staff | Receive and complete assigned work | View own assigned tasks, start work, submit completion notes/evidence and report inability to complete |

### 4.1 Access-control rules

- Public registration is limited to Student and Faculty roles.
- Users must not be able to select Admin or Maintenance Staff during public registration.
- Admin accounts and the demonstration maintenance account must be seeded or provisioned securely.
- Maintenance staff can access only tasks assigned to their account.
- Maintenance staff cannot mark issues finally Resolved.
- Only administrators can approve completion and mark an issue Resolved.
- All permissions must be enforced on the backend, not only in the frontend.

## 5. SDG Alignment

GreenCampus directly maps its four issue categories and supporting sustainability activities to five SDGs.

| SDG | Goal | GreenCampus contribution |
|---|---|---|
| SDG 6 | Clean Water and Sanitation | Water leak reporting, tank/pipe issues and water-maintenance actions |
| SDG 7 | Affordable and Clean Energy | Electricity wastage reporting and energy-saving actions |
| SDG 11 | Sustainable Cities and Communities | Campus cleanliness, safe shared spaces and green-space maintenance |
| SDG 12 | Responsible Consumption and Production | Waste segregation, recycling and responsible disposal |
| SDG 13 | Climate Action | Green-space preservation and documented environmental initiatives |

SDG 16 (Peace, Justice and Strong Institutions) may be described as a supporting governance benefit because the platform improves accountability, but it is not part of the five-category core sustainability score.

## 6. Product Modules

### Module 1 — EcoReport: Environmental Issue Reporting

Students and faculty can report issues through a simple responsive form.

Required fields:

- Title.
- Description.
- Category.
- Campus location (block/building, floor, room or area).
- Optional image evidence, if upload service is configured.
- Submission timestamp (generated by server).

Categories:

| Category key | Display name | Example |
|---|---|---|
| `water` | Water | Leaking tap, overflowing tank, pipe leak |
| `electricity` | Electricity | Lights/fans left on, unnecessary equipment use |
| `waste` | Waste Management | Overflowing bin, poor segregation, improper disposal |
| `greencare` | GreenCare | Dry plants, irrigation issue, garden maintenance |

On submission, the backend generates a unique tracking ID and sets the initial status to `Pending`.

### Module 2 — EcoSignal: AI-Assisted Triage

EcoSignal provides decision support for administrators.

Potential functions:

- Suggest a category from the report title and description.
- Suggest a priority (`Low`, `Medium`, `High`, `Urgent`).
- Suggest an appropriate first maintenance action.
- Identify possible duplicate open reports using category, normalized location and text similarity.
- Explain why a report may be urgent or similar to another report.

Rules:

- AI results are suggestions, not decisions.
- The administrator can accept, edit or reject suggestions.
- AI must never assign staff, change status or resolve an issue autonomously.
- Report submission must work even if Gemini is unavailable.
- Use deterministic keyword/category rules as a fallback.
- Gemini API keys must remain on the backend.

### Module 3 — EcoAction: Maintenance and Verification

Administrators can assign an issue to a maintenance user. The worker receives a clear task view with the issue description, category, location, priority and instructions.

Worker actions:

- View assigned tasks.
- Start work.
- Add completion notes.
- Upload after-work evidence when configured.
- Submit work for administrator verification.
- Mark unable to complete and provide a reason.

Administrator actions:

- Review submitted notes and evidence.
- Approve completion.
- Reject completion and request rework with a note.
- View the full status history.

### Module 4 — Campus Intelligence: Analytics and Sustainability Index

The administrator dashboard presents operational performance using persisted records.

Required indicators:

- Total issues.
- Pending issues.
- Assigned issues.
- In-progress issues.
- Awaiting-verification issues.
- Resolved issues.
- Resolution rate.
- Category-wise issue counts.
- Status-wise issue counts.
- Recurring issue locations/categories.
- Median or average resolution time where enough data exists.

Charts:

- Doughnut chart: issue distribution by category.
- Bar chart: issue distribution by status.
- Line chart: reports or resolutions over time, when enough data exists.
- SDG scorecards and score trend.

### Module 5 — GreenCare: Green-Space Follow-up

GreenCare handles plant-health, irrigation and garden-maintenance reports.

P1 capabilities:

- Record a follow-up inspection date.
- Add maintenance notes.
- Track inspection due/completed status.
- Link follow-ups to the original issue.
- Show overdue follow-ups to administrators.

Do not claim that a plant recovered solely because a worker uploaded a photograph. Recovery requires a follow-up observation or other supporting evidence.

### Module 6 — EcoCommunity: Community Participation

Optional P2 capabilities:

- Let users support an existing issue using a “Me Too” action.
- Show the number of supporters on an issue.
- Reduce duplicate submissions by surfacing similar reports.
- Award Green Points only for defined, verified contributions.
- Display recognition without exposing private reporter information.

Community support must not allow users to alter issue status or impersonate other reporters.

## 7. Functional Requirements

### FR-01: Landing Page

The landing page shall:

- Display GreenCampus branding and the tagline “Turning Campus Challenges into Sustainable Action.”
- Explain the reporting-to-resolution workflow.
- Show the four environmental categories.
- Explain the five SDG alignments.
- Provide Login and Register actions.
- Use campus imagery only when supplied or appropriately licensed.
- Show live statistics only when sourced from application data; label all sample figures as demo data.

### FR-02: Authentication

The system shall:

- Register students and faculty.
- Authenticate all four roles.
- Hash passwords using a suitable password-hashing library.
- Provide a protected current-user endpoint.
- Support logout and invalid/expired-session handling.
- Protect frontend routes and backend APIs.
- Prevent public creation of privileged roles.

### FR-03: Issue Submission

The system shall:

- Validate required fields on the backend.
- Accept only supported categories.
- Normalize and validate location input.
- Generate a unique tracking ID.
- Persist the report in MongoDB.
- Return a clear success response and tracking ID.
- Provide helpful validation and failure messages.

### FR-04: Issue Listing and Tracking

- Students/faculty can view their own reports.
- Authorized users can view permitted community issue summaries.
- Administrators can view all reports.
- Maintenance users can view only assigned tasks.
- Issue details show status, location, category, timestamps and relevant notes.

### FR-05: Administrator Issue Management

Administrators shall be able to:

- Search issues by tracking ID, title and location.
- Filter by category, status and priority.
- Review issue details and evidence.
- Set or adjust category and priority.
- Assign an issue to a maintenance account.
- Review completion submissions.
- Approve work or request rework.
- Add administrative notes.

### FR-06: Status Lifecycle

Allowed statuses:

1. `Pending` — Newly submitted and awaiting review.
2. `Assigned` — Administrator assigned the task.
3. `In Progress` — Maintenance staff started work.
4. `Awaiting Verification` — Maintenance staff submitted work for review.
5. `Resolved` — Administrator approved the work.
6. `Rework Required` — Administrator rejected the submission and requested further work.
7. `Unable to Complete` — Maintenance staff reported a blocker for administrator review.

The backend must validate transitions and record the actor, timestamp and optional note for every important transition. A worker cannot set `Resolved`.

### FR-07: Maintenance Task Interface

The maintenance interface shall:

- Be mobile-friendly.
- Show assigned tasks with priority and location.
- Show task description and instructions.
- Provide Start Work.
- Accept completion notes.
- Accept an after-work image if image storage is configured.
- Provide Submit for Verification.
- Provide Unable to Complete with a reason.
- Show whether work is awaiting verification or needs rework.

### FR-08: Search and Filtering

Support search/filtering by:

- Tracking ID.
- Title and description where practical.
- Category.
- Location.
- Status.
- Priority.

Filters should be combinable in the administrator view.

### FR-09: Dashboard Analytics

All displayed counts and rates must be derived from MongoDB records.

The dashboard shall include:

- Summary cards.
- Category and status charts.
- Time-based trends where data permits.
- Resolution rate with a clearly documented formula.
- Recurring hotspots grouped by normalized location and category.

Do not invent statistics to fill empty charts. Use a useful empty state or clearly labelled demonstration data.

### FR-10: Sustainability Suggestions

Provide category-specific, rule-based suggestions:

- Water: inspect leaking taps, pipes and overhead tanks.
- Electricity: switch off unused classroom lights, fans and equipment.
- Waste: separate biodegradable/recyclable waste and improve collection schedules.
- GreenCare: schedule watering and routine garden inspections.

AI-generated recommendations may supplement these rules but must not replace them.

### FR-11: Campus Sustainability Index (CSI)

The administrator dashboard shall provide an operational sustainability index on a 0–100 scale, with five SDG-aligned category scorecards.

The CSI must:

- Display SDG 6, 7, 11, 12 and 13 category scores.
- Explain the indicators and weighting used.
- Show the period covered and data coverage.
- Compare the current period with a comparable previous period.
- Show historical trends where sufficient data exists.
- Identify the strongest-performing area and the area needing attention.
- Show “Building baseline” or “Insufficient data” when the dataset is too small.
- Clearly label demonstration scores as sample data.

Suggested initial category score formula, configurable and documented:

- 40% verified resolution performance.
- 25% recurrence performance.
- 20% timeliness against a configured target.
- 15% verified preventive actions.

For example, verified resolution performance can be calculated as resolved issues divided by eligible issues in the selected category and period. Recurrence performance should be based on repeat reports for the same normalized location/category, not simply total report volume. Timeliness should use recorded timestamps and a disclosed target. Preventive-action performance should count only actions with recorded completion and administrator verification.

The overall CSI may be the average of category scores only when all five categories meet the minimum data threshold. Otherwise, show available category scores and explain that an overall score is not yet reliable. Do not silently treat missing data as zero or fabricate a complete score.

The CSI is an **operational performance indicator**, not proof of actual reductions in water use, electricity consumption, waste or emissions.

### FR-12: Sustainability Improvement Tracking

The dashboard shall compare equivalent periods and show changes in:

- Number of reported issues.
- Verified resolution rate.
- Recurrence rate.
- Median resolution time.
- Preventive actions completed.
- SDG-wise operational scores.

It shall highlight recurring categories and locations and allow administrators to identify root causes.

### FR-13: Preventive Sustainability Action Board

Administrators may create preventive actions such as:

- Inspect water taps in a building.
- Conduct an electricity-use awareness check.
- Review waste-segregation bins.
- Schedule a garden inspection.

Each action may include title, description, SDG/category, owner or department, target date, status, related issues and completion note. The board shall show planned, in-progress, completed and overdue actions.

### FR-14: Verified Environmental Impact Register

This is an advanced extension, not a prerequisite for the core MVP.

The platform may record documented outcomes such as:

- Water saved (litres).
- Electricity saved (kWh).
- Waste recycled/diverted (kg).
- Trees/plants planted or maintained (count).
- Carbon-equivalent estimates, only with a disclosed conversion method and source.

Each record must include quantity, unit, reporting period, methodology, source/evidence, recorder and verification status. Estimated and unverified values must be visibly labelled. Never infer measured savings from complaint closure alone.

### FR-15: Notifications

P1 in-app notifications may be generated for:

- Issue submitted.
- Issue assigned.
- Work started.
- Work submitted for verification.
- Work approved or sent back for rework.

Email, SMS and push notifications are outside the core MVP.

### FR-16: Duplicate Awareness and Community Support

P1/P2 duplicate awareness may suggest similar open issues based on category, location and text. It must not silently block a new report. If implemented, community support counts must be stored and protected against repeated votes by the same account.

### FR-17: GreenCare Follow-up

Administrators may schedule a follow-up inspection date and record the result. Overdue inspections should be visible in the administrator view.

## 8. Non-Functional Requirements

- **Usability:** Clear role-specific workflows with minimal unnecessary steps.
- **Responsive design:** Support desktop and mobile browsers; maintenance screens should be mobile-first.
- **Security:** Hash passwords, validate input, protect secrets, enforce role permissions server-side and restrict uploads.
- **Reliability:** Core workflows must work if Gemini or Cloudinary is unavailable.
- **Data integrity:** Validate status transitions, assignments and verification.
- **Performance:** Keep queries indexed where useful and paginate larger lists.
- **Maintainability:** Use modular frontend/backend structure and consistent API response patterns.
- **Accessibility:** Readable contrast, labelled fields, keyboard-accessible controls and text labels in addition to color-coded status.
- **Deployment:** Vercel frontend, Render backend and MongoDB Atlas database.

## 9. User Journeys

### 9.1 Student/Faculty

1. Open GreenCampus.
2. Register or log in.
3. Select Report an Issue.
4. Enter title, description, category and campus location.
5. Optionally attach a photograph.
6. Submit and receive a tracking ID.
7. Open My Reports.
8. View status and status history.
9. Read the resolution note after administrator verification.

### 9.2 Administrator

1. Log in to the command center.
2. Review new reports and dashboard indicators.
3. Search/filter reports.
4. Open a report and review evidence.
5. Review AI suggestions, if available.
6. Confirm category and priority.
7. Assign maintenance staff.
8. Monitor progress.
9. Review completion notes and evidence.
10. Approve work or request rework.
11. Review CSI, recurring hotspots and preventive actions.

### 9.3 Maintenance Staff

1. Log in to the maintenance portal.
2. View assigned tasks.
3. Open a task and read location/instructions.
4. Start work.
5. Perform the task.
6. Add completion notes and optional after-work evidence.
7. Submit for verification.
8. If blocked, report inability to complete with a reason.
9. Wait for administrator verification.

## 10. Data Model

Keep the initial database small and practical.

### 10.1 Users

- `_id`
- `name`
- `email` (unique)
- `passwordHash`
- `role` (`student`, `faculty`, `admin`, `maintenance`)
- `department` (optional)
- `createdAt`
- `updatedAt`

### 10.2 Issues

- `_id`
- `trackingId` (unique)
- `title`
- `description`
- `category`
- `location` (structured fields or normalized text)
- `priority`
- `status`
- `reportedBy` (User reference)
- `assignedTo` (User reference, optional)
- `beforeImageUrl` (optional)
- `afterImageUrl` (optional)
- `completionNote` (optional)
- `verificationNote` (optional)
- `statusHistory` (embedded entries or separate collection)
- `greenCareFollowUpDate` (optional)
- `createdAt`
- `updatedAt`
- `resolvedAt` (optional)

### 10.3 SustainabilityActions

- `_id`
- `title`
- `description`
- `sdg`
- `category`
- `owner` or `department`
- `targetDate`
- `status` (`Planned`, `In Progress`, `Completed`, `Overdue`)
- `relatedIssues` (optional Issue references)
- `createdBy`
- `createdAt`
- `updatedAt`
- `completedAt` (optional)

### 10.4 Notifications (P1)

- `_id`
- `recipient`
- `issue` (optional)
- `type`
- `message`
- `readAt` (optional)
- `createdAt`

### 10.5 EnvironmentalImpactRecords (advanced)

- `_id`
- `sdg`
- `category`
- `metric`
- `value`
- `unit`
- `periodStart`
- `periodEnd`
- `methodology`
- `evidenceUrl` (optional)
- `sourceDescription`
- `verificationStatus`
- `recordedBy`
- `verifiedBy` (optional)
- `createdAt`
- `verifiedAt` (optional)

CSI values should be calculated from eligible issue and preventive-action records. If historical snapshots are stored, retain the period, calculation version and source references.

## 11. API Requirements

All protected endpoints must authenticate the caller and enforce role authorization.

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Register student/faculty | Public |
| POST | `/api/auth/login` | Log in | Public |
| GET | `/api/auth/me` | Current user | Authenticated |
| POST | `/api/issues` | Submit issue | Student/Faculty |
| GET | `/api/issues/my` | Own reports | Student/Faculty |
| GET | `/api/issues` | List permitted reports | Role-based |
| GET | `/api/issues/:id` | Issue details | Role-based |
| PATCH | `/api/issues/:id/assign` | Assign maintenance | Admin |
| GET | `/api/worker/tasks` | Assigned tasks | Maintenance |
| PATCH | `/api/issues/:id/start` | Start work | Assigned Maintenance |
| PATCH | `/api/issues/:id/submit` | Submit work/evidence | Assigned Maintenance |
| PATCH | `/api/issues/:id/unable` | Report blocker | Assigned Maintenance |
| PATCH | `/api/issues/:id/verify` | Approve or request rework | Admin |
| GET | `/api/analytics` | Dashboard metrics | Admin |
| GET | `/api/sustainability/score` | CSI and SDG scores | Admin |
| GET | `/api/sustainability/trends` | Period comparisons | Admin |
| GET | `/api/sustainability/hotspots` | Recurring locations/categories | Admin |
| GET | `/api/sustainability/actions` | List preventive actions | Admin |
| POST | `/api/sustainability/actions` | Create preventive action | Admin |
| PATCH | `/api/sustainability/actions/:id` | Update preventive action | Admin |
| GET | `/api/sustainability/impact` | List impact records | Admin |
| POST | `/api/sustainability/impact` | Record impact | Admin |
| PATCH | `/api/sustainability/impact/:id/verify` | Verify impact | Admin |
| GET | `/api/notifications` | Current-user notifications | Authenticated |

The implementation must define request/response bodies, validation and error formats. Do not implement unused endpoints merely because they appear in this roadmap; prioritize the P0 workflow.

## 12. AI and External Services

### 12.1 Gemini API

Use only for optional decision-support tasks:

- Category suggestion.
- Priority suggestion.
- Recommended maintenance action.
- Sustainability recommendations based on aggregated, non-sensitive statistics.

Do not send passwords, authentication tokens or unnecessary personal information to the AI service. Validate and constrain model output. AI must not autonomously modify issue records or make final resolution decisions.

Fallback behavior:

- If Gemini is unavailable, use category keywords and static recommendation rules.
- The user can always submit an issue.
- Administrators can always manually set category and priority.

### 12.2 Cloudinary

Optional image storage for before/after evidence.

- Upload through the backend or a securely configured signed flow.
- Restrict file types and size.
- Store only secure returned URLs and relevant metadata.
- Keep credentials out of frontend bundles and Git.

### 12.3 Maps

Maps are not required for the MVP. Use campus block/building/floor/area fields. Add a map only if accurate campus location data is available and the core application is already stable.

### 12.4 Other integrations

Payment gateways, IoT sensors, Socket.io, SMS and complex push notifications are out of scope for the six-hour MVP unless the problem statement or judges explicitly require them.

## 13. UI / UX Requirements

### 13.1 Visual direction

- Modern, professional sustainability product.
- Green-led palette with neutral backgrounds and restrained accent colors.
- Strong typography and clear hierarchy.
- Consistent spacing, cards, buttons, forms, tables and status labels.
- Avoid excessive gradients, decorative animations and clutter.
- Use meaningful empty, loading, success and error states.
- Responsive layouts for desktop and mobile.

### 13.2 Landing page

- GreenCampus brand and tagline.
- Clear explanation of the problem and solution.
- Four issue categories.
- Five SDG alignment section.
- Reporting-to-verification workflow.
- Login/register actions.
- Only data-backed or explicitly labelled demo statistics.

### 13.3 Student/Faculty portal

- Personal dashboard.
- Prominent Report Issue action.
- Simple reporting form.
- My Reports list with tracking IDs and status.
- Issue detail and timeline.
- Category-specific sustainability tips.

### 13.4 Administrator command center

- Summary cards.
- Issue management table with search and filters.
- Issue detail and assignment controls.
- Verification queue.
- Analytics charts.
- Campus Sustainability Index with five SDG cards, trend comparison, methodology and data coverage.
- Recurring hotspot view.
- Preventive action board.

### 13.5 Maintenance portal

- Mobile-first task list.
- Clear priority and location.
- Task details and instructions.
- Large Start Work and Submit for Verification actions.
- Completion note and optional photo upload.
- Unable to Complete action.
- Clear rework state.

## 14. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Styling | Tailwind CSS |
| Routing | React Router |
| Charts | Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | Password hashing and JWT or secure session approach |
| AI | Gemini API, optional |
| Image storage | Cloudinary, optional |
| API testing | Postman |
| Version control | Git and GitHub |
| UI design | Google Stitch |
| AI coding agent | Google Antigravity |
| Frontend deployment | Vercel |
| Backend deployment | Render |

## 15. Six-Hour Hackathon Execution Strategy

The team should protect the end-to-end workflow and deploy early.

| Phase | Target time | Deliverable |
|---|---:|---|
| Scope confirmation and setup | 20 min | Repo, folders, environment and agreed API/data contracts |
| Authentication and database | 40 min | MongoDB connection and role-based login |
| Reporting and student tracking | 45 min | Submit issue and view own reports |
| Admin management and assignment | 45 min | Review, filter and assign |
| Worker workflow and verification | 40 min | Start, submit and administrator approval |
| Analytics and sustainability layer | 35 min | Database-backed dashboard, basic SDG indicators |
| AI, polish and deployment checks | 25 min | Optional AI fallback, responsive polish and smoke tests |
| Deployment buffer and demo rehearsal | 30 min | Live application and verified demo |

The schedule is a target, not a reason to skip testing. If time is lost, cut features in this order: community points, advanced AI, advanced impact register, notifications, maps and elaborate animations. Do not cut role authorization, database persistence, verification or deployment testing.

## 16. Prioritization

### P0 — Must work

- Landing page.
- Student/faculty registration and login.
- Secure admin and maintenance accounts.
- Role-based access enforced on backend.
- Issue submission and tracking ID.
- Student report list.
- Admin issue list, search and filters.
- Admin assignment to maintenance.
- Worker assigned-task view.
- Worker start and submit-for-verification actions.
- Admin approve/rework action.
- MongoDB persistence.
- Basic database-backed dashboard.
- Deployment and end-to-end test.

### P1 — Add after P0 works

- Status timeline.
- Cloudinary image evidence.
- Basic CSI with transparent formula and insufficient-data state.
- SDG-wise scorecards.
- Category-specific sustainability suggestions.
- Recurring hotspot detection.
- Basic Gemini triage with fallback.
- GreenCare follow-up.
- Preventive Sustainability Action Board.
- In-app notifications.

### P2 — Only if time permits

- Community “Me Too” support and Green Points.
- Advanced Gemini EcoAdvisor.
- Environmental Impact Register with verified measurements.
- Advanced duplicate detection.
- Exportable sustainability reports.
- Maps and live updates.

## 17. Acceptance Criteria

The MVP is ready for judging when:

- [ ] Student/faculty can register and log in.
- [ ] Admin and maintenance accounts are provisioned securely.
- [ ] Public registration cannot create privileged accounts.
- [ ] Users can submit issues in all four categories.
- [ ] Each issue is stored in MongoDB and receives a tracking ID.
- [ ] Students/faculty can view their own reports.
- [ ] Admin can view, search and filter reports.
- [ ] Admin can assign a report to maintenance staff.
- [ ] Maintenance staff can see only assigned tasks.
- [ ] Maintenance staff can start work and submit completion notes.
- [ ] Maintenance staff cannot mark an issue Resolved.
- [ ] Admin can approve work or request rework.
- [ ] Important status changes record actor and timestamp.
- [ ] Dashboard figures are calculated from database records.
- [ ] Empty/insufficient data is clearly represented.
- [ ] SDG scores show methodology and data coverage.
- [ ] Demo/sample values are clearly labelled.
- [ ] Environmental savings are never inferred from complaint closure alone.
- [ ] AI/API failure does not break the core workflow.
- [ ] Frontend and backend are deployed and communicate successfully.
- [ ] The complete report → assign → work → submit → verify journey works on the deployed application.

## 18. Judge Demonstration Plan

Use one coherent scenario rather than showing disconnected screens.

1. Introduce GreenCampus and the campus sustainability problem.
2. Log in as a student and report a leaking tap in a named campus block.
3. Show the tracking ID and student report list.
4. Log in as administrator and review the issue and triage suggestion.
5. Assign it to maintenance staff.
6. Log in as maintenance staff and start the task.
7. Submit completion notes and an after-work photograph if uploads are enabled.
8. Log in as administrator and approve the work.
9. Return to the student view and show the verified status and history.
10. Show the dashboard, recurring hotspot insight and SDG indicators.
11. Explain the distinction between operational improvement and measured environmental impact.

Use clearly labelled seeded/demo records where needed. Do not present sample figures as real campus performance or measured environmental savings.

## 19. Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Scope too large for six hours | Freeze P0 and defer P1/P2 |
| AI API slow or unavailable | Deterministic fallback; AI is optional |
| Image upload integration delays | Complete text workflow first |
| Role/permission bugs | Backend middleware and role-by-role tests |
| Worker marks issue resolved | Restrict final verification to admin |
| Misleading sustainability score | Transparent formula and insufficient-data state |
| No historical data | Use baseline state or labelled demo data |
| Deployment takes too long | Deploy a minimal skeleton early and keep a time buffer |
| Inconsistent frontend/backend contracts | Agree API shapes before parallel coding |

## 20. Product Differentiators

GreenCampus should stand out through reliable execution and connected capabilities:

1. **Closed-loop accountability:** A report becomes an assigned task, submitted work and administrator-verified resolution.
2. **EcoSignal:** AI-assisted issue understanding and priority suggestions with human oversight.
3. **Campus Sustainability Index:** Transparent SDG-wise operational performance with period comparisons and data coverage.
4. **Recurring hotspot intelligence:** Identify where and what kinds of issues repeatedly occur.
5. **Preventive action tracking:** Move from repeated repairs toward planned inspections and prevention.
6. **Verified environmental impact:** Record actual measured outcomes only when supported by evidence and methodology.

### Judge-facing product statement

“GreenCampus turns campus environmental complaints into verified maintenance actions, then uses transparent SDG-aligned indicators to help institutions identify recurring problems, plan preventive action and measure operational improvement.”

## 21. Final Product Definition

GreenCampus is a responsive, role-based campus sustainability action and intelligence platform. It connects students, faculty, administrators and maintenance staff through a complete environmental issue lifecycle, then uses verified operational records to support SDG-aligned improvement.

**Core principle:** Build a dependable, deployed, end-to-end workflow before adding optional AI, maps, gamification or advanced integrations.
