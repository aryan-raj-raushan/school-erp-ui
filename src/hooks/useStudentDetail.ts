"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { usePlatformFilePicker } from './usePlatformFilePicker';
import { useForm, useFieldArray, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";
import { StudentsService } from "@/services/students-v2.service";
import { UploadsService, documentFileError } from "@/services/uploads.service";
import { AdmissionEnquiriesService } from "@/services/admissions.service";
import type { AdmissionEnquiry } from "@/types/admissions.types";
import {
  studentFormSchema,
  type StudentFormValues,
} from "@/lib/validations/students.validation";
import type {
  ParentCredential,
  StudentFull,
  StudentNextNumbers,
} from "@/types/students.types";
import type { IssuedCredential } from "@/components/shared/CredentialsDialog";
import { STUDENT_ROUTES } from "@/constants/students.constants";
import { FORM_STORAGE_KEYS } from "@/constants/form-storage-keys.constants";
import { useSavedForm } from "@/hooks/useSavedForm";
import { errorMessage } from '@/lib/api-error';
import { defaultSalutationForRelation } from "@/constants/person.constants";
import { usePincodeAutofill } from '@/hooks/usePincodeLookup';
import { confirmCreate } from '@/components/ui/confirm-dialog';

export function useStudentDetail(id?: string) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const entryId = searchParams.get("entry_id");
  const isNew = id === "create-new";
  const [sourceEnquiry, setSourceEnquiry] = useState<AdmissionEnquiry | null>(null);
  const [isPrefilling, setIsPrefilling] = useState(false);

  const [student, setStudent] = useState<StudentFull | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(isNew);
  const [isUploading, setIsUploading] = useState(false);
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [pendingImage, setPendingImage] = useState<File | null>(null);
  const [nextNumbers, setNextNumbers] = useState<StudentNextNumbers | null>(null);
  const [issuedCredentials, setIssuedCredentials] = useState<IssuedCredential[]>([]);
  const [pendingRedirect, setPendingRedirect] = useState<string | null>(null);
  const { isNative, pickImage } = usePlatformFilePicker();

  const form = useForm<StudentFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(studentFormSchema),
    defaultValues: {
      dial_code: "+91",
      nationality: "Indian",
      status: "ACTIVE",
      is_enabled: true,
      hostel_info: { hostel_required: false },
      parents: [],
      documents: [],
    },
  });

  const parentsArray = useFieldArray({
    control: form.control,
    name: "parents",
  });
  const documentsArray = useFieldArray({
    control: form.control,
    name: "documents",
  });

  const savedForm = useSavedForm<StudentFormValues>({
    key: FORM_STORAGE_KEYS.STUDENT_CREATE,
    form,
    enabled: isNew,
  });

  const [academicYearId, classId, sectionId] = useWatch({
    control: form.control,
    name: ["academic_info.academic_year_id", "academic_info.class_id", "academic_info.section_id"],
  });

  useEffect(() => {
    if (!isNew) return;
    let cancelled = false;
    StudentsService.nextNumbers({
      academic_year_id: academicYearId || undefined,
      class_id: classId || undefined,
      section_id: sectionId || undefined,
    })
      .then((numbers) => {
        if (!cancelled) setNextNumbers(numbers);
      })
      .catch(() => {
        if (!cancelled) setNextNumbers(null);
      });
    return () => {
      cancelled = true;
    };
  }, [isNew, academicYearId, classId, sectionId]);

  function showParentCredentials(credentials: ParentCredential[] | undefined) {
    if (!credentials?.length) return false;
    setIssuedCredentials(
      credentials.map((c) => ({
        name: c.name,
        loginId: c.phone_number,
        password: c.temporary_password,
        phone: c.phone_number,
        dialCode: c.dial_code,
      })),
    );
    return true;
  }

  function closeCredentials() {
    setIssuedCredentials([]);
    if (pendingRedirect) {
      router.push(pendingRedirect);
      setPendingRedirect(null);
    }
  }

  const fetchStudent = useCallback(async () => {
    if (!id || isNew) return;
    setIsLoading(true);
    try {
      const data = await StudentsService.getById(id);
      setStudent(data);
      setProfileImageUrl(data.student.profile_image ?? null);
      // Reset form with fetched data
      form.reset({
        first_name: data.student.first_name,
        last_name: data.student.last_name ?? "",
        date_of_birth: data.student.date_of_birth ?? "",
        gender: data.student.gender ?? undefined,
        blood_group: data.student.blood_group ?? undefined,
        religion: data.student.religion ?? undefined,
        category: data.student.category ?? undefined,
        caste: data.student.caste ?? "",
        nationality: data.student.nationality ?? "Indian",
        aadhaar_number: data.student.aadhaar_number ?? "",
        id_card_number: data.student.id_card_number ?? "",
        height_cm: data.student.height_cm ?? "",
        weight_kg: data.student.weight_kg ?? "",
        profile_image: data.student.profile_image ?? "",
        dial_code: data.student.dial_code ?? "+91",
        phone_number: data.student.phone_number ?? "",
        email: data.student.email ?? "",
        status: data.student.status,
        is_enabled: data.student.is_enabled,
        academic_info: data.academicInfo
          ? {
              academic_year_id: data.academicInfo.academic_year_id,
              class_id: data.academicInfo.class_id,
              section_id: data.academicInfo.section_id ?? "",
              admission_number: data.academicInfo.admission_number,
              registration_number: data.academicInfo.registration_number ?? "",
              roll_number: data.academicInfo.roll_number ?? "",
              joining_date: data.academicInfo.joining_date ?? "",
            }
          : undefined,
        previous_academics: data.previousAcademics
          ? {
              previous_school_name:
                data.previousAcademics.previous_school_name ?? "",
              previous_class: data.previousAcademics.previous_class ?? "",
              passing_year: data.previousAcademics.passing_year ?? "",
              total_marks: data.previousAcademics.total_marks ?? "",
              grade: data.previousAcademics.grade ?? "",
              board: data.previousAcademics.board ?? "",
              tc_number: data.previousAcademics.tc_number ?? "",
            }
          : undefined,
        address: data.address
          ? {
              address: data.address.address ?? "",
              city: data.address.city ?? "",
              state: data.address.state ?? "",
              pincode: data.address.pincode ?? "",
              country: data.address.country ?? "India",
            }
          : undefined,
        hostel_info: data.hostelInfo
          ? {
              hostel_required: data.hostelInfo.hostel_required,
              hostel_name: data.hostelInfo.hostel_name ?? "",
              block_name: data.hostelInfo.block_name ?? "",
              room_number: data.hostelInfo.room_number ?? "",
              bed_number: data.hostelInfo.bed_number ?? "",
              joining_date: data.hostelInfo.joining_date ?? "",
              food_preference: data.hostelInfo.food_preference ?? "",
              warden_name: data.hostelInfo.warden_name ?? "",
              warden_phone: data.hostelInfo.warden_phone ?? "",
            }
          : { hostel_required: false },
        parents: data.parents.map((p) => ({
          id: p.id,
          relation: p.relation,
          salutation: p.salutation ?? defaultSalutationForRelation(p.relation),
          first_name: p.first_name,
          last_name: p.last_name ?? "",
          email: p.email ?? "",
          dial_code: p.dial_code,
          phone_number: p.phone_number,
          alternate_phone: p.alternate_phone ?? "",
          occupation: p.occupation ?? "",
          qualification: p.qualification ?? undefined,
          annual_income: p.annual_income ?? "",
          aadhaar_number: p.aadhaar_number ?? "",
          is_primary: p.is_primary,
          can_pickup: p.can_pickup,
          has_login: p.has_login ?? false,
          enable_login: p.has_login ?? false,
          reset_password: false,
        })),
        documents: data.documents.map((d) => ({
          document_name: d.document_name,
          file_type: d.file_type,
          document_link: d.document_link,
          original_filename: d.original_filename ?? "",
          remarks: d.remarks ?? "",
        })),
      });
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Failed to load student",
      );
      router.replace(STUDENT_ROUTES.list);
    } finally {
      setIsLoading(false);
    }
  }, [id, isNew, form, router]);

  useEffect(() => {
    fetchStudent();
  }, [fetchStudent]);

  const prefillFromEnquiry = useCallback(async () => {
    if (!isNew || !entryId) return;
    setIsPrefilling(true);
    try {
      const enquiry = await AdmissionEnquiriesService.getById(entryId);
      setSourceEnquiry(enquiry);

      const [firstName, ...rest] = enquiry.student_name.trim().split(/\s+/);
      const parentName = enquiry.father_name || enquiry.mother_name || "";
      const [parentFirst, ...parentRest] = parentName.trim().split(/\s+/);

      form.reset({
        admission_enquiry_id: enquiry.id,
        first_name: firstName || enquiry.student_name,
        last_name: rest.join(" "),
        date_of_birth: enquiry.date_of_birth ?? "",
        gender: enquiry.gender ?? undefined,
        religion: enquiry.religion ?? undefined,
        category: enquiry.category ?? undefined,
        nationality: "Indian",
        academic_info: {
          academic_year_id: enquiry.applying_academic_year_id,
          class_id: enquiry.applying_class_id,
        },
        previous_academics: {
          previous_school_name: enquiry.previous_school_name ?? "",
          previous_class: enquiry.previous_class ?? "",
        },
        address: {
          address: enquiry.student_current_address ?? "",
          city: enquiry.city ?? "",
          state: enquiry.state ?? "",
          country: enquiry.country ?? "India",
        },
        parents: parentName
          ? [
              {
                relation: enquiry.father_name ? "FATHER" : "MOTHER",
                salutation: enquiry.father_name ? "Mr." : "Mrs.",
                first_name: parentFirst || parentName,
                last_name: parentRest.join(" "),
                email: enquiry.email ?? "",
                dial_code: enquiry.dial_code,
                phone_number: enquiry.phone,
                occupation:
                  (enquiry.father_name
                    ? enquiry.father_occupation
                    : enquiry.mother_occupation) ?? "",
                is_primary: true,
                can_pickup: true,
              },
            ]
          : [],
        documents: [],
      });
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Failed to load enquiry details",
      );
    } finally {
      setIsPrefilling(false);
    }
  }, [isNew, entryId, form]);

  useEffect(() => {
    prefillFromEnquiry();
  }, [prefillFromEnquiry]);

  async function handleImageUpload(file: File, studentId: string) {
    setIsUploadingImage(true);
    try {
      const { url } = await StudentsService.uploadProfileImage(file, studentId);
      setProfileImageUrl(url);
      form.setValue('profile_image', url);
      if (!isNew) {
        await StudentsService.update(studentId, { profile_image: url });
        toast.success('Profile photo updated');
      }
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to upload photo'));
    } finally {
      setIsUploadingImage(false);
    }
  }

  async function handleNativeImagePick() {
    const file = await pickImage();
    if (!file) return;
    if (!isNew && id) {
      handleImageUpload(file, id);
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
    if (!isNew && id) {
      handleImageUpload(file, id);
    } else {
      const reader = new FileReader();
      reader.onload = (ev) => setProfileImageUrl(ev.target?.result as string);
      reader.readAsDataURL(file);
      setPendingImage(file);
    }
  }

  function onInvalid(formErrors: typeof form.formState.errors) {
    const messages = new Set<string>();
    const seen = new WeakSet<object>();
    const collect = (node: unknown): void => {
      if (!node || typeof node !== "object") return;
      if (seen.has(node)) return;
      seen.add(node);
      const maybeMessage = (node as { message?: unknown }).message;
      if (typeof maybeMessage === "string") messages.add(maybeMessage);
      for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
        if (key === "ref") continue;
        if (value && typeof value === "object") collect(value);
      }
    };
    collect(formErrors);

    console.error("Student form validation failed:", formErrors);
    toast.error(
      messages.size > 0
        ? `Please fix: ${Array.from(messages).slice(0, 3).join(", ")}${messages.size > 3 ? ` (+${messages.size - 3} more)` : ""}`
        : "Please fix the highlighted fields before saving",
    );
  }

  async function handleSubmit(values: StudentFormValues) {
    try {
      // Clean up empty strings to undefined
      const clean = <T extends object>(obj: T): T =>
        Object.fromEntries(
          Object.entries(obj).map(([k, v]) => [k, v === "" ? undefined : v]),
        ) as T;

      const payload = {
        ...clean(values),
        academic_info: values.academic_info
          ? {
              ...clean(values.academic_info),
              registration_number: values.academic_info.registration_number ?? "",
            }
          : undefined,
        previous_academics: values.previous_academics
          ? clean(values.previous_academics)
          : undefined,
        address: values.address ? clean(values.address) : undefined,
        // Blank fields are sent as they are, so a detail can be cleared again.
        hostel_info: values.hostel_info?.hostel_required
          ? values.hostel_info
          : { hostel_required: false },
        parents: values.parents
          ?.filter((p) => p.first_name?.trim() && p.phone_number?.trim())
          .map((parent) => {
            const payloadParent = clean(parent);
            delete payloadParent.has_login;
            return payloadParent;
          }),
        documents: values.documents?.map(clean),
      };

      if (isNew) {
        if (!(await confirmCreate(`student ${values.first_name}`))) return;
        const created = await StudentsService.create(payload);
        if (!created?.student?.id) {
          throw new Error("Server did not return the created student — please try again.");
        }
        if (pendingImage) {
          await handleImageUpload(pendingImage, created.student.id);
        }
        savedForm.clearSavedForm();
        toast.success(
          `Student "${created.student.first_name}" created — Admission No. ${created.academicInfo?.admission_number ?? ""}`,
        );
        if (showParentCredentials(created.parent_credentials)) {
          setPendingRedirect(STUDENT_ROUTES.view(created.student.id));
        } else {
          router.push(STUDENT_ROUTES.view(created.student.id));
        }
      } else {
        const updated = await StudentsService.update(id!, payload);
        setStudent(updated);
        toast.success("Student updated successfully");
        showParentCredentials(updated.parent_credentials);
        setIsEditing(false);
        await fetchStudent();
      }
    } catch (err: unknown) {
      console.error("Student save failed:", err);
      toast.error(err instanceof Error ? err.message : "Failed to save");
    }
  }

  async function handleDocumentUpload(file: File, docIndex: number) {
    const fileError = documentFileError(file);
    if (fileError) {
      toast.error(fileError);
      return false;
    }
    setIsUploading(true);
    try {
      const result = await UploadsService.uploadDocument(file, {
        reference_id: String(docIndex),
        reference_type: "student_document",
        document_type: file.type.includes("pdf") ? "pdf" : "image",
      });
      form.setValue(`documents.${docIndex}.document_link`, result.url);
      form.setValue(`documents.${docIndex}.original_filename`, file.name);
      form.setValue(
        `documents.${docIndex}.file_type`,
        file.type.includes("pdf") ? "PDF" : "IMAGE",
      );
      form.clearErrors(`documents.${docIndex}.document_link`);
      toast.success("File uploaded");
      return true;
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
      return false;
    } finally {
      setIsUploading(false);
    }
  }

  async function deleteDocument(docId: string) {
    if (!id || isNew) return;
    try {
      await StudentsService.deleteDocument(id, docId);
      toast.success("Document removed");
      await fetchStudent();
    } catch (err) {
      toast.error(errorMessage(err, "Failed to remove document"));
    }
  }

  const pincodeLookup = usePincodeAutofill(form, {
    pincode: 'address.pincode',
    city: 'address.city',
    state: 'address.state',
  });

  return {
    pincodeLookup,
    student,
    isLoading,
    isEditing,
    setIsEditing,
    isNew,
    form,
    parentsArray,
    documentsArray,
    isUploading,
    profileImageUrl,
    isUploadingImage,
    imageInputRef,
    sourceEnquiry,
    isPrefilling,
    onImageChange,
    handleNativeImagePick,
    isNative,
    handleSubmit: form.handleSubmit(handleSubmit, onInvalid),
    isSubmitting: form.formState.isSubmitting,
    handleDocumentUpload,
    deleteDocument,
    nextNumbers,
    issuedCredentials,
    closeCredentials,
    refetch: fetchStudent,
    hasSavedDraft: savedForm.hasDraft,
    restoreSavedDraft: savedForm.restoreDraft,
    discardSavedDraft: savedForm.discardDraft,
  };
}
