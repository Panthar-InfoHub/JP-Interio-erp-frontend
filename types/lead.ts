/**
 * Sales leads (docs/api/leads.openapi.yaml 0.2.0; backend Module 19, DEC-343 – DEC-345).
 * Written from the generated `types/api/leads.ts` with the exact optional / nullable fields of
 * the backend's replies (lead.service.ts, leadImport.service.ts).
 */

export type LeadStatus = "new" | "contacted" | "interested" | "not_interested" | "converted";
/** The statuses staff may pick; Converted only comes from Convert (DEC-344). */
export type HandLeadStatus = Exclude<LeadStatus, "converted">;
export type LeadSource = "upload" | "manual";

interface PersonRef {
  id: string;
  name: string | null;
}

/** One row of `GET /leads`. Days are "YYYY-MM-DD" (India), times UTC. */
export interface LeadRow {
  id: string;
  /** "91" + 10 digits. */
  phone: string;
  name: string;
  status: LeadStatus;
  visitCount: number;
  firstVisitOn: string | null;
  lastVisitOn: string | null;
  lastSalesperson: string | null;
  archived: boolean;
  archivedAt: string | null;
  createdAt: string;
  /** The phone already belongs to a partner or staff member ("Already a partner" badge). */
  knownAs: { kind: "partner" | "staff"; id: string; name: string | null } | null;
  conversion:
    | {
        state: "converting";
        partnerId: string;
        partnerName: string | null;
        /** Only they can continue Add partner (DEC-345). */
        startedBy: PersonRef | null;
        startedAt: string;
      }
    | { state: "converted"; partnerId: string; partnerName: string | null }
    | null;
}

export interface LeadVisit {
  id: string;
  visitedOn: string;
  salesperson: string;
  nameAsWritten: string;
  note: string | null;
  source: LeadSource;
  rowNumber: number | null;
  importId: string | null;
  createdAt: string;
  createdBy: PersonRef;
}

export interface LeadStatusChange {
  id: string;
  fromStatus: LeadStatus | null;
  toStatus: LeadStatus;
  note: string | null;
  createdAt: string;
  actor: PersonRef;
}

/** `GET /leads/{id}` and the reply of every change. */
export interface Lead extends LeadRow {
  note: string | null;
  visits: LeadVisit[];
  statusHistory: LeadStatusChange[];
}

export interface CreateLeadInput {
  phone: string;
  name: string;
  visitedOn: string;
  salesperson: string;
  note?: string;
}

export interface UpdateLeadInput {
  name?: string;
  /** "" clears it. */
  note?: string;
}

export interface AddVisitInput {
  visitedOn: string;
  salesperson: string;
  note?: string;
}

export interface SetStatusInput {
  status: HandLeadStatus;
  note?: string;
}

/** One row of the upload, as read from the CSV (lib/leads/leadSheet.ts). */
export interface LeadSheetRow {
  row: number;
  serialNo?: string;
  date: string;
  name: string;
  salesperson: string;
  phone: string;
}

/** A row the upload did not take. The values are missing on uploads made before 0.2.0. */
export interface LeadImportProblem {
  row: number;
  serialNo: string | null;
  message: string;
  date?: string;
  name?: string;
  salesperson?: string;
  phone?: string;
}

/** One row of `GET /leads/imports`. */
export interface LeadImportRow {
  id: string;
  fileName: string;
  rowsReceived: number;
  leadsAdded: number;
  visitsAdded: number;
  /** Already recorded, or twice in the file. */
  rowsSkipped: number;
  rowsWithProblems: number;
  createdAt: string;
  uploadedBy: PersonRef;
}

/** `GET /leads/imports/{id}`, and the upload's reply (+ `rowsIgnored`). */
export interface LeadImport extends LeadImportRow {
  problems: LeadImportProblem[];
  rowsIgnored?: number;
}
