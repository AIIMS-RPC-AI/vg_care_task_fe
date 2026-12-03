/** Pure helpers for the follow-up worklist. No React, no DOM: tested with `node --test`. */

export type TaskStatus = "open" | "done" | "cancelled";

export interface Task {
  id: string;
  facility: string;
  patient: { id: string; name: string };
  encounter: string | null;
  source: { id: string; title: string; created_date: string } | null;
  title: string;
  note: string;
  /** Calendar date, "YYYY-MM-DD". */
  due_date: string;
  status: TaskStatus;
  assigned_to: { id: string; name: string } | null;
  completed_by: { id: string; name: string } | null;
  completed_at: string | null;
  completion_note: string;
}

export interface TaskGroups {
  overdue: Task[];
  today: Task[];
  upcoming: Task[];
}

/** The local calendar date as "YYYY-MM-DD" (what a due date is compared against). */
export function dateKey(now: Date): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/**
 * Splits open tasks into overdue (before `today`), due today and upcoming, each ordered by due
 * date then title. Done and cancelled tasks are dropped. ISO dates compare correctly as strings.
 */
export function groupTasks(tasks: Task[], today: string): TaskGroups {
  const groups: TaskGroups = { overdue: [], today: [], upcoming: [] };
  for (const task of tasks) {
    if (task.status !== "open") continue;
    if (task.due_date < today) groups.overdue.push(task);
    else if (task.due_date === today) groups.today.push(task);
    else groups.upcoming.push(task);
  }
  const byDue = (a: Task, b: Task) =>
    a.due_date.localeCompare(b.due_date) || a.title.localeCompare(b.title);
  for (const list of Object.values(groups)) list.sort(byDue);
  return groups;
}

/** Where the patient's chart opens in CARE: the task's encounter, else the patient. */
export function chartPath(task: Task): string {
  const patient = `/facility/${task.facility}/patient/${task.patient.id}`;
  return task.encounter ? `${patient}/encounter/${task.encounter}` : patient;
}
