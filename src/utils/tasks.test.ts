import assert from "node:assert/strict";
import { test } from "node:test";

import { chartPath, dateKey, groupTasks, type Task } from "./tasks.ts";

function task(over: Partial<Task>): Task {
  return {
    id: "t",
    facility: "f1",
    patient: { id: "p1", name: "Synthetic Patient" },
    encounter: "e1",
    source: null,
    title: "Review labs",
    note: "",
    due_date: "2026-12-04",
    status: "open",
    assigned_to: null,
    completed_by: null,
    completed_at: null,
    completion_note: "",
    ...over,
  };
}

test("dateKey is the local calendar date, zero padded", () => {
  assert.equal(dateKey(new Date(2026, 0, 5, 23, 59)), "2026-01-05");
  assert.equal(dateKey(new Date(2026, 11, 4, 0, 0)), "2026-12-04");
});

test("groups open tasks into overdue, today and upcoming", () => {
  const groups = groupTasks(
    [
      task({ id: "a", due_date: "2026-12-03" }),
      task({ id: "b", due_date: "2026-12-04" }),
      task({ id: "c", due_date: "2026-12-05" }),
    ],
    "2026-12-04",
  );
  assert.deepEqual(
    [groups.overdue, groups.today, groups.upcoming].map((g) =>
      g.map((t) => t.id),
    ),
    [["a"], ["b"], ["c"]],
  );
});

test("drops done and cancelled tasks", () => {
  const groups = groupTasks(
    [
      task({ id: "a", status: "done", due_date: "2026-01-01" }),
      task({ id: "b", status: "cancelled" }),
    ],
    "2026-12-04",
  );
  assert.deepEqual(groups, { overdue: [], today: [], upcoming: [] });
});

test("orders each group by due date, then title", () => {
  const groups = groupTasks(
    [
      task({ id: "a", due_date: "2026-12-10", title: "B" }),
      task({ id: "b", due_date: "2026-12-09", title: "Z" }),
      task({ id: "c", due_date: "2026-12-10", title: "A" }),
    ],
    "2026-12-04",
  );
  assert.deepEqual(
    groups.upcoming.map((t) => t.id),
    ["b", "c", "a"],
  );
});

test("empty input gives empty groups", () => {
  assert.deepEqual(groupTasks([], "2026-12-04"), {
    overdue: [],
    today: [],
    upcoming: [],
  });
});

test("chart path points at the encounter, or the patient without one", () => {
  assert.equal(chartPath(task({})), "/facility/f1/patient/p1/encounter/e1");
  assert.equal(chartPath(task({ encounter: null })), "/facility/f1/patient/p1");
});
