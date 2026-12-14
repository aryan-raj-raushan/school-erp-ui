"use client";

import { useMemo } from "react";
import { useLeavePolicy } from "@/hooks/useLeave";
import { LEAVE_POLICY_PAGE } from "@/constants";
import { Div, H2, P, Button, Input, PageHeader, PageCol, Badge, Spinner, FormField, Icon, CheckboxLabel, ResponsiveModalContainer, ResponsiveSelect, DataTable, MobileListCard, type ColumnDef, Span } from "@/components/ui";
import { Plus, ChevronRight, Trash2, Settings, ShieldCheck } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  LeavePolicyCreateSheet,
  LeavePolicyDetailSheet,
  LeaveProvisionSheet,
} from "@/components/leave/LeavePolicyMobile";
import { PERMISSIONS } from "@/constants/permissions.registry";
import type { LeaveType } from "@/types";

export default function LeavePolicyPage() {
  const isMobile = useIsMobile();
  const {
    years,
    policies,
    selectedPolicy,
    isLoading,
    isSaving,
    showModal, setShowModal,
    showProvisionModal, setShowProvisionModal,
    provisionAcademicYearId, setProvisionAcademicYearId,
    form,
    fields,
    append,
    remove,
    handleSelectPolicy,
    clearSelectedPolicy,
    handleCreate,
    handleProvision,
  } = useLeavePolicy();

  const { register, handleSubmit, formState: { errors } } = form;

  const leaveTypeColumns = useMemo<ColumnDef<LeaveType>[]>(
    () => [
      {
        accessorKey: "name",
        header: LEAVE_POLICY_PAGE.table.leaveType,
        meta: { primary: true },
      },
      {
        accessorKey: "max_days",
        header: LEAVE_POLICY_PAGE.table.maxDays,
        cell: ({ row }) => `${row.original.max_days} days`,
      },
      {
        accessorKey: "is_paid",
        header: LEAVE_POLICY_PAGE.table.paid,
        cell: ({ row }) => (
          <Badge variant={row.original.is_paid ? "success" : "default"}>
            {row.original.is_paid ? "Paid" : "Unpaid"}
          </Badge>
        ),
      },
    ],
    [],
  );

  if (isMobile) {
    return (
      <PageCol>
        <PageHeader
          title={LEAVE_POLICY_PAGE.title}
          actions={
            <Button permission={PERMISSIONS.leave.approve} onClick={() => setShowModal(true)}>
              <Icon icon={Plus} type="btn-icon" />
              {LEAVE_POLICY_PAGE.addButton}
            </Button>
          }
        />

        {isLoading ? (
          <Div type="col" align="center" padding="py-8"><Spinner /></Div>
        ) : policies.length === 0 ? (
          <Div variant="card-dashed">
            <P>{LEAVE_POLICY_PAGE.empty}</P>
          </Div>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {policies.map((policy) => (
              <li key={policy.id}>
                <MobileListCard
                  leading={
                    <Span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary-text">
                      <ShieldCheck size={20} />
                    </Span>
                  }
                  title={policy.name}
                  subtitle={policy.description || `${policy.leave_types?.length ?? 0} leave type(s)`}
                  onClick={() => handleSelectPolicy(policy)}
                />
              </li>
            ))}
          </ul>
        )}

        <LeavePolicyDetailSheet
          isOpen={selectedPolicy !== null && !showProvisionModal}
          onClose={clearSelectedPolicy}
          name={selectedPolicy?.name}
          description={selectedPolicy?.description}
          leaveTypes={selectedPolicy?.leave_types ?? []}
          onProvision={() => setShowProvisionModal(true)}
        />
        <LeavePolicyCreateSheet
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          form={form}
          fields={fields}
          onAddType={() => append({ name: '', max_days: '1', is_paid: true, description: '' })}
          onRemoveType={remove}
          onSubmit={handleSubmit(handleCreate)}
          isSaving={isSaving}
        />
        <LeaveProvisionSheet
          isOpen={showProvisionModal}
          onClose={() => setShowProvisionModal(false)}
          years={years}
          academicYearId={provisionAcademicYearId}
          onAcademicYearChange={setProvisionAcademicYearId}
          onSubmit={() => handleProvision([])}
          isSaving={isSaving}
        />
      </PageCol>
    );
  }

  return (
    <PageCol>
      <PageHeader
        title={LEAVE_POLICY_PAGE.title}
        actions={
          <Button permission={PERMISSIONS.leave.approve} onClick={() => setShowModal(true)}>
            <Icon icon={Plus} type="btn-icon" />
            {LEAVE_POLICY_PAGE.addButton}
          </Button>
        }
      />

      <Div type="grid" cols={selectedPolicy ? 2 : 1} gap="lg">
        {/* Left: policy list */}
        <Div type="col" gap="sm">
          {isLoading ? (
            <Div type="col" align="center" padding="py-8"><Spinner /></Div>
          ) : policies.length === 0 ? (
            <Div variant="card-dashed">
              <P>{LEAVE_POLICY_PAGE.empty}</P>
            </Div>
          ) : (
            policies.map((policy) => (
              <Div
                key={policy.id}
                variant="card"
                padding="p-4"
                interactive
                selected={selectedPolicy?.id === policy.id}
                onClick={() => handleSelectPolicy(policy)}
              >
                <Div type="row" justify="between" align="center">
                  <Div type="col" gap="xs">
                    <P color="default" weight="medium">{policy.name}</P>
                    {policy.description && <P size="xs">{policy.description}</P>}
                    <P size="xs">
                      {policy.leave_types?.length ?? 0} leave type(s)
                    </P>
                  </Div>
                  <Icon icon={ChevronRight} type="muted" />
                </Div>
              </Div>
            ))
          )}
        </Div>

        {/* Right: policy detail */}
        {selectedPolicy && (
          <Div type="col" gap="md">
            {/* Header + actions */}
            <Div type="row" justify="between" align="center">
              <Div type="col" gap="xs">
                <H2>{selectedPolicy.name}</H2>
                {selectedPolicy.description && <P size="xs">{selectedPolicy.description}</P>}
              </Div>
              <Button
                size="sm"
                variant="outline"
                permission={PERMISSIONS.leave.approve}
                onClick={() => setShowProvisionModal(true)}
              >
                <Icon icon={Settings} type="sm-inline" />
                Provision Staff
              </Button>
            </Div>

            {/* Leave types table */}
            <DataTable
              columns={leaveTypeColumns}
              data={selectedPolicy.leave_types ?? []}
              emptyText="No leave types defined."
            />
          </Div>
        )}
      </Div>

      {/* Create Policy Modal */}
      <ResponsiveModalContainer isOpen={showModal} title={LEAVE_POLICY_PAGE.form.title} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit(handleCreate)}>
            <Div type="col" gap="md" className="px-4 py-4">
              <FormField label={LEAVE_POLICY_PAGE.form.policyName} error={errors.name?.message}>
                <Input {...register("name")} placeholder="Annual Leave Policy 2025-26" />
              </FormField>
              <FormField label={LEAVE_POLICY_PAGE.form.description}>
                <Input {...register("description")} placeholder="Optional description" />
              </FormField>

              {/* Leave types */}
              <Div type="col" gap="sm">
                <Div type="row" justify="between" align="center">
                  <P color="default" weight="medium">{LEAVE_POLICY_PAGE.form.leaveTypes}</P>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => append({ name: '', max_days: '1', is_paid: true, description: '' })}
                  >
                    <Icon icon={Plus} type="sm-inline" />
                    {LEAVE_POLICY_PAGE.form.addType}
                  </Button>
                </Div>

                {fields.map((field, index) => (
                  <Div key={field.id} variant="inset" type="col" gap="sm">
                    <Div type="grid" cols={2} gap="sm">
                      <FormField
                        label={LEAVE_POLICY_PAGE.form.typeName}
                        error={errors.leave_types?.[index]?.name?.message}
                      >
                        <Input
                          {...register(`leave_types.${index}.name`)}
                          placeholder="Casual Leave"
                        />
                      </FormField>
                      <FormField
                        label={LEAVE_POLICY_PAGE.form.maxDays}
                        error={errors.leave_types?.[index]?.max_days?.message}
                      >
                        <Input
                          type="number"
                          min={1}
                          {...register(`leave_types.${index}.max_days`)}
                          placeholder="12"
                        />
                      </FormField>
                    </Div>
                    <Div type="row" justify="between" align="center">
                      <Div type="row" align="center" gap="sm">
                        <input
                          type="checkbox"
                          id={`paid-${index}`}
                          {...register(`leave_types.${index}.is_paid`)}
                        />
                        <CheckboxLabel htmlFor={`paid-${index}`}>
                          {LEAVE_POLICY_PAGE.form.isPaid}
                        </CheckboxLabel>
                      </Div>
                      {fields.length > 1 && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => remove(index)}
                        >
                          <Icon icon={Trash2} type="sm-danger" />
                        </Button>
                      )}
                    </Div>
                  </Div>
                ))}
              </Div>

              <Div type="row" justify="end" gap="sm">
                <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
                  {LEAVE_POLICY_PAGE.form.cancel}
                </Button>
                <Button type="submit" loading={isSaving}>
                  {LEAVE_POLICY_PAGE.form.submit}
                </Button>
              </Div>
            </Div>
          </form>
      </ResponsiveModalContainer>

      {/* Provision Modal */}
      <ResponsiveModalContainer isOpen={showProvisionModal} title={LEAVE_POLICY_PAGE.provision.title} onClose={() => setShowProvisionModal(false)}>
          <Div type="col" gap="md" className="px-4 py-4">
            <P>{LEAVE_POLICY_PAGE.provision.desc}</P>
            <FormField label={LEAVE_POLICY_PAGE.provision.academicYear}>
              <ResponsiveSelect
                value={provisionAcademicYearId}
                onChange={(e) => setProvisionAcademicYearId(e.target.value)}
                customPlaceholder="Select academic year"
                options={years.map((y) => ({ value: y.id, label: `${y.name}${y.is_current ? " (Current)" : ""}` }))}
              />
            </FormField>
            <Div type="row" justify="end" gap="sm">
              <Button variant="outline" onClick={() => setShowProvisionModal(false)}>
                {LEAVE_POLICY_PAGE.provision.cancel}
              </Button>
              <Button
                loading={isSaving}
                disabled={!provisionAcademicYearId}
                onClick={() => handleProvision([])}
              >
                {LEAVE_POLICY_PAGE.provision.submit}
              </Button>
            </Div>
          </Div>
      </ResponsiveModalContainer>
    </PageCol>
  );
}
