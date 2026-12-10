import { z } from 'zod';
import { REGEX } from '@/constants';
import { strongPasswordRegex } from './auth.validation';

const NAME_MESSAGE = 'Use letters, spaces, dots, apostrophes or hyphens only';
const PASSWORD_MESSAGE = 'Password must include uppercase, lowercase, number and special character';
const newPasswordSchema = z.string().min(8, 'Password must be at least 8 characters').regex(strongPasswordRegex, PASSWORD_MESSAGE);

export const companyProfileSchema = z.object({
  first_name: z.string().trim().min(1, 'First name is required').max(100).regex(REGEX.personName, NAME_MESSAGE),
  last_name: z.string().trim().max(100).regex(REGEX.personName, NAME_MESSAGE).optional().or(z.literal('')),
  phone_number: z.string().trim().regex(REGEX.phoneIn, 'Enter a valid 10-digit mobile number').optional().or(z.literal('')),
});

export type CompanyProfileFormValues = z.infer<typeof companyProfileSchema>;

export const companyPasswordSchema = z
  .object({
    current_password: z.string().min(1, 'Enter your current password'),
    new_password: newPasswordSchema,
    confirm_password: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  });

export type CompanyPasswordFormValues = z.infer<typeof companyPasswordSchema>;

export const acceptInviteSchema = z
  .object({
    password: newPasswordSchema,
    confirm_password: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  });

export type AcceptInviteFormValues = z.infer<typeof acceptInviteSchema>;
