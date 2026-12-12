"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type FilterBucketOption = {
  id: string;
  name: string;
  color: string;
};

type TransactionFiltersProps = {
  periodId: string;
  buckets: FilterBucketOption[];
  selectedBucketId?: string;
  initialQuery?: string;
};

export function TransactionFilters({
  periodId,
  buckets,
  selectedBucketId,
  initialQuery = "",
}: TransactionFiltersProps) {
  const router = useRouter();
  const [query, setQuery] = React.useState(initialQuery);

  const navigateWithFilters = (nextBucketId?: string, nextQuery?: string) => {
    const params = new URLSearchParams();
    params.set("periodId", periodId);
    if (nextBucketId) params.set("bucketId", nextBucketId);
    if (nextQuery && nextQuery.trim()) params.set("q", nextQuery.trim());
    router.push(`/transactions?${params.toString()}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateWithFilters(selectedBucketId, query);
  };

  return (
    <div className="space-y-3">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari mutasi (misal: ayam geprek)..."
            className="h-10 rounded-xl border-slate-200 bg-white pr-8 pl-9 text-sm text-slate-900 placeholder:text-slate-400"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                navigateWithFilters(selectedBucketId, "");
              }}
              aria-label="Hapus pencarian"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <Button
          type="submit"
          variant="outline"
          size="sm"
          className="h-10 rounded-xl border-slate-200 bg-white px-4 text-slate-700 hover:bg-slate-50"
        >
          Cari
        </Button>
      </form>

      {buckets.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => navigateWithFilters(undefined, query)}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              !selectedBucketId
                ? "border-[#0b1120] bg-[#0b1120] font-semibold text-white"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            Semua Kantong
          </button>

          {buckets.map((bucket) => {
            const active = selectedBucketId === bucket.id;
            return (
              <button
                key={bucket.id}
                type="button"
                onClick={() => navigateWithFilters(bucket.id, query)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-[#0b1120] bg-[#0b1120] font-semibold text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: bucket.color }}
                />
                <span>{bucket.name}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
