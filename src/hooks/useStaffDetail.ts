'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { usePlatformFilePicker } from './usePlatformFilePicker';
import { usePincodeAutofill } from './usePincodeLookup';
import { useClassTeacherSections } from './useClassTeacherSections';
import { usePermissions } from './usePermissions';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { StaffService, type StaffProfileDetails } from '@/services/staff.service';
import { UploadsService, documentFileError } from '@/services/uploads.service';
import { RolesService, type Role } from '@/services/roles.service';
import { ROUTES, REGEX, PERMISSIONS, formatPersonName } from '@/constants';
import { FORM_STORAGE_KEYS } from '@/constants/form-storage-keys.constants';
import { useSavedForm } from '@/hooks/useSavedForm';
import type { Staff, StaffRole } from '@/types';
import type { IssuedCredential } from '@/components/shared/CredentialsDialog';
import { createStaffSchema, updateStaffSchema, type StaffFormValues } from '@/lib/validations/staff.validation';
import { errorMessage } from '@/lib/api-error';
import { confirmCreate } from '@/components/ui/confirm-dialog';
import { useStartInEdit } from './useStartInEdit';

export type { StaffFormValues };

/** Display label for a staff member's role — resolves custom roles by id, falls back to the enum-role's matching system role. */
export function getStaffRoleLabel(staff: Staff | null | undefined, roles: Role[]): string | undefined {
  if (!staff) return undefined;
  if (staff.custom_role_id) {
    return roles.find((r) => r.id === staff.custom_role_id)?.name;
  }
  if (staff.role) {
    return roles.find((r) => r.is_system && r.slug.toUpperCase() === staff.role)?.name ?? staff.role;
  }
  return undefined;
}

const TEACHING_ROLE_SLUGS = ['teacher', 'class_teacher'];

export type StaffDocumentKind = 'aadhaar' | 'pan';

const DOCUMENT_FIELD: Record<StaffDocumentKind, 'aadhaar_document_url' | 'pan_document_url'> = {
  aadhaar: 'aadhaar_document_url',
  pan: 'pan_document_url',
};

const blankToUndefined = (value?: string) => (value?.trim() ? value.trim() : undefined);

function profileDetailsPayload(values: StaffFormValues): StaffProfileDetails {
  return {
    state: blankToUndefined(values.state),
    pincode: blankToUndefined(values.pincode),
    bank_account_holder: blankToUndefined(values.bank_account_holder),
    bank_name: blankToUndefined(values.bank_name),
    bank_account_number: blankToUndefined(values.bank_account_number),
    bank_ifsc: blankToUndefined(values.bank_ifsc)?.toUpperCase(),
    aadhaar_number: blankToUndefined(values.aadhaar_number),
    pan_number: blankToUndefined(values.pan_number)?.toUpperCase(),
    aadhaar_document_url: blankToUndefined(values.aadhaar_document_url),
    pan_document_url: blankToUndefined(values.pan_document_url),
  };
}

export function useStaffDetail(id: string | undefined) {
  const router = useRouter();
  const isNew = !id || id === 'create-new';

  const [staff, setStaff] = useState<Staff | null>(null);
  const [issuedCredentials, setIssuedCredentials] = useState<IssuedCredential[]>([]);
  const [staffId, setStaffId] = useState<string | undefined>(undefined);
  const [isEditing, setIsEditing] = useState(isNew);
  const [isLoadingData, setIsLoadingData] = useState(!isNew);
  const [allRoles, setAllRoles] = useState<Role[]>([]);
  const [staffMembers, setStaffMembers] = useState<Staff[]>([]);
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [pendingImage, setPendingImage] = useState<File | null>(null);
  const { isNative, pickImage } = usePlatformFilePicker();
  const { hasPermission } = usePermissions();
  const startInEdit = useStartInEdit(PERMISSIONS.staff.update);
  const classTeacher = useClassTeacherSections(staffId, staffMembers);

  const form = useForm<StaffFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(isNew ? createStaffSchema : updateStaffSchema),
    defaultValues: { dial_code: '+91', is_active: true },
  });

  const pincodeLookup = usePincodeAutofill(form, { pincode: 'pincode', city: 'city', state: 'state' });
  const [pendingDocuments, setPendingDocuments] = useState<Partial<Record<StaffDocumentKind, File>>>({});
  const [uploadingDocument, setUploadingDocument] = useState<StaffDocumentKind | null>(null);

  const savedForm = useSavedForm<StaffFormValues>({
    key: FORM_STORAGE_KEYS.STAFF_CREATE,
    form,
    enabled: isNew,
    sanitize: (values) => ({ ...values, password: '' }),
  });

  const fetchDropdownData = useCallback(async () => {
    try {
      const [rolesList, staffList] = await Promise.all([
        RolesService.list({ limit: 100 }),
        StaffService.listAll(),
      ]);
      setAllRoles(rolesList.items);
      setStaffMembers(staffList);
    } catch {
      // non-critical — selects just won't have options
    }
  }, []);

  const fetchStaff = useCallback(async () => {
    if (isNew) return;
    try {
      let data: Staff;
      if (REGEX.uuid.test(id!)) {
        data = await StaffService.getById(id!);
      } else {
        const cachedId = typeof window !== 'undefined' ? sessionStorage.getItem(`staff_slug:${id}`) : null;
        if (cachedId) {
          data = await StaffService.getById(cachedId);
        } else {
          const searchName = id!.replace(/-/g, ' ');
          const result = await StaffService.list({ search: searchName, limit: 20 });
          const slug = id!.toLowerCase();
          const match = result.items.find((s) => {
            const nameSlug = `${s.first_name ?? ''} ${s.last_name ?? ''}`.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
            return nameSlug === slug;
          }) ?? result.items[0];
          if (!match) throw new Error('Staff member not found');
          data = await StaffService.getById(match.id);
        }
      }
      setStaff(data);
      setStaffId(data.id);
      setProfileImageUrl(data.profile_image ?? null);
      resetFormFromStaff(data);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to load staff member');
      router.push(ROUTES.staffs);
    }
    // resetFormFromStaff also reads allRoles; depending on it would refetch the employee once roles load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isNew, form, router]);

  useEffect(() => {
    if (!isNew) setIsLoadingData(true);
    Promise.all([fetchDropdownData(), fetchStaff()]).finally(() => {
      if (!isNew) setIsLoadingData(false);
    });
  }, [fetchDropdownData, fetchStaff, isNew]);

  // Backfills the role picker for staff assigned a base system role (no
  // custom_role_id) — resolves once the roles list has loaded, regardless of
  // which of the two parallel fetches above lands first.
  useEffect(() => {
    if (!staff || staff.custom_role_id || allRoles.length === 0) return;
    const matchingSystemRole = allRoles.find((r) => r.is_system && r.slug.toUpperCase() === staff.role);
    if (matchingSystemRole) form.setValue('role_id', matchingSystemRole.id);
  }, [staff, allRoles, form]);

  useEffect(() => {
    if (startInEdit && !isNew) setIsEditing(true);
  }, [startInEdit, isNew]);

  const selectedRoleSlug = allRoles.find((r) => r.id === form.watch('role_id'))?.slug.toLowerCase();
  const canAssignSections =
    hasPermission(PERMISSIONS.classes.update) &&
    (TEACHING_ROLE_SLUGS.includes(selectedRoleSlug ?? '') || !!classTeacher.assignedLabel);

  async function handleImageUpload(file: File, staffId: string) {
    setIsUploadingImage(true);
    try {
      const { url } = await StaffService.uploadProfileImage(file, staffId);
      setProfileImageUrl(url);
      await StaffService.update(staffId, { profile_image: url });
      toast.success('Profile photo updated');
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to upload photo'));
    } finally {
      setIsUploadingImage(false);
    }
  }

  async function uploadDocument(kind: StaffDocumentKind, file: File, targetStaffId: string): Promise<string> {
    const { url } = await UploadsService.uploadDocument(file, {
      reference_id: targetStaffId,
      reference_type: 'staff',
      document_type: `${kind}_card`,
    });
    return url;
  }

  async function onDocumentSelected(kind: StaffDocumentKind, file: File) {
    const invalid = documentFileError(file);
    if (invalid) {
      toast.error(invalid);
      return;
    }
    if (isNew) {
      setPendingDocuments((prev) => ({ ...prev, [kind]: file }));
      return;
    }
    setUploadingDocument(kind);
    try {
      const url = await uploadDocument(kind, file, staffId ?? staff!.id);
      form.setValue(DOCUMENT_FIELD[kind], url, { shouldDirty: true });
      toast.success(`${kind === 'aadhaar' ? 'Aadhaar' : 'PAN'} card uploaded — save to keep it`);
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to upload document'));
    } finally {
      setUploadingDocument(null);
    }
  }

  async function uploadPendingDocuments(createdId: string): Promise<Partial<StaffProfileDetails>> {
    const uploaded: Partial<StaffProfileDetails> = {};
    for (const [kind, file] of Object.entries(pendingDocuments) as [StaffDocumentKind, File][]) {
      uploaded[DOCUMENT_FIELD[kind]] = await uploadDocument(kind, file, createdId);
    }
    return uploaded;
  }

  async function handleNativeImagePick() {
    const file = await pickImage();
    if (!file) return;
    const targetId = isNew ? 'temp' : (staffId ?? staff?.id ?? id!);
    if (!isNew) {
      handleImageUpload(file, targetId);
    } else {
      const reader = new FileReader();
      reader.onload = (ev) => setProfileImageUrl(ev.target?.result as string);
      reader.readAsDataURL(file);
      setPendingImage(file);
    }
  }

  function onImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const targetId = isNew ? 'temp' : (staffId ?? staff?.id ?? id!);
    if (!isNew) {
      handleImageUpload(file, targetId);
    } else {
      const reader = new FileReader();
      reader.onload = (ev) => setProfileImageUrl(ev.target?.result as string);
      reader.readAsDataURL(file);
      setPendingImage(file);
    }
  }

  async function saveClassTeacherSections(targetStaffId: string) {
    if (!canAssignSections) return;
    try {
      await classTeacher.save(targetStaffId);
    } catch (err) {
      toast.error(errorMessage(err, 'Employee saved, but the class teacher sections could not be updated'));
    }
  }

  async function onSubmit(values: StaffFormValues) {
    try {
      const selectedRole = allRoles.find((r) => r.id === values.role_id);
      const role = selectedRole?.is_system ? (selectedRole.slug.toUpperCase() as StaffRole) : undefined;
      const custom_role_id = selectedRole && !selectedRole.is_system ? selectedRole.id : undefined;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars -- role_id is a picker-only field, excluded from the API payload
      const { role_id: _roleId, ...rest } = values;

      const payload = {
        ...rest,
        email: values.email || undefined,
        salutation: values.salutation || undefined,
        last_name: values.last_name || undefined,
        gender: values.gender || undefined,
        date_of_birth: values.date_of_birth || undefined,
        role,
        blood_group: values.blood_group || undefined,
        address: values.address || undefined,
        permanent_address: values.permanent_address || undefined,
        city: values.city || undefined,
        joining_date: values.joining_date || undefined,
        employee_code: values.employee_code || undefined,
        custom_role_id,
        father_name: values.father_name || undefined,
        husband_name: values.husband_name || undefined,
        reporting_to_id: values.reporting_to_id || undefined,
        rfid_card_number: values.rfid_card_number || undefined,
        qualification: values.qualification || undefined,
        previous_employer: values.previous_employer || undefined,
        previous_role: values.previous_role || undefined,
        total_experience: values.total_experience || undefined,
        password: values.password || undefined,
        is_active: values.is_active ?? true,
        ...profileDetailsPayload(values),
      };

      if (isNew) {
        if (!(await confirmCreate(`employee ${values.first_name}`))) return;
        const { staff: created, login_credentials } = await StaffService.create(payload);
        if (pendingImage) {
          await handleImageUpload(pendingImage, created.id);
        }
        if (Object.keys(pendingDocuments).length > 0) {
          try {
            await StaffService.update(created.id, await uploadPendingDocuments(created.id));
          } catch (err) {
            toast.error(errorMessage(err, 'Employee saved, but the documents could not be uploaded'));
          }
        }
        await saveClassTeacherSections(created.id);
        savedForm.clearSavedForm();
        toast.success(`${created.first_name} added successfully`);
        if (login_credentials) {
          setIssuedCredentials([
            {
              name: [created.first_name, created.last_name].filter(Boolean).join(' '),
              loginId: login_credentials.login_id,
              password: login_credentials.temporary_password,
              phone: created.phone_number,
              dialCode: created.dial_code,
            },
          ]);
        } else {
          router.push(ROUTES.staffs);
        }
      } else {
        const updated = await StaffService.update(staffId ?? staff!.id, payload);
        await saveClassTeacherSections(updated.id);
        toast.success(`${updated.first_name} updated`);
        setStaff(updated);
        setIsEditing(false);
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to save staff member');
    }
  }

  function resetFormFromStaff(data: Staff) {
    const toDate = (v: unknown) =>
      v ? (typeof v === 'string' ? v.split('T')[0] : new Date(v as string).toISOString().split('T')[0]) : '';
    form.reset({
      salutation: (data.salutation as StaffFormValues['salutation']) ?? '',
      first_name: data.first_name,
      last_name: data.last_name ?? '',
      dial_code: data.dial_code ?? '+91',
      phone_number: data.phone_number ?? '',
      email: data.email ?? '',
      role: data.role ?? '',
      role_id:
        data.custom_role_id ??
        allRoles.find((r) => r.is_system && r.slug.toUpperCase() === data.role)?.id ??
        '',
      gender: (data.gender as StaffFormValues['gender']) ?? undefined,
      date_of_birth: toDate(data.date_of_birth),
      blood_group: (data.blood_group as StaffFormValues['blood_group']) ?? '',
      address: data.address ?? '',
      permanent_address: data.permanent_address ?? '',
      city: data.city ?? '',
      state: data.state ?? '',
      pincode: data.pincode ?? '',
      bank_account_holder: data.bank_account_holder ?? '',
      bank_name: data.bank_name ?? '',
      bank_account_number: data.bank_account_number ?? '',
      bank_ifsc: data.bank_ifsc ?? '',
      aadhaar_number: data.aadhaar_number ?? '',
      pan_number: data.pan_number ?? '',
      aadhaar_document_url: data.aadhaar_document_url ?? '',
      pan_document_url: data.pan_document_url ?? '',
      joining_date: toDate(data.joining_date),
      employee_code: data.employee_code ?? '',
      custom_role_id: data.custom_role_id ?? '',
      father_name: data.father_name ?? '',
      husband_name: data.husband_name ?? '',
      reporting_to_id: data.reporting_to_id ?? '',
      rfid_card_number: data.rfid_card_number ?? '',
      qualification: data.qualification ?? '',
      previous_employer: data.previous_employer ?? '',
      previous_role: data.previous_role ?? '',
      total_experience: data.total_experience ?? '',
    });
  }

  function handleCancelEdit() {
    setIsEditing(false);
    classTeacher.reset();
    if (staff) resetFormFromStaff(staff);
  }

  const roles = allRoles.filter((r) => r.is_active);

  const fullName = staff ? formatPersonName(staff) : 'New Employee';
  const reportingToName = (() => {
    const m = staffMembers.find((s) => s.id === staff?.reporting_to_id);
    return m ? `${m.first_name ?? ''} ${m.last_name ?? ''}`.trim() : (staff?.reporting_to_id ?? undefined);
  })();

  return {
    staff, isNew, isEditing, setIsEditing,
    form, isLoadingData,
    profileImageUrl, isUploadingImage, imageInputRef, onImageChange, handleNativeImagePick,
    isNative,
    roles, staffMembers,
    fullName, reportingToName,
    classTeacherOf: classTeacher.assignedLabel,
    classTeacherPicker: canAssignSections
      ? { options: classTeacher.options, value: classTeacher.selectedIds, onChange: classTeacher.onChange }
      : undefined,
    isSubmitting: form.formState.isSubmitting,
    handleSubmit: form.handleSubmit(onSubmit),
    handleCancelEdit,
    refetch: fetchStaff,
    hasSavedDraft: savedForm.hasDraft,
    restoreSavedDraft: savedForm.restoreDraft,
    discardSavedDraft: savedForm.discardDraft,
    pincodeLookup,
    documents: {
      pending: pendingDocuments,
      uploading: uploadingDocument,
      onSelect: onDocumentSelected,
    },
    issuedCredentials,
    closeIssuedCredentials: () => {
      setIssuedCredentials([]);
      router.push(ROUTES.staffs);
    },
  };
}
