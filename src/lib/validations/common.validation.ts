import { z } from 'zod';
import { REGEX } from '@/constants/regex.constants';

export const requiredNameSchema = (max = 100) =>
  z
    .string()
    .trim()
    .min(1, 'This field is required')
    .max(max)
    .regex(/\p{L}/u, 'Name must contain letters');

export const optionalNameSchema = (max = 100) => z.string().max(max).optional();

export const indianPhoneSchema = z
  .string()
  .min(1, 'Phone number is required')
  .regex(REGEX.phoneIn, 'Enter a valid 10-digit mobile number');

export const optionalIndianPhoneSchema = z
  .string()
  .regex(REGEX.phoneIn, 'Enter a valid 10-digit mobile number')
  .optional()
  .or(z.literal(''));

export const dialCodeSchema = z
  .string()
  .min(1, 'Dial code is required')
  .regex(REGEX.dialCodeStrict, 'Invalid dial code');

export const optionalDialCodeSchema = z
  .string()
  .regex(REGEX.dialCodeStrict, 'Invalid dial code')
  .optional()
  .or(z.literal(''));

export const optionalEmailSchema = z
  .string()
  .regex(REGEX.email, 'Invalid email')
  .optional()
  .or(z.literal(''));

export const optionalAadhaarSchema = z
  .string()
  .regex(REGEX.aadhaar, 'Aadhaar must be exactly 12 digits')
  .optional()
  .or(z.literal(''));

const MAX_MONEY_AMOUNT = 99999999.99;

export const optionalMoneySchema = z.preprocess(
  (v) => (v === '' || v == null ? undefined : Number(v)),
  z
    .number()
    .positive('Amount must be greater than 0')
    .max(MAX_MONEY_AMOUNT, 'Amount cannot exceed 9,99,99,999.99')
    .refine((n) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6, 'Use at most 2 decimal places')
    .optional(),
);

export const optionalPositiveIntSchema = z
  .transform((v: number | undefined) => (v == null || String(v) === '' ? undefined : Number(v)))
  .pipe(z.number({ error: 'Enter a number' }).int('Enter a whole number').min(1, 'Must be 1 or more').optional())
  .optional();

export const optionalWholeNumber = (min: number) =>
  z.preprocess(
    (v) => (v === '' || v == null ? undefined : Number(v)),
    z.number().int('Must be a whole number').min(min, `Must be at least ${min}`).optional(),
  );
