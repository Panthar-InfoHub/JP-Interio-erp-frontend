"use client";

import { PackagePlus, Plus, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { Controller, useFieldArray, useWatch, type UseFormReturn } from "react-hook-form";

import { FilterSelect } from "@/components/common/FilterSelect";
import { ProductPickerDialog } from "@/components/quotations/form/ProductPickerDialog";
import { QuotationTotals } from "@/components/quotations/QuotationTotals";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { Product } from "@/lib/api/catalog.api";
import { formatRupees } from "@/lib/format/number";
import { UNIT_LABELS } from "@/lib/labels/quotation";
import {
  emptyItem,
  MAX_ITEMS,
  shortNumber,
  type ItemValues,
  type QuotationFormValues,
} from "@/lib/quotations/quotationForm";
import { previewQuotation } from "@/lib/quotations/quotationMath";

function itemFromProduct(product: Product): ItemValues {
  const details = [product.thickness, product.size, product.grade].filter(Boolean).join(", ");
  return {
    ...emptyItem(),
    productId: product.id,
    sku: product.sku,
    description: details ? `${product.name} (${details})` : product.name,
    hsnCode: product.hsnCode ?? "",
    rate: shortNumber(product.mrp),
    gstPercent: product.gstPercent ? shortNumber(product.gstPercent) : "",
  };
}

interface QuotationItemsFieldProps {
  form: UseFormReturn<QuotationFormValues>;
  companyState: string;
}

/**
 * The quotation's lines (catalog products and custom ones) with live totals. The totals are a
 * preview; the server works them out again when the draft is saved (R4).
 */
export function QuotationItemsField({ form, companyState }: QuotationItemsFieldProps) {
  const uid = useId();
  const [picking, setPicking] = useState(false);
  const lines = useFieldArray({ control: form.control, name: "items" });
  const items = useWatch({ control: form.control, name: "items" });
  const state = useWatch({ control: form.control, name: "state" });
  const sameState = state === "" || state === companyState;
  const preview = previewQuotation(items, sameState);
  const errors = form.formState.errors.items;
  const listError = errors?.root?.message ?? errors?.message;
  const full = lines.fields.length >= MAX_ITEMS;

  const add = (item: ItemValues) => {
    lines.append(item, { shouldFocus: false });
    form.clearErrors("items");
  };

  const box = (
    index: number,
    name: "hsnCode" | "quantity" | "rate" | "discountPercent" | "gstPercent",
    label: string,
  ) => {
    const error = errors?.[index]?.[name];
    const id = `${uid}-${index}-${name}`;
    return (
      <Field data-invalid={Boolean(error)} className="gap-1.5">
        <FieldLabel htmlFor={id} className="text-xs">
          {label}
        </FieldLabel>
        <Input
          id={id}
          inputMode={name === "hsnCode" ? "numeric" : "decimal"}
          autoComplete="off"
          aria-invalid={Boolean(error)}
          {...form.register(`items.${index}.${name}`)}
        />
        <FieldError errors={[error]} />
      </Field>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Items</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {lines.fields.length === 0 ? (
          <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
            No items yet. Add a product from the catalog, or a custom item.
          </p>
        ) : (
          <ol className="flex flex-col gap-3">
            {lines.fields.map((line, index) => {
              const errorsHere = errors?.[index];
              const total = preview.lines[index];
              return (
                <li key={line.id} className="flex flex-col gap-3 rounded-lg border p-3">
                  <div className="flex items-start gap-2">
                    <Field
                      data-invalid={Boolean(errorsHere?.description)}
                      className="min-w-0 flex-1 gap-1.5"
                    >
                      <FieldLabel htmlFor={`${uid}-${index}-description`} className="text-xs">
                        {index + 1}. Item{line.sku ? ` · ${line.sku}` : " · custom"}
                      </FieldLabel>
                      <Input
                        id={`${uid}-${index}-description`}
                        autoComplete="off"
                        aria-invalid={Boolean(errorsHere?.description)}
                        {...form.register(`items.${index}.description`)}
                      />
                      <FieldError errors={[errorsHere?.description, errorsHere?.productId]} />
                    </Field>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="mt-5"
                      aria-label={`Remove item ${index + 1}`}
                      onClick={() => lines.remove(index)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                    {box(index, "quantity", "Quantity")}
                    <Field data-invalid={Boolean(errorsHere?.unit)} className="gap-1.5">
                      <FieldLabel className="text-xs">Unit</FieldLabel>
                      <Controller
                        control={form.control}
                        name={`items.${index}.unit`}
                        render={({ field }) => (
                          <FilterSelect
                            label={`Unit of item ${index + 1}`}
                            value={field.value || null}
                            onChange={(value) => field.onChange(value ?? "")}
                            options={UNIT_LABELS}
                            allLabel="Choose"
                            className="w-full"
                          />
                        )}
                      />
                      <FieldError errors={[errorsHere?.unit]} />
                    </Field>
                    {box(index, "rate", "Rate (₹)")}
                    {box(index, "discountPercent", "Discount %")}
                    {box(index, "gstPercent", "GST %")}
                    {box(index, "hsnCode", "HSN (optional)")}
                  </div>
                  <p className="text-right text-sm text-muted-foreground tabular-nums">
                    {formatRupees(total?.taxable)} + GST ={" "}
                    <span className="font-semibold text-foreground">
                      {formatRupees(total?.total)}
                    </span>
                  </p>
                </li>
              );
            })}
          </ol>
        )}

        {listError ? <FieldError errors={[{ message: listError }]} /> : null}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={full} onClick={() => setPicking(true)}>
            <PackagePlus data-icon="inline-start" />
            Add from catalog
          </Button>
          <Button type="button" variant="outline" disabled={full} onClick={() => add(emptyItem())}>
            <Plus data-icon="inline-start" />
            Add custom item
          </Button>
        </div>

        {lines.fields.length > 0 ? (
          <QuotationTotals sameState={sameState} totals={preview} className="border-t pt-4" />
        ) : null}
      </CardContent>

      {picking ? (
        <ProductPickerDialog
          open
          onOpenChange={setPicking}
          onPick={(product) => {
            add(itemFromProduct(product));
            setPicking(false);
          }}
        />
      ) : null}
    </Card>
  );
}
