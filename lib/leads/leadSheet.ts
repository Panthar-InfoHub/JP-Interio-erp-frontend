import { parseCsv, toCsv } from "@/lib/files/csv";
import type { LeadImportProblem, LeadSheetRow } from "@/types/lead";

/**
 * Reading the sales team's sheet in the browser (F15, DEC-345). The columns are found by the
 * sheet's header names; the title rows above the header are skipped; rows with no name,
 * salesperson or phone are dropped (the server ignores them anyway). Every other row is sent
 * as written: the server checks each one and reports the problems.
 */

export const MAX_SHEET_ROWS = 2000;
export const MAX_SHEET_BYTES = 2 * 1024 * 1024;

/** The columns the sheet must have, by the names in its header row. */
const COLUMNS = {
  serialNo: { header: "Serial No", required: false },
  date: { header: "Date", required: true },
  name: { header: "Dealer / Distributor Name", required: true },
  salesperson: { header: "Person Name", required: true },
  phone: { header: "Contact Number", required: true },
} as const;
type ColumnKey = keyof typeof COLUMNS;

/** "  Dealer /Distributor  Name " and "dealer / distributor name" match: case, spaces, a final "." don't matter. */
const key = (value: string) => value.toLowerCase().replace(/\s+/g, "").replace(/\.$/, "");

export interface LeadSheet {
  /** The rows to send (with their line numbers in the file). */
  rows: LeadSheetRow[];
  /** Rows with no name, salesperson or phone. */
  ignored: number;
  /** The line the header was found on. */
  headerLine: number;
}

/** Reads the CSV text; returns the rows, or why the file can't be used. */
export function readLeadSheet(text: string): { sheet: LeadSheet } | { problem: string } {
  const lines = parseCsv(text);

  const wanted = Object.entries(COLUMNS) as [ColumnKey, (typeof COLUMNS)[ColumnKey]][];
  const headerIndex = lines.findIndex((cells) => {
    const names = new Set(cells.map(key));
    return wanted
      .filter(([, column]) => column.required)
      .every(([, c]) => names.has(key(c.header)));
  });

  if (headerIndex === -1) {
    // The row holding the most of the required names: if it has at least two, say which
    // columns it misses; otherwise there is no header row at all.
    const required = wanted.filter(([, column]) => column.required).map(([, c]) => c.header);
    let best: string[] = [];
    for (const cells of lines) {
      const names = new Set(cells.map(key));
      const found = required.filter((header) => names.has(key(header)));
      if (found.length > best.length) best = found;
    }
    const expected = "Serial No., Date, Dealer / Distributor Name, Person Name, Contact Number";
    if (best.length >= 2) {
      const missing = required.filter((header) => !best.includes(header));
      return {
        problem: `Column ${missing.map((header) => `"${header}"`).join(", ")} not found. The header row must have: ${expected}.`,
      };
    }
    return { problem: `No header row found. The sheet needs a row with: ${expected}.` };
  }

  const header = lines[headerIndex]!.map(key);
  const index = Object.fromEntries(
    wanted.map(([name, column]) => [name, header.indexOf(key(column.header))]),
  ) as Record<ColumnKey, number>;
  const cellOf = (cells: string[], name: ColumnKey) =>
    index[name] >= 0 ? (cells[index[name]] ?? "").trim() : "";

  const rows: LeadSheetRow[] = [];
  let ignored = 0;
  lines.slice(headerIndex + 1).forEach((cells, offset) => {
    const row: LeadSheetRow = {
      // Line numbers as a spreadsheet app shows them (1 = the first line of the file).
      row: headerIndex + 2 + offset,
      serialNo: cellOf(cells, "serialNo") || undefined,
      date: cellOf(cells, "date"),
      name: cellOf(cells, "name"),
      salesperson: cellOf(cells, "salesperson"),
      phone: cellOf(cells, "phone"),
    };
    if (!row.name && !row.salesperson && !row.phone) ignored += 1;
    else rows.push(row);
  });

  if (rows.length === 0)
    return { problem: "The sheet has no rows with a name, salesperson or phone." };
  if (rows.length > MAX_SHEET_ROWS) {
    return {
      problem: `The sheet has ${rows.length} rows; at most ${MAX_SHEET_ROWS} can be uploaded at once. Split it into smaller files.`,
    };
  }
  return { sheet: { rows, ignored, headerLine: headerIndex + 1 } };
}

/** The problem rows as a CSV to fix and upload again (the sheet's columns + Problem). */
export function problemRowsCsv(problems: LeadImportProblem[]): string {
  return toCsv([
    [
      "Serial No.",
      "Date",
      "Dealer / Distributor Name",
      "Person Name",
      "Contact Number",
      "Problem",
      "Line in the uploaded file",
    ],
    ...problems.map((problem) => [
      problem.serialNo,
      problem.date,
      problem.name,
      problem.salesperson,
      problem.phone,
      problem.message,
      problem.row,
    ]),
  ]);
}
