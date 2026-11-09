# Components

Last updated: 09-11-2026

Functional inventory of the PWA components per view: name and responsibility
only. No visual design, layout, color or typography is specified here; those
come from a design source that does not exist yet. Names are proposals for
the build phase and follow the glossary of `kairo-docs/docs/product/glossary.md`.

## App shell (every signed-in view)

| Component | Responsibility |
|---|---|
| `AppShell` | Hosts navigation, the online indicator and the outlet for the current view |
| `MainNavigation` | Links to Today, Week, Calendar, Sessions, Dashboard, Archive, Settings |
| `OnlineStatus` | Shows offline state and the count of unsynced changes |
| `SyncReportLink` | Opens the sync report when there are rejections |
| `NoticeCenter` | Lists in-app notices (archive, milestone, report ready, orphaned block, reauthorization) |
| `MilestoneDialog` | Shows a new milestone message once and marks it seen |
| `UpdatePrompt` | Offers to apply a new service worker version |
| `InstallPrompt` | Explains how to install the PWA, including the iOS steps |
| `SessionGuard`, `PublicGuard` | Route guards based on the cached session state |
| `ErrorBoundary` | Catches render errors and offers a reload |

## Auth

| Component | Responsibility |
|---|---|
| `LoginForm` | Email and password login; shows the unverified-email path |
| `RegisterForm` | Registration with policy acceptance and the separate sensitive data consent |
| `GoogleSignInButton` | Starts Google sign-in through the server |
| `VerifyEmailScreen` | Confirms the emailed key; resend action |
| `ForgotPasswordForm`, `ResetPasswordForm` | Recovery flow |

## Today

| Component | Responsibility |
|---|---|
| `TodayView` | Habits due today in priority order: linked blocks in progress first, active before archived |
| `HabitTodayItem` | One habit: progress toward minimum and target, quick check-in, streak |
| `QuickCheckIn` | Adds a value in the habit unit (or a check) as a new log |
| `RelapseButton` | Logs a relapse on a negative habit after confirmation |
| `CleanDayMark` | Marks a negative habit clean for today |
| `AtRiskBadge` | Marks habits at risk (R10) with text, not only color |
| `OrphanedBlockNotice` | Offers relink, convert to free or archive (R14) |
| `WeekHeader` | "Week 46 · Nov 9 to 15" for the current week (R12) |

## Week

| Component | Responsibility |
|---|---|
| `WeekView` | The week by the user's week start day |
| `WeekNavigator` | Previous and next week |
| `WeekGrid` | Per habit and per day outcome |
| `WeeklyReportPanel` | The generated weekly report lines and totals (R11) |

## Monthly calendar

| Component | Responsibility |
|---|---|
| `MonthCalendarView` | The month with each day's compliance |
| `MonthDayCell` | One day's outcomes (met, partial, missed, clean, relapse, frozen) |
| `DayDetailSheet` | Logs and sessions of the selected day, editable |

## Sessions

| Component | Responsibility |
|---|---|
| `SessionsView` | Start a session and the day's session history |
| `SessionPreconditionNotice` | Explains why a session cannot start (no calendar, free habit, orphaned block) |
| `LinkedHabitPicker` | Chooses the linked habit (mandatory) |
| `PresetPicker` | 25/5, 50/10 and custom presets |
| `PresetEditor` | Work, break, cycles, optional long break |
| `SessionTimer` | Remaining time computed from timestamps (R16) |
| `SessionControls` | Start, pause, resume, skip break, finish |
| `CurrentBlockInfo` | The calendar block in progress the session attaches to |
| `SessionHistoryList` | Finished sessions of the day with focus minutes |

## Dashboard

| Component | Responsibility |
|---|---|
| `DashboardView` | Hosts the filter and the panels |
| `RangeFilter` | Week, month, quarter, with the anchor date |
| `IndicatorCards` | Global compliance, longest streak, habits at risk, coins |
| `ComplianceByHabitChart` | Bars per habit (Recharts) |
| `ComplianceByCategoryChart` | Donut per category (Recharts) |
| `WeeklyTrendChart` | Line of weekly compliance (Recharts) |
| `ComplianceHeatmap` | GitHub-style heatmap, own SVG component, one cell per local date |
| `PlannedVsLoggedChart` | Planned hours versus logged hours, session and manual separated |
| `FocusMinutesBreakdown` | Focus minutes per habit and per category |
| `LocalDataNotice` | Says when figures come from local data pending sync |

## Archive

| Component | Responsibility |
|---|---|
| `ArchiveView` | Archived habits with reason (auto or manual) |
| `ArchivedHabitItem` | History summary, still loggable, unarchive action |

## Habits and categories

| Component | Responsibility |
|---|---|
| `HabitForm` | Create and edit a habit with every field of the MVP; explains that definition changes apply from the current period (R6) |
| `HabitTypeField` | Positive or negative |
| `LinkModeField` | Calendar or free; calendar requires a connection |
| `CalendarBlockPicker` | Upcoming cached blocks grouped by series |
| `UnitTargetFields` | Unit, minimum and target with validation |
| `FrequencyField` | Daily, weekly, monthly; weekdays or times per period |
| `RemindersField` | One or several reminder times |
| `CategoriesView` | List, create, edit, delete with reassignment |
| `CategoryForm` | Name and color |

## Settings

| Component | Responsibility |
|---|---|
| `SettingsView` | Entry to every settings section |
| `ProfileSettings` | Display name, language |
| `TimeSettings` | Timezone (with the device mismatch notice) and week start day |
| `CalendarSettings` | Connect, select calendars, sync now, disconnect, reauthorize |
| `NotificationSettings` | Permission request and per-habit reminder toggles; iOS notes |
| `PresetSettings` | Manage focus presets |
| `ImportSettings` | Download the CSV template, upload, per-row error report |
| `GamificationSettings` | Coin balance, buy a streak freeze, auto-apply per habit |
| `PrivacySettings` | Export request and status, account deletion and cancel, policy links |
| `SessionsSettings` | Active sessions and sign out everywhere |
| `SyncReport` | Rejected changes with "keep mine" (docs/offline.md) |

## Shared

| Component | Responsibility |
|---|---|
| `EmptyState` | Explains the empty app and offers the first category, habit or CSV import |
| `ConfirmDialog` | Confirms destructive or irreversible actions |
| `ProblemMessage` | Renders a problem detail with field errors |
| `UnitValue` | Formats a value with its unit in the user's locale |
| `LocalDate` | Formats a local date in the user's locale and timezone |
