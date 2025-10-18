import { z } from 'zod';

// Zod Schema للتحقق من البيانات
export const insertContactSchema = z.object({
  userId: z.string().optional(),
  customerNumber: z.string().optional(),
  name: z.string().min(1, "اسم العميل مطلوب"),
  address: z.string().min(1, "العنوان مطلوب"),
  iban: z.string().min(1, "رقم IBAN مطلوب"),
  vatNumber: z.string().optional(),
  btwNumber: z.string().optional(),
  kvkNumber: z.string().optional(),
  email: z.string().email("البريد الإلكتروني غير صحيح").optional().or(z.literal("")),
  phone: z.string().optional(),
  notes: z.string().optional(),
});

export type InsertContact = z.infer<typeof insertContactSchema>;

export interface Contact {
  id: string;
  userId: string;
  customerNumber: string | null;
  name: string;
  address: string;
  iban: string;
  vatNumber: string | null;
  btwNumber: string | null;
  kvkNumber: string | null;
  email: string | null;
  phone: string | null;
  notes: string | null;
  createdAt: Date;
}

// Form schema for the component
export const formSchema = insertContactSchema.extend({
  userId: z.string().optional(),
});

export type FormData = z.infer<typeof formSchema>;