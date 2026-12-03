# vg_care_task_fe

Frontend for the `vg_care_task` backend plug: follow-up tasks with a due date. A
[care_fe](https://github.com/ohcnetwork/care_fe) plugin loaded through Vite Module Federation; it never
imports from `care_fe` or another plugin.

## What it adds

| Where | What |
| --- | --- |
| route `/facility/:facilityId/follow-ups` + sidebar link "Follow-ups" | Worklist of open tasks. Tabs: My tasks / All open. Groups: Overdue (red), Today, Upcoming. Each row: patient (links to the chart), task, due date, source note. Mark done and Cancel take an optional note |
| `encounterTabs.vg_followups` | Tab "Follow-ups" on an encounter: the patient's tasks across encounters (open, then closed) and a task + due date form |

Tasks come from the "Follow-up tasks" block in clinical notes (`ohc_plans/scripts/questionnaires_followup.py`)
or from the form above. Access is enforced by the backend; an action the user may not do shows an error.

## Develop

```bash
npm install
npm run dev        # build, preview on :5277, rebuild on change
npm test           # node --test (grouping into overdue / today / upcoming)
npx tsc --noEmit
../../node_modules/.bin/eslint -c ../../eslint.config.mjs src   # care_fe's rules
```

Enable in the host: add `ohcnetwork/vg_care_task_fe@localhost:5277/assets/remoteEntry.js` to
`REACT_ENABLED_APPS`. Hard-reload care_fe after a rebuild.

Translations are `task__*` keys, plus `ENCOUNTER_TAB__vg_followups` for the tab label, in
`public/locale/en.json`. The sidebar link name is a literal string because the host does not translate
plugin nav names.

## Not done

Pagination: the worklist shows the first 100 tasks and says so when there are more. Reopening a closed task.
Assigning a task to someone else.
