"use client";

import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { saveCsv } from "@/lib/files/csv";
import { problemRowsCsv } from "@/lib/leads/leadSheet";
import type { LeadImportProblem } from "@/types/lead";

interface ImportProblemsTableProps {
  problems: LeadImportProblem[];
  /** The uploaded file's name, for the download's name. */
  fileName: string;
}

/**
 * The rows an upload did not take, and "Download problem rows" (F15, DEC-345): a CSV with
 * the sheet's columns + Problem, to fix and upload again.
 */
export function ImportProblemsTable({ problems, fileName }: ImportProblemsTableProps) {
  if (problems.length === 0) return null;
  const download = () =>
    saveCsv(`${fileName.replace(/\.csv$/i, "")} - problem rows.csv`, problemRowsCsv(problems));

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold">
          {problems.length === 1 ? "1 row was not taken" : `${problems.length} rows were not taken`}
        </p>
        <Button type="button" variant="outline" size="sm" onClick={download}>
          <Download data-icon="inline-start" />
          Download problem rows
        </Button>
      </div>
      <div className="max-h-72 overflow-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Line</TableHead>
              <TableHead>Serial</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Mobile</TableHead>
              <TableHead>Problem</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {problems.map((problem) => (
              <TableRow key={problem.row}>
                <TableCell className="tabular-nums">{problem.row}</TableCell>
                <TableCell>{problem.serialNo ?? "—"}</TableCell>
                <TableCell className="max-w-56 wrap-break-word">{problem.name || "—"}</TableCell>
                <TableCell className="whitespace-nowrap">{problem.phone || "—"}</TableCell>
                <TableCell className="text-destructive">{problem.message}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
