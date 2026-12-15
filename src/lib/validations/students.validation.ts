import { z } from 'zod';
import {
  requiredNameSchema,
  optionalNameSchema,
  indianPhoneSchema,
  optionalIndianPhoneSchema,
  dialCodeSchema,
  optionalDialCodeSchema,
  optionalEmailSchema,
  optionalAadhaarSchema,
} from './common.validation';
import { SALUTATIONS } from '@/constants/person.constants';

export const studentAcademicInfoSchema = z.object({
  academic_year_id: z.string().min(1, 'Academic year is required'),
  class_id: z.string().min(1, 'Class is required'),
  section_id: z.string().optional(),
  admission_number: z.string().max(50).optional(),
  registration_number: z
    .string()
    .trim()
    .regex(/^([A-Za-z0-9][A-Za-z0-9/-]{0,29})?$/, 'Use letters, digits, "/" or "-" only (max 30)')
    .optional(),
  roll_number: z
    .string()
    .trim()
    .regex(/^(\d{1,4})?$/, 'Roll number must be a number (up to 4 digits)')
    .optional(),
  joining_date: z.string().optional(),
});

export const studentPreviousAcademicsSchema = z.object({
  previous_school_name: z.string().max(300).optional(),
  previous_class: z.string().max(100).optional(),
  passing_year: z.string().max(10).optional(),
  total_marks: z.string().max(20).optional(),
  grade: z.string().max(10).optional(),
  board: z.string().max(50).optional(),
  tc_number: z.string().max(50).optional(),
});

export const studentAddressSchema = z.object({
  address: z.string().max(500).optional(),
  city: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  pincode: z.string().max(10).optional(),
  country: z.string().max(100).optional(),
});

export const studentHostelInfoSchema = z
  .object({
    hostel_required: z.boolean().optional(),
    hostel_name: z.string().max(150).optional(),
    block_name: z.string().max(100).optional(),
    room_number: z.string().max(20).optional(),
    bed_number: z.string().max(20).optional(),
    joining_date: z.string().optional(),
    food_preference: z.enum(['VEG', 'NON_VEG', 'EGGETARIAN', 'JAIN']).optional().or(z.literal('')),
    warden_name: z.string().max(100).optional(),
    warden_phone: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.hostel_required) return;
    if (!data.hostel_name?.trim()) {
      ctx.addIssue({ code: 'custom', message: 'Hostel name is required', path: ['hostel_name'] });
    }
    const phone = optionalIndianPhoneSchema.safeParse(data.warden_phone);
    if (!phone.success) {
      ctx.addIssue({ code: 'custom', message: 'Enter a valid 10-digit mobile number', path: ['warden_phone'] });
    }
  });

export const studentParentSchema = z
  .object({
    id: z.string().optional(),
    relation: z.enum(['FATHER', 'MOTHER', 'GUARDIAN', 'GRANDPARENT', 'SIBLING', 'OTHER'], {
      message: 'Relation is required',
    }),
    salutation: z.enum(SALUTATIONS).optional().or(z.literal('')),
    first_name: requiredNameSchema(100),
    last_name: optionalNameSchema(100),
    email: optionalEmailSchema,
    dial_code: dialCodeSchema,
    phone_number: indianPhoneSchema,
    alternate_phone: optionalIndianPhoneSchema,
    occupation: z.string().max(100).optional(),
    qualification: z.enum([
      'BELOW_10TH', 'CLASS_10TH', 'CLASS_12TH', 'UNDERGRADUATE',
      'POSTGRADUATE', 'MASTERS', 'DOCTORATE', 'OTHER',
    ]).optional().or(z.literal('')),
    annual_income: z.string().max(50).optional(),
    aadhaar_number: optionalAadhaarSchema,
    is_primary: z.boolean().optional(),
    can_pickup: z.boolean().optional(),
    has_login: z.boolean().optional(),
    enable_login: z.boolean().optional(),
    reset_password: z.boolean().optional(),
  });

export const studentDocumentSchema = z.object({
  document_name: z.enum([
    'BIRTH_CERTIFICATE', 'TRANSFER_CERTIFICATE', 'AADHAAR', 'PHOTO',
    'MEDICAL_CERTIFICATE', 'CASTE_CERTIFICATE', 'INCOME_CERTIFICATE',
    'PREVIOUS_MARKSHEET', 'MERIT_CERTIFICATE', 'REPORT', 'OTHER',
  ]),
  file_type: z.enum(['PDF', 'IMAGE']),
  document_link: z.string().min(1, 'Please upload the document file'),
  original_filename: z.string().optional(),
  remarks: z.string().max(300).optional(),
});

// ─── Main Form Schema ──────────────────────────────────────────────────────────

export const studentFormSchema = z.object({
  // Onboarding link — set when this student is created from a confirmed admission enquiry
  admission_enquiry_id: z.string().optional(),

  // Basic Info
  first_name: requiredNameSchema(100),
  last_name: optionalNameSchema(100),
  date_of_birth: z
    .string()
    .min(1, 'Date of birth is required')
    .refine((v) => v < new Date().toLocaleDateString('en-CA'), {
      message: 'Date of birth must be in the past',
    }),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER'], { message: 'Gender is required' }),
  blood_group: z.enum([
    'A_POSITIVE', 'A_NEGATIVE', 'B_POSITIVE', 'B_NEGATIVE',
    'O_POSITIVE', 'O_NEGATIVE', 'AB_POSITIVE', 'AB_NEGATIVE',
  ]).optional().or(z.literal('')),
  religion: z.enum(['HINDU', 'MUSLIM', 'CHRISTIAN', 'SIKH', 'JAIN', 'BUDDHIST', 'OTHER']).optional().or(z.literal('')),
  category: z.enum(['GENERAL', 'OBC', 'SC', 'ST', 'OTHER']).optional().or(z.literal('')),
  caste: z.string().max(50).optional(),
  nationality: z.string().max(50).optional(),
  aadhaar_number: optionalAadhaarSchema,
  id_card_number: z.string().max(50).optional(),
  height_cm: z
    .string()
    .optional()
    .refine((v) => !v || (Number(v) >= 30 && Number(v) <= 250), {
      message: 'Height must be between 30 and 250 cm',
    }),
  weight_kg: z
    .string()
    .optional()
    .refine((v) => !v || (Number(v) >= 2 && Number(v) <= 200), {
      message: 'Weight must be between 2 and 200 kg',
    }),
  profile_image: z.string().url('Invalid URL').optional().or(z.literal('')),
  dial_code: optionalDialCodeSchema,
  phone_number: optionalIndianPhoneSchema,
  email: optionalEmailSchema,
  status: z.enum(['ACTIVE', 'INACTIVE', 'TRANSFERRED', 'GRADUATED', 'DROPPED']).optional(),
  is_enabled: z.boolean().optional(),

  // Sub sections
  academic_info: studentAcademicInfoSchema,
  previous_academics: studentPreviousAcademicsSchema.optional(),
  address: studentAddressSchema.optional(),
  hostel_info: studentHostelInfoSchema.optional(),
  parents: z.array(studentParentSchema),
  documents: z.array(studentDocumentSchema).optional(),
}).superRefine((data, ctx) => {
  if (!data.parents || data.parents.length === 0) {
    ctx.addIssue({
      code: 'custom',
      message: 'At least one parent/guardian is required',
      path: ['parents'],
    });
  }
});

export type StudentFormValues = z.infer<typeof studentFormSchema>;
export type StudentParentFormValues = z.infer<typeof studentParentSchema>;
export type StudentDocumentFormValues = z.infer<typeof studentDocumentSchema>;
