"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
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
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [copiedPart, setCopiedPart] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("");

  const visibleRows =
    activeCategory === "All"
      ? bom
      : bom.filter((item) => item.category === activeCategory);

  async function handleCopy(partNumber: string) {
    try {
      await navigator.clipboard.writeText(partNumber);
      setCopiedPart(partNumber);
      setStatusMessage(`Copied part number ${partNumber} to clipboard.`);
      setTimeout(() => {
        setCopiedPart((current) => (current === partNumber ? null : current));
      }, 1200);
    } catch {
      // Ignore clipboard permission restrictions
    }
  }

  return (
    <Card className="border-border bg-card shadow-2xs">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <CardTitle className="text-xl font-semibold">
            Bill of Materials (BOM)
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            Key electronic and mechanical components used in this revision.
          </CardDescription>
        </div>

        <Tabs value={activeCategory} onValueChange={setActiveCategory}>
          <TabsList
            aria-label="Filter bill of materials by category"
            className="h-auto flex-wrap justify-start gap-1.5 bg-transparent p-0"
          >
            <TabsTrigger
              value="All"
              className="h-8 flex-none rounded-xs border border-border bg-card px-2.5 font-mono text-xs tabular-nums text-muted-foreground hover:border-input hover:text-foreground data-active:border-lab data-active:bg-lab data-active:text-white data-active:shadow-none"
            >
              All ({bom.length})
            </TabsTrigger>
            {categories.map((cat) => (
              <TabsTrigger
                key={cat}
                value={cat}
                className="h-8 flex-none rounded-xs border border-border bg-card px-2.5 font-mono text-xs text-muted-foreground hover:border-input hover:text-foreground data-active:border-lab data-active:bg-lab data-active:text-white data-active:shadow-none"
              >
                {cat}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </CardHeader>

      <CardContent>
        <span className="sr-only" aria-live="polite">
          {statusMessage}
        </span>
        <div className="overflow-x-auto rounded-md border border-border">
          <Table className="tabular-nums">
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
                    <TableCell className="font-medium text-foreground">
                      {item.partName}
                    </TableCell>
                    <TableCell>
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
                    <TableCell>
                      <Badge
                        variant="outline"
                        className="rounded-xs bg-card font-sans text-xs font-medium"
                      >
                        {item.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {item.quantity}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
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
