"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, Copy, FileSpreadsheet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { BomItem } from "@/types/project";

interface BomTableProps {
  bom: BomItem[];
}

export function BomTable({ bom }: BomTableProps) {
  const categories = Array.from(new Set(bom.map((b) => b.category)));
  const categoryCounts = bom.reduce<Record<string, number>>((acc, item) => {
    acc[item.category] = (acc[item.category] ?? 0) + 1;
    return acc;
  }, {});
  const totalUnits = bom.reduce((sum, item) => sum + item.quantity, 0);

  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [copiedPart, setCopiedPart] = useState<string | null>(null);
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const titleId = useId();

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (mdTimerRef.current) clearTimeout(mdTimerRef.current);
    };
  }, []);

  const visibleRows =
    activeCategory === "All"
      ? bom
      : bom.filter((item) => item.category === activeCategory);

  async function handleCopy(partNumber: string) {
    try {
      await navigator.clipboard.writeText(partNumber);
      setCopiedPart(partNumber);
      setStatusMessage(`Copied part number ${partNumber} to clipboard.`);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setCopiedPart((current) => (current === partNumber ? null : current));
      }, 1200);
    } catch {
      // Ignore clipboard permission restrictions
    }
  }

  async function handleCopyBomMarkdown() {
    const header = "| Component | Part Number | Category | Qty | Notes |";
    const divider = "| --- | --- | --- | ---: | --- |";
    const rows = visibleRows.map(
      (item) =>
        `| ${item.partName} | \`${item.partNumber}\` | ${item.category} | ${item.quantity} | ${item.notes || "—"} |`
    );
    const markdown = [header, divider, ...rows].join("\n");

    try {
      await navigator.clipboard.writeText(markdown);
      setCopiedMarkdown(true);
      setStatusMessage(
        `Copied ${visibleRows.length} BOM rows as Markdown table.`
      );
      if (mdTimerRef.current) clearTimeout(mdTimerRef.current);
      mdTimerRef.current = setTimeout(() => {
        setCopiedMarkdown(false);
      }, 1500);
    } catch {
      // Ignore clipboard permission restrictions
    }
  }

  return (
    <Card className="border-border bg-card shadow-2xs">
      <CardHeader className="flex flex-col gap-4 border-b border-border pb-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <CardTitle id={titleId} className="text-xl font-semibold">
                Bill of Materials (BOM)
              </CardTitle>
              <span className="font-mono text-xs tabular-nums text-lab">
                {bom.length} items · {totalUnits} units
              </span>
            </div>
            <CardDescription className="text-xs text-muted-foreground">
              Key electronic and mechanical components used in this revision.
            </CardDescription>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopyBomMarkdown}
            className="h-8 shrink-0 self-start bg-background text-xs shadow-2xs"
          >
            {copiedMarkdown ? (
              <Check data-icon="inline-start" className="text-lab" />
            ) : (
              <FileSpreadsheet data-icon="inline-start" />
            )}
            {copiedMarkdown ? "Copied Markdown" : "Copy BOM"}
          </Button>
        </div>

        <Tabs value={activeCategory} onValueChange={setActiveCategory}>
          <TabsList
            aria-label="Filter bill of materials by category"
            className="scroll-fade-inline h-auto w-full flex-nowrap justify-start gap-1.5 overflow-x-auto bg-transparent p-0 sm:flex-wrap"
          >
            <TabsTrigger
              value="All"
              className="h-8 flex-none rounded-sm border border-border bg-background px-2.5 font-mono text-xs tabular-nums text-muted-foreground hover:border-input hover:text-foreground data-active:border-lab data-active:bg-lab data-active:text-white data-active:shadow-none"
            >
              All ({bom.length})
            </TabsTrigger>
            {categories.map((cat) => (
              <TabsTrigger
                key={cat}
                value={cat}
                className="h-8 flex-none rounded-sm border border-border bg-background px-2.5 font-mono text-xs tabular-nums text-muted-foreground hover:border-input hover:text-foreground data-active:border-lab data-active:bg-lab data-active:text-white data-active:shadow-none"
              >
                {cat} ({categoryCounts[cat] ?? 0})
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </CardHeader>

      <CardContent className="pt-4">
        <span className="sr-only" aria-live="polite">
          {statusMessage}
        </span>
        <div
          tabIndex={0}
          role="region"
          aria-labelledby={titleId}
          className="bom-table-container scroll-fade-inline overflow-x-auto rounded-md border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Table className="bom-responsive-table tabular-nums">
            <TableHeader className="bg-background">
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-xs font-semibold text-muted-foreground">
                  Component
                </TableHead>
                <TableHead className="text-xs font-semibold text-muted-foreground">
                  Part Number
                </TableHead>
                <TableHead className="text-xs font-semibold text-muted-foreground">
                  Category
                </TableHead>
                <TableHead className="text-right text-xs font-semibold text-muted-foreground">
                  Qty
                </TableHead>
                <TableHead className="text-xs font-semibold text-muted-foreground">
                  Notes
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleRows.map((item) => {
                const isCopied = copiedPart === item.partNumber;
                return (
                  <TableRow
                    key={`${item.partNumber}-${item.partName}`}
                    className="hover:bg-muted/45"
                  >
                    <TableCell
                      data-label="Component"
                      className="font-medium text-foreground"
                    >
                      {item.partName}
                    </TableCell>
                    <TableCell
                      data-label="Part Number"
                      className="whitespace-nowrap"
                    >
                      <div className="inline-flex items-center gap-1.5">
                        <code className="rounded-xs bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                          {item.partNumber}
                        </code>
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-xs"
                                aria-label={
                                  isCopied
                                    ? `Copied ${item.partNumber}`
                                    : `Copy part number ${item.partNumber}`
                                }
                                onClick={() => handleCopy(item.partNumber)}
                              />
                            }
                          >
                            {isCopied ? (
                              <Check className="text-lab" />
                            ) : (
                              <Copy />
                            )}
                          </TooltipTrigger>
                          <TooltipContent>
                            {isCopied ? "Copied" : "Copy part number"}
                          </TooltipContent>
                        </Tooltip>
                      </div>
                    </TableCell>
                    <TableCell
                      data-label="Category"
                      className="whitespace-nowrap"
                    >
                      <Badge
                        variant="outline"
                        className="rounded-xs bg-card font-sans text-xs font-medium"
                      >
                        {item.category}
                      </Badge>
                    </TableCell>
                    <TableCell
                      data-label="Qty"
                      className="text-right font-mono whitespace-nowrap tabular-nums"
                    >
                      {item.quantity}
                    </TableCell>
                    <TableCell
                      data-label="Notes"
                      className="text-xs text-muted-foreground"
                    >
                      {item.notes || "—"}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
