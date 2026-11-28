const { z } = require('zod');

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format.')
  .refine((value) => {
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, 'Enter a valid calendar date.');

const studentSchema = z.object({
  first_name: z.string().trim().min(1).max(80),
  last_name: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  phone: z.string().trim().max(25).nullable().optional(),
  date_of_birth: dateSchema.nullable().optional(),
  gender: z.enum(['male', 'female', 'other', 'prefer_not_to_say']).nullable().optional(),
  course: z.string().trim().min(1).max(120),
  enrollment_date: dateSchema,
  status: z.enum(['active', 'inactive', 'graduated']).default('active')
}).strict();

const updateStudentSchema = studentSchema;

module.exports = { studentSchema, updateStudentSchema };
