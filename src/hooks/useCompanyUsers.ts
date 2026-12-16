'use client';

import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  CompanyUsersService,
  type CompanyUserFilters,
  type CreateCompanyUserPayload,
  type CompanyUser,
  type AssignedSchool,
  type CompanyInviteDelivery,
} from '@/services/company-users.service';
import { SchoolsService, type SchoolOption } from '@/services/schools.service';
import {
  createCompanyUserSchema,
  updateCompanyUserSchema,
  roleFromChoice,
  choiceFromUser,
  type CreateCompanyUserFormValues,
  type UpdateCompanyUserFormValues,
} from '@/lib/validations/company-users.validation';
import { CompanyRolesService, type CompanyRole } from '@/services/company-roles.service';
import type { PaginationMeta } from '@/types';
import { confirmCreate } from '@/components/ui/confirm-dialog';
import { errorMessage } from '@/lib/api-error';
import { emailToast } from '@/lib/email-toast';
import { TEAM_INVITE } from '@/constants';

export function useCompanyUsers(initialFilters: CompanyUserFilters = {}) {
  const [users, setUsers] = useState<CompanyUser[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [filters, setFilters] = useState<CompanyUserFilters>(initialFilters);
  const [isLoading, setIsLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [managingSchoolsFor, setManagingSchoolsFor] = useState<CompanyUser | null>(null);
  const [assignedSchools, setAssignedSchools] = useState<AssignedSchool[]>([]);
  const [allSchools, setAllSchools] = useState<SchoolOption[]>([]);
  const [isSchoolsLoading, setIsSchoolsLoading] = useState(false);

  const [customRoles, setCustomRoles] = useState<CompanyRole[]>([]);
  const [editingUser, setEditingUser] = useState<CompanyUser | null>(null);
  const [inviteLink, setInviteLink] = useState<{ name: string; url: string; reason?: string } | null>(null);

  const createForm = useForm<CreateCompanyUserFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(createCompanyUserSchema),
  });

  const editForm = useForm<UpdateCompanyUserFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(updateCompanyUserSchema),
  });

  const loadCustomRoles = useCallback(async () => {
    try {
      setCustomRoles(await CompanyRolesService.list());
    } catch {
      setCustomRoles([]);
    }
  }, []);

  useEffect(() => {
    let active = true;
    CompanyRolesService.list()
      .then((roles) => active && setCustomRoles(roles))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const fetchUsers = useCallback(async (overrideFilters?: CompanyUserFilters) => {
    setIsLoading(true);
    try {
      const result = await CompanyUsersService.list(overrideFilters ?? filters);
      setUsers(result.items);
      setPagination(result.pagination);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to load team members');
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  async function handleCreateSubmit(values: CreateCompanyUserFormValues) {
    const payload: CreateCompanyUserPayload = {
      first_name: values.first_name,
      ...(values.last_name && { last_name: values.last_name }),
      email: values.email,
      ...(values.password && { password: values.password }),
      ...(values.phone_number && { dial_code: '+91', phone_number: values.phone_number }),
      ...roleFromChoice(values.role_choice),
    };
    if (!(await confirmCreate(`team member ${values.first_name}`))) return;
    const progress = emailToast(`Adding ${values.first_name} and sending their email…`);
    try {
      const user = await CompanyUsersService.create(payload);
      reportInvite(progress, user, user.invite, `${user.first_name} added`);
      await fetchUsers();
      setShowCreateModal(false);
      createForm.reset();
    } catch (err: unknown) {
      progress.error(err instanceof Error ? err.message : 'Failed to create team member');
    }
  }

  function reportInvite(
    progress: ReturnType<typeof emailToast>,
    user: CompanyUser,
    invite: CompanyInviteDelivery,
    successMessage: string,
  ) {
    if (invite.email_sent) {
      progress.success(successMessage, TEAM_INVITE.emailed(user.email));
    } else if (invite.invite_url) {
      progress.warning(successMessage, TEAM_INVITE.notEmailed);
      setInviteLink({ name: user.first_name, url: invite.invite_url, reason: invite.error });
    } else {
      progress.warning(successMessage, invite.error ? `${TEAM_INVITE.notEmailed}: ${invite.error}` : TEAM_INVITE.notEmailed);
    }
  }

  async function resendInvite(user: CompanyUser) {
    const progress = emailToast(TEAM_INVITE.sending(user.email));
    try {
      reportInvite(progress, user, await CompanyUsersService.resendInvite(user.id), `Invite for ${user.first_name} renewed`);
    } catch (err: unknown) {
      progress.error(err instanceof Error ? err.message : 'Failed to resend the invite');
    }
  }

  function openEditModal(user: CompanyUser) {
    editForm.reset({
      first_name: user.first_name,
      last_name: user.last_name ?? '',
      email: user.email,
      phone_number: user.phone_number ?? '',
      role_choice: choiceFromUser(user),
      is_active: user.is_active,
    });
    setEditingUser(user);
  }

  function closeEditModal() {
    setEditingUser(null);
    editForm.reset();
  }

  async function handleEditSubmit(values: UpdateCompanyUserFormValues) {
    if (!editingUser) return;
    try {
      const updated = await CompanyUsersService.update(editingUser.id, {
        first_name: values.first_name,
        last_name: values.last_name || undefined,
        email: values.email,
        ...(values.phone_number ? { dial_code: '+91', phone_number: values.phone_number } : {}),
        is_active: values.is_active,
        ...(editingUser.role === 'SUPER_ADMIN' ? {} : roleFromChoice(values.role_choice)),
      });
      toast.success(`${updated.first_name} updated`);
      closeEditModal();
      await fetchUsers();
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to update team member'));
    }
  }

  async function toggleActive(user: CompanyUser) {
    try {
      await CompanyUsersService.update(user.id, { is_active: !user.is_active });
      await fetchUsers();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to update team member');
    }
  }

  async function deleteUser(user: CompanyUser) {
    try {
      await CompanyUsersService.remove(user.id);
      toast.success('Team member deleted');
      await fetchUsers();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete team member');
    }
  }

  async function openSchoolsModal(user: CompanyUser) {
    setManagingSchoolsFor(user);
    setIsSchoolsLoading(true);
    try {
      const [schools, all] = await Promise.all([
        CompanyUsersService.listSchools(user.id),
        allSchools.length ? Promise.resolve(allSchools) : SchoolsService.options(),
      ]);
      setAssignedSchools(schools);
      setAllSchools(all);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to load schools');
    } finally {
      setIsSchoolsLoading(false);
    }
  }

  function closeSchoolsModal() {
    setManagingSchoolsFor(null);
    setAssignedSchools([]);
  }

  async function assignSchool(schoolId: string) {
    if (!managingSchoolsFor) return;
    try {
      const schools = await CompanyUsersService.assignSchool(managingSchoolsFor.id, schoolId);
      setAssignedSchools(schools);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to assign school');
    }
  }

  async function unassignSchool(schoolId: string) {
    if (!managingSchoolsFor) return;
    try {
      const schools = await CompanyUsersService.unassignSchool(managingSchoolsFor.id, schoolId);
      setAssignedSchools(schools);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to unassign school');
    }
  }

  function openCreateModal() {
    createForm.reset({});
    setShowCreateModal(true);
  }

  function closeCreateModal() {
    setShowCreateModal(false);
    createForm.reset();
  }

  function updateFilters(next: Partial<CompanyUserFilters>) {
    setFilters((prev) => ({ ...prev, ...next, page: next.page ?? 1 }));
  }

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  return {
    users, pagination, filters, isLoading,
    showCreateModal, openCreateModal, closeCreateModal,
    createForm,
    handleCreateSubmit: createForm.handleSubmit(handleCreateSubmit),
    isCreating: createForm.formState.isSubmitting,
    toggleActive,
    deleteUser,
    resendInvite,
    inviteLink,
    closeInviteLink: () => setInviteLink(null),
    customRoles,
    loadCustomRoles,
    editingUser,
    editForm,
    openEditModal,
    closeEditModal,
    handleEditSubmit: editForm.handleSubmit(handleEditSubmit),
    isUpdating: editForm.formState.isSubmitting,
    updateFilters,
    managingSchoolsFor, assignedSchools, allSchools, isSchoolsLoading,
    openSchoolsModal, closeSchoolsModal, assignSchool, unassignSchool,
  };
}
