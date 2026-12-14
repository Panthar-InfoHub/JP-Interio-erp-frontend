/**
 * A small CSV reader and writer for the panel (F15, DEC-345: no extra package).
 * Reads what spreadsheet apps save: commas inside "quoted" cells, "" for a quote inside a
 * quoted cell, line breaks inside quotes, CRLF / LF line ends and a leading BOM.
 */

/** The text of a CSV file → rows of cells (each row as long as it was written). */
export function parseCsv(input: string): string[][] {
  const text = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          quoted = false;
        }
      } else {
        cell += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  if (cell !== "" || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

/**
 * One cell for a CSV the person downloads. Quoted when needed; a cell starting with
 * = + - @ gets a leading ' so a spreadsheet app never runs it as a formula.
 */
function toCell(value: string | number | null | undefined): string {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Rows → CSV text (CRLF line ends, as spreadsheet apps expect). */
export function toCsv(rows: (string | number | null | undefined)[][]): string {
  return rows.map((row) => row.map(toCell).join(",")).join("\r\n") + "\r\n";
}

/** Hands a CSV made in the browser to the browser to save. */
export function saveCsv(fileName: string, text: string): void {
  // A BOM so Excel opens the file as UTF-8 (names with ₹ or Hindi letters).
  const blob = new Blob(["﻿", text], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
