import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { API } from "@/utils/api";

const schema = z.object({
  title: z.string().trim().min(1, "task__title_required").max(1000),
  due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "task__due_required"),
});
type Values = z.infer<typeof schema>;

/** Task plus due date: the only two things a doctor has to enter. */
export default function AddFollowUpForm({
  encounterId,
}: {
  encounterId: string;
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", due_date: "" },
  });
  const mutation = useMutation({
    mutationFn: (values: Values) =>
      API.create({ ...values, encounter: encounterId }),
    onSuccess: () => {
      form.reset();
      return queryClient.invalidateQueries({ queryKey: ["vg_care_task"] });
    },
  });
  const { errors } = form.formState;

  return (
    <form
      onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      className="grid gap-2 rounded-md border p-3"
      aria-label={t("task__add")}
    >
      <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
        <label className="grid gap-1 text-sm">
          {t("task__task")}
          <input
            {...form.register("title")}
            maxLength={1000}
            className="h-9 rounded-md border px-2 text-sm"
            aria-invalid={!!errors.title}
          />
          {errors.title?.message && (
            <span role="alert" className="text-xs text-red-600">
              {t(errors.title.message)}
            </span>
          )}
        </label>
        <label className="grid gap-1 text-sm">
          {t("task__due_label")}
          <input
            type="date"
            {...form.register("due_date")}
            className="h-9 rounded-md border px-2 text-sm"
            aria-invalid={!!errors.due_date}
          />
          {errors.due_date?.message && (
            <span role="alert" className="text-xs text-red-600">
              {t(errors.due_date.message)}
            </span>
          )}
        </label>
      </div>
      {mutation.isError && (
        <p role="alert" className="text-sm text-red-600">
          {t("task__error_add")}
        </p>
      )}
      <div>
        <Button type="submit" size="sm" disabled={mutation.isPending}>
          {t("task__add")}
        </Button>
      </div>
    </form>
  );
}
