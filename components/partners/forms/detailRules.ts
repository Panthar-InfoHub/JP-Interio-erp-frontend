import { z } from "zod";

/**
 * A partner's details rules, the same limits as the server (backend onboarding.schema.ts,
 * partnerProfile.schema.ts). Shared by Partner 360's "Edit details" and the "Details" step
 * of adding a partner (F14).
 */
export const requiredText = (label: string, max: number) =>
  z.string().trim().min(1, `${label} is required`).max(max, `At most ${max} characters`);

export const optionalText = (max: number) =>
  z.string().trim().max(max, `At most ${max} characters`);

export const detailRules = {
  name: requiredText("Name", 100),
  email: z.union([z.literal(""), z.email("Enter a valid email address").max(255)]),
  address: requiredText("Address", 500),
  city: requiredText("City", 100),
  state: requiredText("State", 100),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/, "Pincode must be 6 digits"),
};
