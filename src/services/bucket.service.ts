import type { BucketType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  computeBucketMetrics,
  computePeriodDayStatus,
  type BucketMetrics,
  type PeriodDayStatus,
} from "@/lib/budget-math";
import {
  ServiceNotFoundError,
  ServiceValidationError,
  getCarryOverChain,
} from "@/services/period.service";

export type BucketDetailData = {
  bucket: BucketMetrics;
  period: {
    id: string;
    name: string;
    startDate: Date;
    endDate: Date;
    dayStatus: PeriodDayStatus;
    unallocatedIncome: number;
  };
  siblingBuckets: Array<{
    id: string;
    name: string;
    type: BucketType;
    color: string;
    allocatedAmount: number;
    remainingBalance: number;
  }>;
  expenses: Array<{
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
  }>;
};

export async function getBucketDetail(
  userId: string,
  bucketId: string
): Promise<BucketDetailData | null> {
  const bucket = await prisma.bucket.findFirst({
    where: {
      id: bucketId,
      period: { userId },
    },
    include: {
      expenses: {
        orderBy: [{ spentAt: "desc" }, { createdAt: "desc" }],
      },
      period: {
        include: {
          incomes: { select: { amount: true } },
          buckets: {
            include: {
              expenses: { select: { amount: true } },
            },
            orderBy: [{ type: "asc" }, { createdAt: "asc" }],
          },
        },
      },
    },
  });

  if (!bucket) {
    return null;
  }

  const dayStatus = computePeriodDayStatus(
    bucket.period.startDate,
    bucket.period.endDate
  );

  const carryChain = await getCarryOverChain(userId);
  const carryIn = carryChain[bucket.period.id] ?? null;
  const carryFor = (b: { systemKey: string | null }) =>
    b.systemKey === "SAVING" ? (carryIn?.savingAmount ?? 0) : 0;

  const metrics = computeBucketMetrics(
    {
      id: bucket.id,
      name: bucket.name,
      type: bucket.type,
      systemKey: bucket.systemKey,
      icon: bucket.icon,
      allocatedAmount: bucket.allocatedAmount,
      carryInAmount: carryFor(bucket),
      color: bucket.color,
    },
    bucket.expenses,
    dayStatus.remainingDays
  );

  const totalIncome =
    bucket.period.incomes.reduce((sum, item) => sum + item.amount, 0) +
    (carryIn?.total ?? 0);
  const totalAllocated = bucket.period.buckets.reduce(
    (sum, item) => sum + item.allocatedAmount + carryFor(item),
    0
  );

  const siblingBuckets = bucket.period.buckets.map((b) => {
    const spent = b.expenses.reduce((sum, e) => sum + e.amount, 0);
    return {
      id: b.id,
      name: b.name,
      type: b.type,
      color: b.color,
      allocatedAmount: b.allocatedAmount,
      remainingBalance: b.allocatedAmount + carryFor(b) - spent,
    };
  });

  return {
    bucket: metrics,
    period: {
      id: bucket.period.id,
      name: bucket.period.name,
      startDate: bucket.period.startDate,
      endDate: bucket.period.endDate,
      dayStatus,
      unallocatedIncome: totalIncome - totalAllocated,
    },
    siblingBuckets,
    expenses: bucket.expenses.map((expense) => ({
      id: expense.id,
      bucketId: expense.bucketId,
      description: expense.description,
      amount: expense.amount,
      spentAt: expense.spentAt,
      bucket: {
        id: bucket.id,
        name: bucket.name,
        color: bucket.color,
        type: bucket.type,
        icon: bucket.icon,
        systemKey: bucket.systemKey,
      },
    })),
  };
}

export async function createBucket(
  userId: string,
  input: {
    periodId: string;
    name: string;
    allocatedAmount: number;
    color: string;
    icon: string;
  }
) {
  const period = await prisma.period.findFirst({
    where: { id: input.periodId, userId },
    select: { id: true },
  });

  if (!period) {
    throw new ServiceNotFoundError("Periode tidak ditemukan.");
  }

  return prisma.bucket.create({
    data: {
      periodId: period.id,
      name: input.name.trim(),
      type: "SPENDING",
      systemKey: null,
      icon: input.icon || "wallet",
      allocatedAmount: input.allocatedAmount,
      color: input.color,
    },
  });
}

export async function updateBucket(
  userId: string,
  bucketId: string,
  input: {
    name: string;
    allocatedAmount: number;
    color: string;
    icon: string;
  }
) {
  const existing = await prisma.bucket.findFirst({
    where: {
      id: bucketId,
      period: { userId },
    },
    select: {
      id: true,
      periodId: true,
      name: true,
      systemKey: true,
      icon: true,
    },
  });

  if (!existing) {
    throw new ServiceNotFoundError("Pos anggaran tidak ditemukan.");
  }

  // System buckets keep their fixed systematics; DAILY_SPEND ("Uang Makan") can be renamed.
  const nextName =
    existing.systemKey === "SAVING" ? "Nabung" : input.name.trim();
  const nextIcon =
    existing.systemKey === "DAILY_SPEND"
      ? "utensils"
      : existing.systemKey === "SAVING"
        ? "piggy-bank"
        : input.icon || existing.icon || "wallet";

  return prisma.bucket.update({
    where: { id: existing.id },
    data: {
      name: nextName,
      allocatedAmount: input.allocatedAmount,
      color: input.color,
      icon: nextIcon,
    },
  });
}

export async function deleteBucket(userId: string, bucketId: string) {
  const existing = await prisma.bucket.findFirst({
    where: {
      id: bucketId,
      period: { userId },
    },
    select: { id: true, periodId: true, systemKey: true },
  });

  if (!existing) {
    throw new ServiceNotFoundError("Pos anggaran tidak ditemukan.");
  }

  if (existing.systemKey !== null) {
    throw new ServiceValidationError(
      "Pos bawaan (Uang Makan dan Nabung) bersifat tetap dan tidak dapat dihapus."
    );
  }

  await prisma.bucket.delete({
    where: { id: existing.id },
  });

  return { periodId: existing.periodId };
}
