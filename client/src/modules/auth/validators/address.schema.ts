import { z } from "zod";

export const addressSchema = z.object({
  name: z.string().min(1, "Full name is required").max(100, "Name is too long"),
  phone: z
    .string()
    .regex(/^[0-9]{10}$/, "Please enter a valid 10-digit mobile number")
    .min(10, "Phone number must be at least 10 digits")
    .max(10, "Phone number cannot exceed 10 digits"),
  street: z.string().min(5, "Street address must be at least 5 characters"),
  landmark: z.string().optional(),
  country: z.string().min(1, "Country is required"),
  state: z.string().min(1, "State is required"),
  city: z.string().min(2, "City name is too short"),
  zipCode: z
    .string()
    .regex(/^[0-9]{6}$/, "Please enter a valid 6-digit PIN code"),
  type: z.enum(["Home", "Work", "Other"]),
  isDefault: z.boolean(),
});

export type AddressFormData = z.infer<typeof addressSchema>;
