import { z } from "zod";

import { addDays, todayInIndia } from "@/lib/format/istDay";
import { toTenDigitMobile } from "@/lib/format/phone";
import type {
  CompanyDetails,
  QuotationCustomer,
  QuotationInput,
  QuotationUnit,
  QuotationVersion,
} from "@/types/quotation";

/** The quotation form's fields, limits and conversions (F17). Same limits as the server. */

export const MAX_ITEMS = 100;

const optional = (max: number) => z.string().trim().max(max, `At most ${max} characters`);
const number = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .regex(/^\d{1,10}(\.\d{1,2})?$/, "A number with at most 2 decimals")
    .refine((value) => Number(value) <= max, `At most ${max.toLocaleString("en-IN")}`);

export const pincodeField = z
  .string()
  .trim()
  .regex(/^([1-9]\d{5})?$/, "6 digits");
export const emailField = z.union([z.literal(""), z.email("Not a valid email")]);

export const quotationSchema = z.object({
  /** "" = another business. */
  partnerId: z.string(),
  businessName: z.string().trim().min(1, "Business name is required").max(150, "At most 150"),
  contactPerson: optional(100),
  phone: z
    .string()
    .trim()
    .refine((value) => toTenDigitMobile(value) !== null, "A 10-digit Indian mobile number"),
  email: emailField,
  gstNumber: optional(30),
  address: optional(500),
  city: optional(100),
  state: z.string().min(1, "Choose a state"),
  pincode: pincodeField,
  validUntil: z
    .string()
    .min(1, "Pick a day")
    .refine((day) => day >= todayInIndia(), "Today or later"),
  terms: optional(4000),
  items: z
    .array(
      z.object({
        productId: z.string(),
        sku: z.string(),
        description: z.string().trim().min(1, "Name is required").max(500, "At most 500"),
        hsnCode: z
          .string()
          .trim()
          .regex(/^(\d{4}|\d{6}|\d{8})?$/, "4, 6 or 8 digits"),
        quantity: number("Quantity", 1_000_000).refine((v) => Number(v) > 0, "More than 0"),
        unit: z.string().min(1, "Choose a unit"),
        rate: number("Rate", 10_000_000),
        discountPercent: z
          .string()
          .trim()
          .regex(/^(\d{1,3}(\.\d{1,2})?)?$/, "At most 2 decimals")
          .refine((value) => Number(value) <= 100, "At most 100"),
        gstPercent: number("GST %", 100),
      }),
    )
    .min(1, "Add at least one item")
    .max(MAX_ITEMS, `At most ${MAX_ITEMS} items`),
});
export type QuotationFormValues = z.infer<typeof quotationSchema>;
export type ItemValues = QuotationFormValues["items"][number];

export const CUSTOMER_FIELDS = [
  "businessName",
  "contactPerson",
  "phone",
  "email",
  "gstNumber",
  "address",
  "city",
  "state",
  "pincode",
] as const;

/** "18.00" → "18", "12.50" → "12.5": easier to read and edit. */
export const shortNumber = (value: string) => String(Number(value));

export const emptyItem = (): ItemValues => ({
  productId: "",
  sku: "",
  description: "",
  hsnCode: "",
  quantity: "1",
  unit: "sheet",
  rate: "",
  discountPercent: "",
  gstPercent: "",
});

/** A partner's or a business's details as form values (missing ones as ""). */
export function customerValues(customer: Partial<QuotationCustomer>) {
  return {
    businessName: customer.businessName ?? "",
    contactPerson: customer.contactPerson ?? "",
    phone: customer.phone?.slice(-10) ?? "",
    email: customer.email ?? "",
    gstNumber: customer.gstNumber ?? "",
    address: customer.address ?? "",
    city: customer.city ?? "",
    state: customer.state ?? "",
    pincode: customer.pincode ?? "",
  };
}

/** A new quotation: the company's standard terms and valid days. */
export function newValues(company: CompanyDetails): QuotationFormValues {
  return {
    partnerId: "",
    ...customerValues({}),
    validUntil: addDays(todayInIndia(), company.quotationValidDays),
    terms: company.quotationTerms ?? "",
    items: [],
  };
}

/** A saved version as form values (edit a draft, or Duplicate). */
export function versionValues(version: QuotationVersion, partnerId: string): QuotationFormValues {
  return {
    partnerId,
    ...customerValues(version),
    validUntil: version.validUntil,
    terms: version.terms ?? "",
    items: version.items.map((item) => ({
      productId: item.productId ?? "",
      sku: item.sku ?? "",
      description: item.description,
      hsnCode: item.hsnCode ?? "",
      quantity: shortNumber(item.quantity),
      unit: item.unit,
      rate: shortNumber(item.rate),
      discountPercent: Number(item.discountPercent) > 0 ? shortNumber(item.discountPercent) : "",
      gstPercent: shortNumber(item.gstPercent),
    })),
  };
}

export function toInput(values: QuotationFormValues): QuotationInput {
  const text = (value: string) => value.trim() || null;
  return {
    partnerId: values.partnerId || null,
    businessName: values.businessName.trim(),
    contactPerson: text(values.contactPerson),
    phone: values.phone.trim(),
    email: text(values.email),
    gstNumber: text(values.gstNumber),
    address: text(values.address),
    city: text(values.city),
    state: values.state,
    pincode: text(values.pincode),
    validUntil: values.validUntil,
    terms: text(values.terms),
    items: values.items.map((item) => ({
      productId: item.productId || null,
      description: item.description.trim(),
      hsnCode: text(item.hsnCode),
      quantity: item.quantity.trim(),
      unit: item.unit as QuotationUnit,
      rate: item.rate.trim(),
      discountPercent: item.discountPercent.trim() || "0",
      gstPercent: item.gstPercent.trim(),
    })),
  };
}
