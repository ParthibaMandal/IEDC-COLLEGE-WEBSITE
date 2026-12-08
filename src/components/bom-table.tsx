"use client";

import { Check, Copy } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { BomCategory, BomItem } from "@/types/project";

export function BomTable({ items }: { items: BomItem[] }) {
  const [selectedCategory, setSelectedCategory] = useState<BomCategory | "All">(
    "All"
  );
  const [copiedPart, setCopiedPart] = useState<string | null>(null);
  const pillId = useId();

  const categories = Array.from(new Set(items.map((item) => item.category)));
  const visibleItems =
    selectedCategory === "All"
      ? items
      : items.filter((item) => item.category === selectedCategory);

  async function copyPartNumber(partNumber: string) {
    try {
      await navigator.clipboard.writeText(partNumber);
      setCopiedPart(partNumber);
      setTimeout(() => {
        setCopiedPart((current) => (current === partNumber ? null : current));
      }, 1500);
    } catch {
      // Clipboard may be blocked in restricted browser contexts
    }
  }

  return (
    <div className="flex flex-col gap-4 rounded-md border border-border bg-card p-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-heading text-xl font-semibold text-foreground">
            Bill of Materials (BOM)
          </h2>
          <p className="text-xs text-muted-foreground">
            Key electronic and mechanical components used in this revision.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["All", ...categories] as (BomCategory | "All")[]).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "relative rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors",
                  active
                    ? "border-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={pillId}
                    transition={{ type: "spring", bounce: 0.18, duration: 0.28 }}
                    className="absolute inset-0 bg-primary"
                  />
                )}
                <span className="relative z-10">
                  {cat === "All" ? `All (${items.length})` : cat}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Component</TableHead>
            <TableHead>Part Number</TableHead>
            <TableHead>Category</TableHead>
            <TableHead className="text-right">Qty</TableHead>
            <TableHead className="hidden md:table-cell">Notes</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visibleItems.map((item) => {
            const isCopied = copiedPart === item.partNumber;
            return (
              <TableRow key={`${item.partNumber}-${item.partName}`}>
                <TableCell className="font-medium text-foreground">
                  {item.partName}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5">
                    <code className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                      {item.partNumber}
                    </code>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => copyPartNumber(item.partNumber)}
                      aria-label={`Copy part number ${item.partNumber}`}
                    >
                      <AnimatePresence mode="wait">
                        {isCopied ? (
                          <motion.span
                            key="copied"
                            initial={{ scale: 0.7, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.7, opacity: 0 }}
                            transition={{ duration: 0.14 }}
                          >
                            <Check className="size-3 text-primary" />
                          </motion.span>
                        ) : (
                          <motion.span
                            key="copy"
                            initial={{ scale: 0.85, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.85, opacity: 0 }}
                            transition={{ duration: 0.14 }}
                          >
                            <Copy className="size-3 text-muted-foreground" />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </Button>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{item.category}</Badge>
                </TableCell>
                <TableCell className="text-right font-mono">
                  {item.quantity}
                </TableCell>
                <TableCell className="hidden text-xs text-muted-foreground md:table-cell">
                  {item.notes ?? "—"}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
