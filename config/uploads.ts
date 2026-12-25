/**
 * Upload purposes the web console uses, with the server's limits
 * (backend/src/config/uploads.ts, docs/api/uploads.openapi.yaml). Checked here first so
 * the person gets a clear message before anything is sent; the server checks again.
 */
export type UploadPurpose =
  "product_image" | "payout_proof" | "task_photo" | "kyc" | "company_logo";

export type UploadContentType =
  "application/pdf" | "image/jpeg" | "image/png" | "image/webp" | "image/heic" | "image/heif";

const FIVE_MB = 5 * 1024 * 1024;
const TEN_MB = 10 * 1024 * 1024;

export const UPLOAD_RULES: Record<
  UploadPurpose,
  { types: readonly UploadContentType[]; maxBytes: number; typesLabel: string }
> = {
  product_image: {
    types: ["image/jpeg", "image/png", "image/webp"],
    maxBytes: FIVE_MB,
    typesLabel: "JPG, PNG or WebP",
  },
  payout_proof: {
    types: ["application/pdf", "image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"],
    maxBytes: FIVE_MB,
    typesLabel: "PDF, JPG, PNG, WebP or HEIC",
  },
  task_photo: {
    types: ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"],
    maxBytes: FIVE_MB,
    typesLabel: "JPG, PNG, WebP or HEIC",
  },
  /** PAN / Aadhaar photos and the GST certificate, when adding a partner (F14, DEC-341). */
  kyc: {
    types: ["application/pdf", "image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"],
    maxBytes: TEN_MB,
    typesLabel: "PDF, JPG, PNG, WebP or HEIC",
  },
  /** JP Interio's logo on quotation PDFs (F17, DEC-352). */
  company_logo: {
    types: ["image/jpeg", "image/png"],
    maxBytes: 2 * 1024 * 1024,
    typesLabel: "JPG or PNG",
  },
};

/** For `<input type="file" accept=…>`. */
export function acceptFor(purpose: UploadPurpose): string {
  return UPLOAD_RULES[purpose].types.join(",");
}
