"use client";

import { ExternalLink, FileText, Paperclip, Trash2 } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { acceptFor, UPLOAD_RULES, type UploadPurpose } from "@/config/uploads";
import { useFileUpload } from "@/hooks/files/useFileUpload";
import { checkFile } from "@/lib/files/upload";
import { errorMessage } from "@/lib/forms/serverErrors";

function isPdf(url: string): boolean {
  return /\.pdf(\?|#|$)/i.test(url);
}

interface FileUploadFieldProps {
  /** Upload purpose: its file types and size limit (config/uploads.ts). */
  purpose: UploadPurpose;
  label: string;
  /** The file's public link, or null for none. */
  value: string | null;
  onChange: (url: string | null) => void;
  /** True while a file is uploading: the form must wait (DEC-254). */
  onBusyChange: (busy: boolean) => void;
  /** A message from the form (e.g. "Upload the PAN photo"). */
  error?: string;
  description?: string;
  disabled?: boolean;
}

/**
 * One file for a form, uploaded as soon as it is picked (like the payout proof, DEC-254):
 * a progress bar, then a small preview (or the PDF link) with Remove. Generic version of
 * ProofFileField, used when adding a partner (F14: GST certificate, PAN and Aadhaar).
 */
export function FileUploadField({
  purpose,
  label,
  value,
  onChange,
  onBusyChange,
  error,
  description,
  disabled,
}: FileUploadFieldProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const upload = useFileUpload(purpose);
  const [problem, setProblem] = useState<string | null>(null);
  const busy = upload.isPending;
  const rule = UPLOAD_RULES[purpose];
  const shown = problem ?? error ?? null;

  useEffect(() => {
    onBusyChange(busy);
  }, [busy, onBusyChange]);

  const pick = (file: File | undefined) => {
    if (!file) return;
    const fileProblem = checkFile(purpose, file);
    if (fileProblem) {
      setProblem(fileProblem);
      return;
    }
    setProblem(null);
    upload.mutate(file, {
      onSuccess: (url) => onChange(url),
      onError: (uploadError) => setProblem(errorMessage(uploadError)),
    });
  };

  return (
    <Field data-invalid={Boolean(shown)}>
      <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={acceptFor(purpose)}
        className="sr-only"
        disabled={disabled || busy}
        onChange={(event) => {
          pick(event.target.files?.[0]);
          // Let the same file be picked again after Remove.
          event.target.value = "";
        }}
      />

      {busy ? (
        <div className="flex flex-col gap-1.5" aria-live="polite">
          <div
            className="h-2 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label={`Uploading: ${label}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={upload.progress}
          >
            <div
              className="h-full bg-primary transition-[width]"
              style={{ width: `${upload.progress}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground">Uploading… {upload.progress}%</p>
        </div>
      ) : value ? (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border p-2">
          {isPdf(value) ? (
            <a
              href={value}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              <FileText className="size-4" aria-hidden />
              PDF file <ExternalLink className="size-3.5" aria-hidden />
            </a>
          ) : (
            <a href={value} target="_blank" rel="noopener noreferrer" aria-label={`Open: ${label}`}>
              {/* Public R2 photo; a plain lazy <img> keeps it simple. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={value}
                alt={label}
                decoding="async"
                className="h-16 w-24 rounded-md border bg-muted object-cover"
              />
            </a>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="ml-auto"
            disabled={disabled}
            onClick={() => {
              setProblem(null);
              onChange(null);
            }}
          >
            <Trash2 data-icon="inline-start" />
            Remove
          </Button>
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          className="self-start"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          <Paperclip data-icon="inline-start" />
          Choose file
        </Button>
      )}

      <FieldDescription>
        {description ??
          `${rule.typesLabel}, up to ${Math.round(rule.maxBytes / 1024 / 1024)} MB.`}
      </FieldDescription>
      <FieldError errors={shown ? [{ message: shown }] : []} />
    </Field>
  );
}
