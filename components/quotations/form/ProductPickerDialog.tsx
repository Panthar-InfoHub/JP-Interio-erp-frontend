"use client";

import { useDeferredValue, useState } from "react";

import { PickerDialog } from "@/components/quotations/form/PickerList";
import { useQuotationProductSearch } from "@/hooks/quotations/useQuotations";
import type { Product } from "@/lib/api/catalog.api";
import { formatRupees } from "@/lib/format/number";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPick: (product: Product) => void;
}

/** Add a catalog product to a quotation (switched-on products). */
export function ProductPickerDialog({ open, onOpenChange, onPick }: Props) {
  const [search, setSearch] = useState("");
  const products = useQuotationProductSearch(useDeferredValue(search));
  return (
    <PickerDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Add a product"
      placeholder="Search SKU or name"
      search={search}
      onSearch={setSearch}
      query={products}
      emptyText="No switched-on product matches."
      getKey={(product) => product.id}
      onPick={onPick}
    >
      {(product) => (
        <>
          {/* Public R2 photo; a plain lazy <img> keeps the list light. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.imageUrl}
            alt=""
            loading="lazy"
            decoding="async"
            className="size-10 shrink-0 rounded-md bg-muted object-cover"
          />
          <span className="grid min-w-0 flex-1 gap-0.5">
            <span className="font-semibold wrap-break-word">{product.name}</span>
            <span className="text-xs wrap-break-word text-muted-foreground">
              {[product.sku, product.brand.name, product.thickness, product.size, product.grade]
                .filter(Boolean)
                .join(" · ")}
            </span>
          </span>
          <span className="shrink-0 tabular-nums">{formatRupees(product.mrp)}</span>
        </>
      )}
    </PickerDialog>
  );
}
