import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import AddFollowUpForm from "@/components/AddFollowUpForm";
import TaskRow from "@/components/TaskRow";
import { API } from "@/utils/api";
import { dateKey, groupTasks } from "@/utils/tasks";

/**
 * The host's `PluginEncounterTabProps`, reduced to what this tab reads. Verify against
 * care_fe/src/pages/Encounters/EncounterShow.tsx.
 */
interface Props {
  encounter: { id: string };
  patient: { id: string };
}

/** Encounter tab: this patient's follow-ups across encounters, plus a quick add. */
export default function PatientFollowUps({ encounter, patient }: Props) {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["vg_care_task", "patient", patient.id],
    queryFn: () => API.list({ patient: patient.id }),
  });
  const tasks = data?.results ?? [];
  const groups = groupTasks(tasks, dateKey(new Date()));
  const closed = tasks.filter((task) => task.status !== "open");

  return (
    <div className="grid gap-4">
      <AddFollowUpForm encounterId={encounter.id} />
      {isLoading && <p role="status">{t("task__loading")}</p>}
      {isError && (
        <p role="alert" className="text-sm text-red-600">
          {t("task__error_load")}
        </p>
      )}
      {data && tasks.length === 0 && (
        <p className="text-sm text-gray-600">{t("task__empty_patient")}</p>
      )}
      <ul className="grid gap-2">
        {(["overdue", "today", "upcoming"] as const).flatMap((tone) =>
          groups[tone].map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              tone={tone}
              showPatient={false}
            />
          )),
        )}
        {closed.map((task) => (
          <TaskRow
            key={task.id}
            task={task}
            tone="upcoming"
            showPatient={false}
          />
        ))}
      </ul>
    </div>
  );
}
