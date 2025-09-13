// src/lib/validators.ts
import { z } from "zod";

// DNI validation - Argentine format (7-8 digits)
export const dniSchema = z
  .string()
  .regex(/^[0-9]{7,8}$/, "DNI debe tener 7 u 8 dígitos numéricos");

// Email validation
export const emailSchema = z.string().email("Email inválido");

// Password validation
export const passwordSchema = z
  .string()
  .min(6, "La contraseña debe tener al menos 6 caracteres");

// Phone validation - Argentine format
export const phoneSchema = z
  .string()
  .regex(/^[0-9]{10,11}$/, "Teléfono debe tener 10 u 11 dígitos");

// Patent validation - Argentine format
export const patentSchema = z
  .string()
  .regex(
    /^[A-Z]{3}[0-9]{3}$|^[A-Z]{2}[0-9]{3}[A-Z]{2}$/,
    "Patente inválida (ej: ABC123 o AB123CD)",
  );

// Login form schema
export const loginSchema = z.object({
  dni: dniSchema,
  password: passwordSchema,
});

// Registration form schema
export const registrationSchema = z
  .object({
    name: z.string().min(2, "Nombre debe tener al menos 2 caracteres"),
    surname: z.string().min(2, "Apellido debe tener al menos 2 caracteres"),
    dni: dniSchema,
    email: emailSchema,
    phone: phoneSchema,
    password: passwordSchema,
    confirmPassword: passwordSchema,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

// Vehicle form schema
export const vehicleSchema = z.object({
  patent: patentSchema,
  type: z.enum(["car", "motorcycle"]),
  description: z.string().optional(),
});

export type LoginForm = z.infer<typeof loginSchema>;
export type RegistrationForm = z.infer<typeof registrationSchema>;
export type VehicleForm = z.infer<typeof vehicleSchema>;
