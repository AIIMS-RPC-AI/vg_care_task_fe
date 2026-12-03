import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { API } from "@/utils/api";
import { formatDate } from "@/utils/format";
import { chartPath, type Task } from "@/utils/tasks";

export type Tone = "overdue" | "today" | "upcoming";

const TONE_CLASS: Record<Tone, string> = {
  overdue: "border-red-300 bg-red-50",
  today: "border-amber-300 bg-amber-50",
  upcoming: "border-gray-200 bg-white",
};

const noteSchema = z.object({ note: z.string().max(2000) });
type NoteValues = z.infer<typeof noteSchema>;

/** Optional note, then done or cancelled. */
function CloseForm({
  task,
  status,
  onClose,
}: {
  task: Task;
  status: "done" | "cancelled";
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const form = useForm<NoteValues>({
    resolver: zodResolver(noteSchema),
    defaultValues: { note: "" },
  });
  const mutation = useMutation({
    mutationFn: (values: NoteValues) =>
      API.close(task.id, status, values.note.trim()),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["vg_care_task"] }),
  });

  return (
    <form
      onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      className="grid gap-2"
      aria-label={t(status === "done" ? "task__mark_done" : "task__cancel")}
    >
      <label className="grid gap-1 text-sm">
        {t("task__note_optional")}
        <textarea
          {...form.register("note")}
          rows={2}
          maxLength={2000}
          className="rounded-md border bg-white p-2 text-sm"
        />
      </label>
      {mutation.isError && (
        <p role="alert" className="text-sm text-red-600">
          {t("task__error_update")}
        </p>
      )}
      <div className="flex gap-2">
        <Button
          type="submit"
          size="sm"
          variant={status === "done" ? "primary" : "destructive"}
          disabled={mutation.isPending}
        >
          {t(status === "done" ? "task__mark_done" : "task__cancel")}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={onClose}>
          {t("task__back")}
        </Button>
      </div>
    </form>
  );
}

interface Props {
  task: Task;
  tone: Tone;
  /** Show the patient's name (the worklist does; a patient's own list does not need it). */
  showPatient?: boolean;
}

/** One follow-up: what, for whom, due when, from which note; Mark done / Cancel when open. */
export default function TaskRow({ task, tone, showPatient = true }: Props) {
  const { t, i18n } = useTranslation();
  const [closing, setClosing] = useState<"done" | "cancelled" | null>(null);
  const closed = task.status !== "open";

  return (
    <li
      className={cn(
        "grid gap-2 rounded-md border p-3",
        closed ? "border-gray-200 bg-gray-50" : TONE_CLASS[tone],
      )}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className={cn("font-medium", closed && "text-gray-600")}>
          {task.title}
        </p>
        <span className="text-sm">
          {t("task__due", { date: formatDate(task.due_date, i18n.language) })}
        </span>
      </div>
      {task.note && <p className="text-sm text-gray-700">{task.note}</p>}
      <p className="flex flex-wrap gap-x-3 text-xs text-gray-600">
        {showPatient && (
          <a className="underline" href={chartPath(task)}>
            {task.patient.name}
          </a>
        )}
        {task.source && (
          <span>
            {t("task__from_note", {
              title: task.source.title,
              date: formatDate(task.source.created_date, i18n.language),
            })}
          </span>
        )}
        {task.assigned_to && <span>{task.assigned_to.name}</span>}
        {closed && (
          <span>
            {t(`task__status_${task.status}`)}
            {task.completed_by ? `: ${task.completed_by.name}` : ""}
            {task.completion_note ? ` - ${task.completion_note}` : ""}
          </span>
        )}
      </p>
      {!closed &&
        (closing ? (
          <CloseForm
            task={task}
            status={closing}
            onClose={() => setClosing(null)}
          />
        ) : (
          <div className="flex gap-2">
            <Button size="sm" onClick={() => setClosing("done")}>
              {t("task__mark_done")}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setClosing("cancelled")}
            >
              {t("task__cancel")}
            </Button>
          </div>
        ))}
    </li>
  );
}
