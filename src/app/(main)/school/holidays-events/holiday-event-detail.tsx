"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Pencil,
  X,
  Calendar,
  PartyPopper,
  Clock,
} from "lucide-react";
import { useSchoolEventDetail, useStaffRoles } from "@/hooks/useSchoolEvents";
import { useAcademicYears } from "@/hooks/useAcademicYears";
import { useIsMobile } from "@/hooks/use-mobile";
import { HolidayEventMobileForm } from "@/components/settings/HolidayEventMobileForm";
import { HolidayEventMobileView } from "@/components/holiday-events/HolidayEventsMobile";
import { Div, H1, H2, H3, P, Button, Input, FormField, Badge, Spinner, InfoRow, ResponsiveSelect, Span } from "@/components/ui";
import { PERMISSIONS } from "@/constants/permissions.registry";
import { useStartInEdit } from "@/hooks/useStartInEdit";

const TYPE_OPTIONS = [
  { value: "EVENT", label: "Event" },
  { value: "HOLIDAY", label: "Holiday" },
];

const APPLIES_TO_OPTIONS = [
  { value: "STUDENTS", label: "Students Only" },
  { value: "STAFF", label: "Staff Only" },
  { value: "BOTH", label: "Students & Staff" },
];

export function HolidayEventDetail({ id }: { id: string }) {
  const router = useRouter();
  const startEditing = useStartInEdit(PERMISSIONS.events.update);
  const isNew = id === "create-new";

  const { years } = useAcademicYears();
  const isMobile = useIsMobile();
  const {
    event,
    isLoading,
    isEditing,
    setIsEditing,
    form,
    isSubmitting,
    refetch,
    saveValues,
  } = useSchoolEventDetail(id);
  const { roles, rolesLoading } = useStaffRoles();

  useEffect(() => {
    if (startEditing && !isNew) setIsEditing(true);
  }, [startEditing, isNew, setIsEditing]);

  const {
    register,
    formState: { errors },
    watch,
    reset,
  } = form;
  const watchedType = watch("type");

  function handleBack() {
    router.back();
  }

  async function onSubmit() {
    await form.handleSubmit(async (values) => {
      const saved = await saveValues(values);
      if (saved && isNew) router.push("/school/holidays-events");
    })();
  }

  if (isLoading) {
    return (
      <Div type="row" justify="center" align="center" className="py-32">
        <Spinner size="lg" />
      </Div>
    );
  }

  if (isMobile && !isEditing && !isNew && event) {
    return (
      <HolidayEventMobileView
        event={event}
        yearName={years.find((y) => y.id === event.academic_year_id)?.name}
        workingRoleNames={roles
          .filter((r) => event.exempt_role_ids?.includes(r.id))
          .map((r) => r.name)}
        onEdit={() => setIsEditing(true)}
        onRefresh={refetch}
      />
    );
  }

  if (isMobile && (isEditing || isNew)) {
    return (
      <HolidayEventMobileForm
        form={form}
        isNew={isNew}
        isSubmitting={isSubmitting}
        onSubmit={onSubmit}
        onCancel={() => {
          if (isNew) {
            handleBack();
            return;
          }
          setIsEditing(false);
          reset();
        }}
        years={years}
        roles={roles}
        rolesLoading={rolesLoading}
      />
    );
  }

  const typeColor = watchedType === "HOLIDAY" ? "warning" : "info";
  const TypeIcon = watchedType === "HOLIDAY" ? Calendar : PartyPopper;

  return (
    <Div type="col" gap="lg" className="max-w-3xl">
      {/* Header */}
      <Div type="row" align="center" gap="md">
        <Button variant="outline" size="sm" onClick={handleBack}>
          <ArrowLeft size={16} />
          Back
        </Button>
        <Div type="col" gap="xs" className="flex-1">
          <Div type="row" align="center" gap="sm">
            <TypeIcon
              size={20}
              className={
                watchedType === "HOLIDAY" ? "text-amber-500" : "text-blue-500"
              }
            />
            <H1>{isNew ? "Add New" : (event?.name ?? "Details")}</H1>
            {!isNew && event && <Badge variant={typeColor}>{event.type}</Badge>}
          </Div>
          {!isNew && event && (
            <P color="muted">
              {new Date(event.from_date).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "long",
                year: "numeric",
              })}
              {event.from_date !== event.to_date && (
                <>
                  {" "}
                  —{" "}
                  {new Date(event.to_date).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </>
              )}
            </P>
          )}
        </Div>

        {!isNew && (
          <Div type="row" gap="sm">
            {isEditing ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsEditing(false);
                  reset();
                }}
              >
                <X size={14} /> Cancel
              </Button>
            ) : (
              <Button permission={PERMISSIONS.events.update} size="sm" onClick={() => setIsEditing(true)}>
                <Pencil size={14} /> Edit
              </Button>
            )}
          </Div>
        )}
      </Div>

      {/* View Mode */}
      {!isEditing && !isNew && event && (
        <Div type="col" gap="lg">
          <Div
            type="col"
            gap="sm"
            className="rounded-xl border border-border bg-card p-5"
          >
            <H3
              color="muted"
              className="mb-2 uppercase tracking-wider text-xs font-semibold"
            >
              General
            </H3>
            <InfoRow label="Name" value={event.name} />
            <InfoRow label="Type" value={event.type} />
            <InfoRow
              label="Academic Year"
              value={
                years.find((y) => y.id === event.academic_year_id)?.name ?? "—"
              }
            />
            {event.description && (
              <InfoRow label="Description" value={event.description} />
            )}
          </Div>

          <Div
            type="col"
            gap="sm"
            className="rounded-xl border border-border bg-card p-5"
          >
            <H3
              color="muted"
              className="mb-2 uppercase tracking-wider text-xs font-semibold"
            >
              Schedule
            </H3>
            <Div type="grid" cols={2} gap="md">
              <Div type="col" gap="xs">
                <P color="muted">From Date</P>
                <P color="default">
                  {new Date(event.from_date).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </P>
                {event.from_time && (
                  <Div type="row" align="center" gap="xs">
                    <Clock size={12} className="text-muted-foreground" />
                    <P color="muted" className="text-xs">
                      {event.from_time.slice(0, 5)}
                    </P>
                  </Div>
                )}
              </Div>
              <Div type="col" gap="xs">
                <P color="muted">To Date</P>
                <P color="default">
                  {new Date(event.to_date).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </P>
                {event.to_time && (
                  <Div type="row" align="center" gap="xs">
                    <Clock size={12} className="text-muted-foreground" />
                    <P color="muted" className="text-xs">
                      {event.to_time.slice(0, 5)}
                    </P>
                  </Div>
                )}
              </Div>
            </Div>
          </Div>

          <Div
            type="col"
            gap="sm"
            className="rounded-xl border border-border bg-card p-5"
          >
            <H3
              color="muted"
              className="mb-2 uppercase tracking-wider text-xs font-semibold"
            >
              Applicability
            </H3>
            <InfoRow
              label="Applies To"
              value={
                event.applies_to === "BOTH"
                  ? "Students & Staff"
                  : event.applies_to === "STUDENTS"
                    ? "Students Only"
                    : "Staff Only"
              }
            />
            {(event.applies_to === "STAFF" || event.applies_to === "BOTH") && event.exempt_role_ids?.length > 0 && (
              <InfoRow
                label="Staff Working"
                value={
                  roles
                    .filter((r) => event.exempt_role_ids.includes(r.id))
                    .map((r) => r.name)
                    .join(", ") || "—"
                }
              />
            )}
          </Div>
        </Div>
      )}

      {/* Create / Edit Form */}
      {(isEditing || isNew) && (
        <form onSubmit={form.handleSubmit(onSubmit as any)}>
          <Div type="col" gap="lg">
            <Div
              type="col"
              gap="md"
              className="rounded-xl border border-border bg-card p-5"
            >
              <H2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                General Information
              </H2>

              <FormField
                label="Name *"
                error={errors.name?.message}
                htmlFor="name"
              >
                <Input
                  id="name"
                  placeholder="e.g. Diwali Holiday, Annual Sports Day"
                  {...register("name")}
                />
              </FormField>

              <Div type="grid" cols={2} gap="md">
                <FormField
                  label="Type *"
                  error={errors.type?.message}
                  htmlFor="type"
                >
                  <ResponsiveSelect
                    id="type"
                    {...register("type")}
                    options={TYPE_OPTIONS.map((opt) => ({ value: opt.value, label: opt.label }))}
                  />
                </FormField>

                <FormField
                  label="Academic Year *"
                  error={errors.academic_year_id?.message}
                  htmlFor="academic_year_id"
                >
                  <ResponsiveSelect
                    id="academic_year_id"
                    {...register("academic_year_id")}
                    customPlaceholder="Select year"
                    options={years.map((y) => ({ value: y.id, label: y.name }))}
                  />
                </FormField>
              </Div>

              <FormField
                label="Description"
                error={errors.description?.message}
                htmlFor="description"
              >
                <textarea
                  id="description"
                  rows={3}
                  placeholder="Optional details about this event or holiday…"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                  {...register("description")}
                />
              </FormField>
            </Div>

            <Div
              type="col"
              gap="md"
              className="rounded-xl border border-border bg-card p-5"
            >
              <H2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Schedule
              </H2>

              <Div type="grid" cols={2} gap="md">
                <FormField
                  label="From Date *"
                  error={errors.from_date?.message}
                  htmlFor="from_date"
                >
                  <Input
                    id="from_date"
                    type="date"
                    {...register("from_date")}
                  />
                </FormField>
                <FormField
                  label="From Time"
                  error={errors.from_time?.message}
                  htmlFor="from_time"
                >
                  <Input
                    id="from_time"
                    type="time"
                    {...register("from_time")}
                  />
                </FormField>
              </Div>

              <Div type="grid" cols={2} gap="md">
                <FormField
                  label="To Date *"
                  error={errors.to_date?.message}
                  htmlFor="to_date"
                >
                  <Input id="to_date" type="date" {...register("to_date")} />
                </FormField>
                <FormField
                  label="To Time"
                  error={errors.to_time?.message}
                  htmlFor="to_time"
                >
                  <Input id="to_time" type="time" {...register("to_time")} />
                </FormField>
              </Div>
            </Div>

            <Div
              type="col"
              gap="md"
              className="rounded-xl border border-border bg-card p-5"
            >
              <H2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Applicability (Staff & Students)
              </H2>

              <FormField
                label="Applies To *"
                error={errors.applies_to?.message}
                htmlFor="applies_to"
              >
                <ResponsiveSelect
                  id="applies_to"
                  {...register("applies_to")}
                  options={APPLIES_TO_OPTIONS.map((opt) => ({ value: opt.value, label: opt.label }))}
                />
              </FormField>

              {(form.watch("applies_to") === "STAFF" || form.watch("applies_to") === "BOTH") && (
                <FormField
                  label="Staff Who Work During This Holiday"
                  hint="Select staff roles that are required to work on this holiday (e.g., Peon, Gate Guard). Selected staff will receive salary during this holiday."
                  htmlFor="exempt_role_ids"
                >
                  <Div className="space-y-2 border border-border rounded-lg p-3 bg-muted/20">
                    {rolesLoading ? (
                      <P color="muted" className="text-sm">Loading roles...</P>
                    ) : roles.length === 0 ? (
                      <P color="muted" className="text-sm">No roles available</P>
                    ) : (
                      roles.map((role) => (
                        <label key={role.id} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            value={role.id}
                            checked={form.watch("exempt_role_ids")?.includes(role.id) ?? false}
                            onChange={(e) => {
                              const current = form.watch("exempt_role_ids") ?? [];
                              if (e.target.checked) {
                                form.setValue("exempt_role_ids", [...current, role.id]);
                              } else {
                                form.setValue("exempt_role_ids", current.filter(id => id !== role.id));
                              }
                            }}
                            className="w-4 h-4 rounded cursor-pointer accent-primary"
                          />
                          <Span className="text-sm text-foreground">{role.name}</Span>
                        </label>
                      ))
                    )}
                  </Div>
                </FormField>
              )}
            </Div>

            <Div type="row" justify="end" gap="sm">
              {isNew ? (
                <Button variant="outline" type="button" onClick={handleBack}>
                  Cancel
                </Button>
              ) : (
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    reset();
                  }}
                >
                  Cancel
                </Button>
              )}
              <Button type="submit" loading={isSubmitting}>
                {isNew ? "Create" : "Save Changes"}
              </Button>
            </Div>
          </Div>
        </form>
      )}
    </Div>
  );
}
