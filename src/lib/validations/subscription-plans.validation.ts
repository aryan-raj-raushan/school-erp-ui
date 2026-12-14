import { z } from 'zod';
import { optionalMoneySchema, optionalWholeNumber } from './common.validation';

// An untouched ResponsiveSelect submits its native <select>'s default value,
// which is "" — not undefined. A plain z.enum(...) with a defaultValues-driven
// "default" selection rejects "" outright since it's not a real member, even
// though the user never had to touch the field. Normalize "" to the intended
// default before the enum check runs — built around an already-constructed
// z.enum(...) (rather than a raw string array) so the literal union type is
// preserved through to z.infer.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function enumWithDefault<T extends z.ZodEnum<any>>(schema: T, fallback: z.infer<T>) {
  return z.preprocess((v) => (v === '' || v == null ? fallback : v), schema);
}

const MAX_YEARLY_DISCOUNT = 90;

const planFields = {
  name: z.string().trim().min(1, 'Plan name is required').max(100),
  billing_model: enumWithDefault(z.enum(['FLAT', 'PER_STUDENT', 'PER_SEAT']), 'FLAT'),
  flat_amount: optionalMoneySchema,
  price_per_student: optionalMoneySchema,
  billing_cycle: enumWithDefault(z.enum(['MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'ANNUAL', 'CUSTOM']), 'MONTHLY'),
  description: z.string().trim().max(300, 'Use at most 300 characters').optional(),
  max_students: optionalWholeNumber(1),
  max_staff: optionalWholeNumber(1),
  seat_slabs: z.array(z.object({ up_to: optionalWholeNumber(1), price: optionalMoneySchema })).default([]),
  min_seats: optionalWholeNumber(1),
  max_seats: optionalWholeNumber(1),
  offers_yearly: z.boolean().default(false),
  yearly_discount_percent: z.preprocess(
    (v) => (v === '' || v == null ? undefined : Number(v)),
    z.number().min(0, 'Cannot be negative').max(MAX_YEARLY_DISCOUNT, `At most ${MAX_YEARLY_DISCOUNT}%`).optional(),
  ),
  is_public: z.boolean().default(false),
  is_active: z.boolean().default(true),
};

interface SeatFields {
  seat_slabs: { up_to?: number; price?: number }[];
  min_seats?: number;
  max_seats?: number;
  offers_yearly: boolean;
  yearly_discount_percent?: number;
}

function checkSeatPricing(data: SeatFields, ctx: z.RefinementCtx) {
  const fail = (path: (string | number)[], message: string) =>
    ctx.addIssue({ code: z.ZodIssueCode.custom, path, message });

  data.seat_slabs.forEach(({ up_to, price }, index) => {
    if (price == null) fail(['seat_slabs', index, 'price'], 'Enter a price');
    if (index === data.seat_slabs.length - 1) return;
    const previous = data.seat_slabs[index - 1]?.up_to ?? 0;
    if (up_to == null) fail(['seat_slabs', index, 'up_to'], 'Enter a number');
    else if (up_to <= previous) fail(['seat_slabs', index, 'up_to'], `Must be more than ${previous}`);
  });
  if (data.min_seats == null) fail(['min_seats'], 'Enter the minimum');
  if (data.max_seats == null) fail(['max_seats'], 'Enter the maximum');
  if (data.min_seats != null && data.max_seats != null && data.max_seats < data.min_seats) {
    fail(['max_seats'], 'Cannot be less than the minimum');
  }
  if (data.offers_yearly && data.yearly_discount_percent == null) {
    fail(['yearly_discount_percent'], 'Enter a discount, or 0');
  }
}

export const createSubscriptionPlanSchema = z.object(planFields).superRefine((data, ctx) => {
  if (data.billing_model === 'FLAT' && data.flat_amount == null) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['flat_amount'], message: 'Flat amount is required' });
  }
  if (data.billing_model === 'PER_STUDENT' && data.price_per_student == null) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['price_per_student'], message: 'Price per student is required' });
  }
  if (data.billing_model === 'PER_SEAT') checkSeatPricing(data, ctx);
});

export type CreateSubscriptionPlanFormValues = z.infer<typeof createSubscriptionPlanSchema>;

export const updateSubscriptionPlanSchema = z.object(planFields).partial();
export type UpdateSubscriptionPlanFormValues = z.infer<typeof updateSubscriptionPlanSchema>;
