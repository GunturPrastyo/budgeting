"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { deleteBucketAction } from "@/actions/bucket.actions";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { notifyResult } from "@/lib/notify";

type BucketDeleteButtonProps = {
  bucketId: string;
  bucketName: string;
  expenseCount: number;
  redirectAfterDelete?: boolean;
  variant?: "icon" | "outline";
};

export function BucketDeleteButton({
  bucketId,
  bucketName,
  expenseCount,
  redirectAfterDelete = false,
  variant = "outline",
}: BucketDeleteButtonProps) {
  const router = useRouter();
  const [isDeleting, startTransition] = React.useTransition();
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const handleDelete = () => {
    setErrorMsg(null);
    startTransition(async () => {
      const res = notifyResult(await deleteBucketAction(bucketId));
      if (!res.success) {
        setErrorMsg(res.message ?? "Gagal menghapus pos.");
        return;
      }

      if (redirectAfterDelete) {
        const periodId = res.data?.periodId;
        router.push(
          periodId
            ? `/buckets?periodId=${encodeURIComponent(periodId)}`
            : "/buckets"
        );
      }
    });
  };

  return (
    <div className="inline-flex flex-col items-end">
      <AlertDialog>
        <AlertDialogTrigger asChild>
          {variant === "icon" ? (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              aria-label={`Hapus pos ${bucketName}`}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 rounded-xl border-rose-200 bg-rose-50/70 text-rose-600 hover:bg-rose-100 hover:text-rose-700"
              disabled={isDeleting}
            >
              {isDeleting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
              <span>Hapus</span>
            </Button>
          )}
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Hapus pos &ldquo;{bucketName}&rdquo;?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {expenseCount > 0
                ? `Pos ini memiliki ${expenseCount} catatan pengeluaran yang juga akan terhapus permanen.`
                : "Pos anggaran ini akan dihapus permanen dari periode berjalan."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-rose-600 text-white hover:bg-rose-700"
            >
              Hapus Pos
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {errorMsg && <p className="mt-1 text-xs text-rose-600">{errorMsg}</p>}
    </div>
  );
}
