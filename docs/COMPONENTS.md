# Components

Last updated: 09-11-2026

The UI kit follows atomic design in `src/shared/ui/`. Visual values come from
the design handoff (`kairo-docs/docs/design/docs/components.md` and the
tokens); every component has stories in Storybook (`pnpm storybook`), grouped
by level. A level only imports from the levels below it. Pages are the
`src/features/<module>/` screens, which compose organisms and templates and
own the data access.

## Atoms (`atoms/`)

| Component | Variants and states |
|---|---|
| `Button`, `IconButton` | primary, secondary, outline, ghost, danger, dangerGhost, ember; 40, 44, 48, 52 px; disabled with `aria-disabled`, loading |
| `Input`, `Textarea` | default, dense (44 px), invalid, disabled |
| `Label`, `FieldMessage` | helper, error (icon plus text) |
| `Checkbox`, `Radio`, `Switch` | checked, unchecked, disabled; switch with `role="switch"` |
| `StatusPill` | pending, in-progress, min-met, goal-met, missed, protected, pending-sync, at-risk |
| `ProgressBar` | primary, success, achieve, muted, gold; minimum and goal markers |
| `StreakFlame` | 0, 1 to 6, 7 to 29, 30 to 89, 90 and more days |
| `Chip` | 36 or 44 px, selected, outlined with check |
| `CategoryDot` | 12 palette colors (contract codes mapped to design tokens) |
| `Card`, `Skeleton`, `SkipLink`, `Isotype`, `Logo` | isotype default, mono, on-primary |
| `svg.gen` | custom icons and illustrations generated from the handoff SVGs (`pnpm svg:components`) |

## Molecules (`molecules/`)

`TextField`, `PasswordField`, `TextAreaField`, `SelectField`,
`NumberWithUnit`, `Stepper`, `SegmentedControl`, `DayPicker`, `ColorPicker`,
`RadioCard`, `TimeChip`, `AddTimeChip`, `CategoryTag`, `PeriodCounter`,
`KpiCard`, `Banner`, `ActionBanner`, `EmptyState`, `ListRow`, `ListSection`,
`CoinCounter`, `SyncIndicator`, `StreakShieldSlots`, `HabitCardSkeleton`.

`ListRow` takes an `iconTone` (`neutral`, `primary`, `success`, `gold`,
`info`, `ember`, `danger`) for the tinted icon tiles of the shop activity and
the notices, and an `onNavigate` callback for rows that are links.

## Organisms (`organisms/`)

`HabitCard` (check, quantity, multi, negative, calendar, plus the period
row), `HeaderBar`, `BottomNav` (with the More sheet), `SideNav` (rail and
sidebar), `Dialog` (sheet, alert, dialog on the native `<dialog>`),
`ConfirmDialog`, `ToastRegion`, `UpdateBanner`, `FocusTimer`, `MiniTimer`
(floating and header), `Heatmap`, `BarList`, `PlannedVsLogged`, `ChartCard`
(table alternative), `DonutChart` and `TrendLine` (Recharts, loaded only by
the dashboard and the habit detail), `StreakShieldCard`, `MilestoneDialog`.

## Templates (`templates/`)

`AppShellTemplate`, `Page` (document title, h1, focus after navigation),
`PageSkeleton`, `AuthTemplate`, `OnboardingTemplate`, `SettingsTemplate`,
`ErrorPage`.

## Design gaps covered with existing components

States the handoff does not draw are composed from the kit, without new
visual values: new version notice (`UpdateBanner`), sync report, active
sessions, broken calendar link, manual streak freeze and the separate
sensitive data consent.

## Recent additions

- `ChartCard` takes `interactive` for charts that are accessible on their
  own (the keyboard heatmap): the chart is not hidden and its table renders
  only on demand.
- `Page` takes `wrapActions` so the actions wrap under the title instead of
  narrowing it (dashboard period tabs at 360 and 390 px).
- `useMediaQuery` (`src/shared/hooks`) with `DESKTOP_QUERY` for layout
  choices CSS cannot make, such as the heatmap cell size.
