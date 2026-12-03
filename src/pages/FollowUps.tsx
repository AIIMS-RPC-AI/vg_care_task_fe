import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import TaskRow, { type Tone } from "@/components/TaskRow";
import { Button } from "@/components/ui/button";
import { API, LIST_LIMIT } from "@/utils/api";
import { dateKey, groupTasks } from "@/utils/tasks";

type Tab = "mine" | "all";
const TONES: Tone[] = ["overdue", "today", "upcoming"];
const HEADING_CLASS: Record<Tone, string> = {
  overdue: "text-red-700",
  today: "text-amber-700",
  upcoming: "text-gray-700",
};

/** The facility worklist: open follow-ups, mine or everyone's, grouped by urgency. */
export default function FollowUps({ facilityId }: { facilityId: string }) {
  const { t } = useTranslation();
  const [tab, setTab] = useState<Tab>("mine");
  const { data, isLoading, isError } = useQuery({
    queryKey: ["vg_care_task", "worklist", facilityId, tab],
    queryFn: () =>
      API.list({ facility: facilityId, status: "open", mine: tab === "mine" }),
  });
  const groups = groupTasks(data?.results ?? [], dateKey(new Date()));

  return (
    <div className="mx-auto grid max-w-4xl gap-4 p-4">
      <h1 className="text-xl font-semibold">{t("task__title")}</h1>
      <div role="tablist" className="flex gap-2">
        {(["mine", "all"] as const).map((key) => (
          <Button
            key={key}
            role="tab"
            aria-selected={tab === key}
            size="sm"
            variant={tab === key ? "primary" : "outline"}
            onClick={() => setTab(key)}
          >
            {t(`task__tab_${key}`)}
          </Button>
        ))}
      </div>
      {isLoading && <p role="status">{t("task__loading")}</p>}
      {isError && (
        <p role="alert" className="text-sm text-red-600">
          {t("task__error_load")}
        </p>
      )}
      {data && data.count === 0 && (
        <p className="text-sm text-gray-600">{t("task__empty")}</p>
      )}
      {data && data.count > LIST_LIMIT && (
        <p className="text-sm text-gray-600">
          {t("task__truncated", { shown: LIST_LIMIT, count: data.count })}
        </p>
      )}
      {TONES.map(
        (tone) =>
          groups[tone].length > 0 && (
            <section key={tone} className="grid gap-2">
              <h2 className={`text-sm font-semibold ${HEADING_CLASS[tone]}`}>
                {t(`task__group_${tone}`, { count: groups[tone].length })}
              </h2>
              <ul className="grid gap-2">
                {groups[tone].map((task) => (
                  <TaskRow key={task.id} task={task} tone={tone} />
                ))}
              </ul>
            </section>
          ),
      )}
    </div>
  );
}
