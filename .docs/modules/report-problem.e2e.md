# Report a problem e2e scenarios

## Purpose and scope

Users can report problems in public spaces, consult existing reports, and reuse
or save contact details while reporting. These draft scenarios describe the
integration between the app and the reporting service.

This baseline was explicitly requested independently of branch changes. It is
based on committed app behavior at
`07397803d8744147cff4681231cb425ed1ec2169`. The comparison target and merge base
were locally available `origin/main` at
`4d3a84969a7b84932b2d2eb352ae7f9a831e83df`; no remote refresh was performed.
Uncommitted feature changes and the creator-confirmed temporary access-code
change are excluded.

## Business rules and test boundaries

- Reporting opens inside the app. The reports map and personal report tracking
  open in a browser.
- Back navigation through the form is distinct from leaving an unfinished
  report. Leaving an unfinished report requires confirmation.
- Stored contact details are only inserted after the user agrees. Saving or
  replacing stored contact details also requires an explicit choice.
- A feedback invitation depends on survey availability and eligibility; it must
  not replace a pending contact-details decision.
- All scenarios require human review. They describe intended coverage inferred
  from app behavior, not executed tests or approved product requirements.
- Use an approved non-production reporting service and synthetic contact data.
  Never submit test reports to the production service.
- The external form's validation, attachment handling, submission failures, and
  offline recovery are not defined by the app evidence inspected here. Agree
  those requirements with the reporting-service owner before adding assertions.
  Availability of controlled form responses and safe report cleanup is not yet
  verified.

## Scenarios

### report-problem-001 — Discover what can be reported

- Status: draft
- Purpose: Help users decide whether the reporting journey suits their problem.
- Priority: standard
- Platforms: iOS, Android

#### Preconditions

- The reporting module is available and its overview is open.

#### User actions

1. Open the information about what can be reported.
2. Read the available topics.
3. Dismiss the information.

#### Expected outcomes

- Reportable topics are shown, including waste, damaged public facilities,
  nuisance, and socially unsafe places.
- Dismissing the information returns to the overview, where starting a report
  remains available.
- Reading the information does not start or submit a report.

#### Test-data and dependency requirements

- An app configuration with the reporting module enabled.

#### Open questions

- None.

### report-problem-002 — Open existing reports outside the app

- Status: draft
- Purpose: Let users consult the reports map or track their own reports.
- Priority: standard
- Platforms: iOS, Android

#### Preconditions

- The reporting overview is open.
- Valid non-production destinations are configured for both external services.

#### User actions

Run each variation independently:

1. Choose the reports map, then return to the app.
2. Choose personal report tracking, then return to the app.

#### Expected outcomes

- Each choice opens its respective configured destination in the browser,
  rather than starting an in-app report.
- Returning to the app leaves the reporting overview available.

#### Test-data and dependency requirements

- Controlled destinations for the map and report-tracking links.
- A way to observe the opened browser destination and return to the app.
- Authentication within the external tracking service is outside this scenario.

#### Open questions

- None.

### report-problem-003 — Submit a report inside the app

- Status: draft
- Purpose: Complete the primary reporting journey through the embedded service.
- Priority: critical
- Platforms: iOS, Android

#### Preconditions

- The reporting overview is open.
- No contact details are stored on the device.
- Feedback invitations are disabled for this run.
- On Android, camera permission is already granted to isolate the reporting
  journey from the permission prompt.

#### User actions

1. Start a report.
2. Complete the reporting service's required steps with approved test data,
   including a synthetic email address.
3. Submit the report.
4. Decline the subsequent offer to save contact details.
5. Use the reporting service's close action.

#### Expected outcomes

- The form opens inside the app, with loading feedback while its initial page
  is loading.
- Successful submission reaches the service's acknowledgement.
- The app offers to save the newly supplied contact details.
- Declining storage leaves the submitted report acknowledged.
- Closing returns from the reporting form without an unfinished-report warning.

#### Test-data and dependency requirements

- A controlled, deliberately delayed initial form response.
- A non-production reporting journey with known required answers and successful
  submission, including the completion and close behavior expected by the app.
- A safe way to identify and clean up test reports.

#### Open questions

- None for the app-side journey; external-service fixture availability remains
  an implementation prerequisite.

### report-problem-004 — Go back within an unfinished form

- Status: draft
- Purpose: Keep users in their reporting journey when earlier form pages exist.
- Priority: critical
- Platforms: iOS, Android

#### Preconditions

- An unfinished report has advanced beyond its first page.
- The reporting service exposes an earlier page in its navigation history.

#### User actions

1. Trigger the app's back navigation; also exercise the device back action on
   Android.
2. Observe the resulting form page.

#### Expected outcomes

- Back navigation returns to the preceding form page rather than leaving the
  reporting journey.
- The unfinished-report exit warning is not shown while an earlier form page
  can be reached.
- The app remains usable for continuing the report.

#### Test-data and dependency requirements

- A controlled multi-page form with a known navigation history.
- Do not assume answers persist between form pages without a service contract.

#### Open questions

- None.

### report-problem-005 — Cancel or confirm leaving an unfinished report

- Status: draft
- Purpose: Prevent accidental abandonment without blocking an explicit exit.
- Priority: critical
- Platforms: iOS, Android

#### Preconditions

- An unfinished report is at a point with no earlier form page to return to.
- The reporting screen can be exited using the app's navigation.

#### User actions

1. Attempt to leave the reporting screen.
2. Cancel the exit.
3. Attempt to leave again.
4. Confirm leaving and discarding the answers.

#### Expected outcomes

- The first exit attempt shows a warning that leaving removes entered answers.
- Cancelling keeps the reporting screen open.
- Confirming the second attempt allows navigation away from the reporting
  screen.
- This exit does not count as a successful report submission.

#### Test-data and dependency requirements

- A controlled unfinished form without backward navigation history.
- A way to observe that no report was submitted.
- This scenario checks the app's warning and navigation decision, not an
  unverified guarantee about the external service's draft retention.

#### Open questions

- None.

### report-problem-006 — Choose whether to reuse stored contact details

- Status: draft
- Purpose: Reuse saved details only with the user's agreement.
- Priority: critical
- Platforms: iOS, Android

#### Preconditions

- A synthetic email address, phone number, or both are saved in the profile.
- A new reporting journey has reached its contact fields.

#### User actions

Run acceptance and refusal independently, covering email-only, phone-only, and
both stored:

1. Observe the offer to reuse stored contact details.
2. Accept or decline the offer.
3. Continue interacting with the contact fields.

#### Expected outcomes

- The offer displays only the available stored contact details.
- Accepting fills the corresponding contact fields.
- Declining closes the offer without inserting stored details.
- Further field interaction does not repeatedly show the offer within the same
  unfinished journey.
- Neither choice changes the saved profile details by itself.

#### Test-data and dependency requirements

- Known saved profile details and a form with initially empty contact fields.
- Control over when the external form exposes its contact fields.

#### Open questions

- None.

### report-problem-007 — Choose whether to save new contact details

- Status: draft
- Purpose: Remember newly used contact details only after explicit consent.
- Priority: critical
- Platforms: iOS, Android

#### Preconditions

- No contact details are stored on the device.
- A report can be submitted with synthetic contact details.
- Feedback invitations are disabled.

#### User actions

Run saving and declining independently with fresh profile state:

1. Submit a report using an email address, phone number, or both.
2. Accept or decline the offer to save those details.
3. Close the report and inspect personal details in the profile.
4. Restart the app and inspect the profile again.

#### Expected outcomes

- The storage offer displays the supplied non-empty contact details.
- Saving makes those details available in the profile after restarting the app.
- Declining leaves the previously empty profile details unchanged.
- Choosing not to save does not undo the submitted report.

#### Test-data and dependency requirements

- Fresh profile state for every variation.
- Approved synthetic contact details accepted by the external form.
- Successful device storage for the save variation.

#### Open questions

- None.

### report-problem-008 — Choose whether to replace saved contact details

- Status: draft
- Purpose: Protect existing profile details while allowing explicit updates.
- Priority: critical
- Platforms: iOS, Android

#### Preconditions

- The profile contains a known synthetic email address and phone number.
- Feedback invitations are disabled.

#### User actions

Run each variation independently:

1. Submit a report with a changed email address and unchanged phone number,
   then accept replacement.
2. Submit a report with a changed phone number and unchanged email address,
   then decline replacement.
3. Submit a report using both stored values unchanged.

For the first two variations, close the report and inspect profile details
after restarting the app.

#### Expected outcomes

- Changed non-empty details result in an offer to replace saved details.
- The offer distinguishes current and newly used values for the changed fields.
- Accepting replacement updates the changed email address while retaining the
  unchanged phone number.
- Declining replacement retains both original profile values.
- Using unchanged details does not show a save-or-replace offer.

#### Test-data and dependency requirements

- Controlled initial profile values and distinct valid replacement values.
- A reporting service that reports contact-field edits to the app.
- Successful device storage for the accepted replacement.

#### Open questions

- None.

### report-problem-009 — Offer eligible feedback after contact decisions

- Status: draft
- Purpose: Keep optional feedback separate from report completion and storage.
- Priority: standard
- Platforms: iOS, Android

#### Preconditions

- The reporting journey can complete successfully.
- Survey availability and eligibility can be controlled.

#### User actions

Run these variations independently:

1. Complete a report while eligible for feedback and with new contact details;
   leave the save-details offer open, then accept or decline it.
2. Complete a report while eligible for feedback with no contact-storage
   decision required.
3. Complete a report while feedback is unavailable or the user is ineligible.

#### Expected outcomes

- In the first variation, the contact-details offer remains available until
  resolved; feedback does not replace it.
- Eligible feedback is offered after the contact decision, or after completion
  when no contact decision is needed.
- No feedback invitation appears when unavailable or ineligible.
- The reporting service's acknowledgement is reached independently of feedback
  eligibility.

#### Test-data and dependency requirements

- A valid feedback configuration for the reporting journey.
- Deterministic eligible, ineligible, and survey-disabled conditions, without
  reliance on random selection or elapsed cooldowns.
- Known completed form responses with and without contact-storage decisions.

#### Open questions

- None.
