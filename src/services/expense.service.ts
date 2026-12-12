import type { BucketType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { parseDateInputToUTCNoon } from "@/lib/format";
import { ServiceNotFoundError } from "@/services/period.service";

export type ExpenseListItem = {
  id: string;
  bucketId: string;
  description: string;
  amount: number;
  spentAt: Date;
  bucket: {
    id: string;
    name: string;
    color: string;
    type: BucketType;
    icon: string;
    systemKey: string | null;
  };
};

export async function listPeriodExpenses(
  userId: string,
  periodId: string,
  filters?: {
    bucketId?: string;
    query?: string;
  }
): Promise<ExpenseListItem[]> {
  const period = await prisma.period.findFirst({
    where: { id: periodId, userId },
    select: { id: true },
  });

  if (!period) {
    return [];
  }

  const trimmedQuery = filters?.query?.trim();

  const expenses = await prisma.expense.findMany({
    where: {
      bucket: {
        periodId: period.id,
        period: { userId },
      },
      ...(filters?.bucketId ? { bucketId: filters.bucketId } : {}),
      ...(trimmedQuery
        ? {
            description: {
              contains: trimmedQuery,
              mode: "insensitive",
            },
          }
        : {}),
    },
    include: {
      bucket: {
        select: {
          id: true,
          name: true,
          color: true,
          type: true,
          icon: true,
          systemKey: true,
        },
      },
    },
    orderBy: [{ spentAt: "desc" }, { createdAt: "desc" }],
  });

  return expenses.map((expense) => ({
    id: expense.id,
    bucketId: expense.bucketId,
    description: expense.description,
    amount: expense.amount,
    spentAt: expense.spentAt,
    bucket: expense.bucket,
  }));
}

export async function createExpense(
  userId: string,
  input: {
    bucketId: string;
    description: string;
    amount: number;
    spentAt: string;
  }
) {
  const bucket = await prisma.bucket.findFirst({
    where: {
      id: input.bucketId,
      period: { userId },
    },
    select: { id: true, periodId: true },
  });

  if (!bucket) {
    throw new ServiceNotFoundError("Pos anggaran tidak ditemukan.");
  }

  const expense = await prisma.expense.create({
    data: {
      bucketId: bucket.id,
      description: input.description.trim(),
      amount: input.amount,
      spentAt: parseDateInputToUTCNoon(input.spentAt),
    },
  });

  return { expense, periodId: bucket.periodId, bucketId: bucket.id };
}

export async function updateExpense(
  userId: string,
  expenseId: string,
  input: {
    bucketId: string;
    description: string;
    amount: number;
    spentAt: string;
  }
) {
  const existing = await prisma.expense.findFirst({
    where: {
      id: expenseId,
      bucket: {
        period: { userId },
      },
    },
    select: {
      id: true,
      bucketId: true,
      bucket: {
        select: { periodId: true },
      },
    },
  });

  if (!existing) {
    throw new ServiceNotFoundError("Pengeluaran tidak ditemukan.");
  }

  const targetBucket = await prisma.bucket.findFirst({
    where: {
      id: input.bucketId,
      periodId: existing.bucket.periodId,
      period: { userId },
    },
    select: { id: true, periodId: true },
  });

  if (!targetBucket) {
    throw new ServiceNotFoundError(
      "Pos anggaran tujuan tidak valid pada periode ini."
    );
  }

  const expense = await prisma.expense.update({
    where: { id: existing.id },
    data: {
      bucketId: targetBucket.id,
      description: input.description.trim(),
      amount: input.amount,
      spentAt: parseDateInputToUTCNoon(input.spentAt),
    },
  });

  return {
    expense,
    periodId: targetBucket.periodId,
    previousBucketId: existing.bucketId,
    bucketId: targetBucket.id,
  };
}

export async function deleteExpense(userId: string, expenseId: string) {
  const existing = await prisma.expense.findFirst({
    where: {
      id: expenseId,
      bucket: {
        period: { userId },
      },
    },
    select: {
      id: true,
      bucketId: true,
      bucket: {
        select: { periodId: true },
      },
    },
  });

  if (!existing) {
    throw new ServiceNotFoundError("Pengeluaran tidak ditemukan.");
  }

  await prisma.expense.delete({
    where: { id: existing.id },
  });

  return {
    periodId: existing.bucket.periodId,
    bucketId: existing.bucketId,
  };
}
