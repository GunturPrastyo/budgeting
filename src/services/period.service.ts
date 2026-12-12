import type { BucketType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  computePeriodDayStatus,
  computePeriodSummary,
  isDailyFoodBucket,
  type PeriodSummary,
} from "@/lib/budget-math";
import { parseDateInputToUTCNoon } from "@/lib/format";

export class ServiceNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ServiceNotFoundError";
  }
}

export type PeriodBrief = {
  id: string;
  name: string;
  startDate: Date;
  endDate: Date;
};

export type PeriodListItem = PeriodBrief & {
  summary: PeriodSummary;
  incomeCount: number;
  bucketCount: number;
  expenseCount: number;
};

export type RecentExpenseItem = {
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
  };
};

export type PeriodDashboardData = {
  periods: PeriodBrief[];
  activePeriod: {
    id: string;
    name: string;
    startDate: Date;
    endDate: Date;
    incomes: Array<{
      id: string;
      periodId: string;
      title: string;
      amount: number;
      receivedAt: Date;
      notes: string | null;
    }>;
  } | null;
  summary: PeriodSummary | null;
  recentExpenses: RecentExpenseItem[];
  dailyFoodExpenses: Array<{
    amount: number;
    spentAtIso: string;
  }>;
};

export async function listUserPeriodsBrief(
  userId: string
): Promise<PeriodBrief[]> {
  return prisma.period.findMany({
    where: { userId },
    select: {
      id: true,
      name: true,
      startDate: true,
      endDate: true,
    },
    orderBy: [{ startDate: "desc" }, { createdAt: "desc" }],
  });
}

export async function listPeriodsWithBucketOptions(userId: string): Promise<{
  periods: PeriodBrief[];
  defaultActivePeriodId?: string;
  bucketsByPeriod: Record<
    string,
    Array<{
      id: string;
      name: string;
      color: string;
      remainingBalance: number;
    }>
  >;
}> {
  const rows = await prisma.period.findMany({
    where: { userId },
    select: {
      id: true,
      name: true,
      startDate: true,
      endDate: true,
      buckets: {
        select: {
          id: true,
          name: true,
          color: true,
          allocatedAmount: true,
          expenses: {
            select: { amount: true },
          },
        },
        orderBy: [{ type: "asc" }, { createdAt: "asc" }],
      },
    },
    orderBy: [{ startDate: "desc" }, { createdAt: "desc" }],
  });

  const periods: PeriodBrief[] = rows.map((row) => ({
    id: row.id,
    name: row.name,
    startDate: row.startDate,
    endDate: row.endDate,
  }));

  const now = new Date();
  const active =
    periods.find(
      (p) =>
        computePeriodDayStatus(p.startDate, p.endDate, now).status === "ACTIVE"
    ) ?? periods[0];

  const bucketsByPeriod: Record<
    string,
    Array<{
      id: string;
      name: string;
      color: string;
      remainingBalance: number;
    }>
  > = {};

  for (const row of rows) {
    bucketsByPeriod[row.id] = row.buckets.map((bucket) => {
      const spent = bucket.expenses.reduce((sum, item) => sum + item.amount, 0);
      return {
        id: bucket.id,
        name: bucket.name,
        color: bucket.color,
        remainingBalance: bucket.allocatedAmount - spent,
      };
    });
  }

  return {
    periods,
    defaultActivePeriodId: active?.id,
    bucketsByPeriod,
  };
}

export async function listUserPeriods(
  userId: string
): Promise<PeriodListItem[]> {
  const periods = await prisma.period.findMany({
    where: { userId },
    include: {
      incomes: {
        select: { amount: true },
      },
      buckets: {
        include: {
          expenses: {
            select: { amount: true, spentAt: true },
          },
        },
        orderBy: [{ type: "asc" }, { createdAt: "asc" }],
      },
    },
    orderBy: [{ startDate: "desc" }, { createdAt: "desc" }],
  });

  const now = new Date();

  return periods.map((period) => {
    const summary = computePeriodSummary({
      startDate: period.startDate,
      endDate: period.endDate,
      incomes: period.incomes,
      bucketsWithExpenses: period.buckets,
      now,
    });

    const expenseCount = period.buckets.reduce(
      (sum, bucket) => sum + bucket.expenses.length,
      0
    );

    return {
      id: period.id,
      name: period.name,
      startDate: period.startDate,
      endDate: period.endDate,
      summary,
      incomeCount: period.incomes.length,
      bucketCount: period.buckets.length,
      expenseCount,
    };
  });
}

export async function resolveActivePeriod(
  userId: string,
  requestedPeriodId?: string
): Promise<PeriodBrief | null> {
  if (requestedPeriodId) {
    const requested = await prisma.period.findFirst({
      where: { id: requestedPeriodId, userId },
      select: { id: true, name: true, startDate: true, endDate: true },
    });
    if (requested) {
      return requested;
    }
  }

  const allPeriods = await listUserPeriodsBrief(userId);
  if (allPeriods.length === 0) {
    return null;
  }

  const now = new Date();
  const currentActive = allPeriods.find(
    (period) =>
      computePeriodDayStatus(period.startDate, period.endDate, now).status ===
      "ACTIVE"
  );

  return currentActive ?? allPeriods[0];
}

export async function getPeriodDashboardData(
  userId: string,
  requestedPeriodId?: string
): Promise<PeriodDashboardData> {
  const periods = await listUserPeriodsBrief(userId);
  if (periods.length === 0) {
    return {
      periods: [],
      activePeriod: null,
      summary: null,
      recentExpenses: [],
      dailyFoodExpenses: [],
    };
  }

  const now = new Date();
  const selected =
    (requestedPeriodId
      ? periods.find((p) => p.id === requestedPeriodId)
      : undefined) ??
    periods.find(
      (p) =>
        computePeriodDayStatus(p.startDate, p.endDate, now).status === "ACTIVE"
    ) ??
    periods[0];

  const period = await prisma.period.findFirst({
    where: { id: selected.id, userId },
    include: {
      incomes: {
        orderBy: [{ receivedAt: "desc" }, { createdAt: "desc" }],
      },
      buckets: {
        include: {
          expenses: {
            orderBy: [{ spentAt: "desc" }, { createdAt: "desc" }],
          },
        },
        orderBy: [{ type: "asc" }, { createdAt: "asc" }],
      },
    },
  });

  if (!period) {
    return {
      periods,
      activePeriod: null,
      summary: null,
      recentExpenses: [],
      dailyFoodExpenses: [],
    };
  }

  const summary = computePeriodSummary({
    startDate: period.startDate,
    endDate: period.endDate,
    incomes: period.incomes,
    bucketsWithExpenses: period.buckets,
    now,
  });

  const recentExpenses: RecentExpenseItem[] = period.buckets
    .flatMap((bucket) =>
      bucket.expenses.map((expense) => ({
        id: expense.id,
        bucketId: expense.bucketId,
        description: expense.description,
        amount: expense.amount,
        spentAt: expense.spentAt,
        createdAt: expense.createdAt,
        bucket: {
          id: bucket.id,
          name: bucket.name,
          color: bucket.color,
          type: bucket.type,
        },
      }))
    )
    .sort((a, b) => {
      const dateDiff = b.spentAt.getTime() - a.spentAt.getTime();
      if (dateDiff !== 0) return dateDiff;
      return b.createdAt.getTime() - a.createdAt.getTime();
    })
    .slice(0, 8)
    .map((item) => ({
      id: item.id,
      bucketId: item.bucketId,
      description: item.description,
      amount: item.amount,
      spentAt: item.spentAt,
      bucket: item.bucket,
    }));

  const dailyFoodExpenses = period.buckets
    .filter((bucket) => isDailyFoodBucket(bucket))
    .flatMap((bucket) =>
      bucket.expenses.map((expense) => ({
        amount: expense.amount,
        spentAtIso: expense.spentAt.toISOString(),
      }))
    );

  return {
    periods,
    activePeriod: {
      id: period.id,
      name: period.name,
      startDate: period.startDate,
      endDate: period.endDate,
      incomes: period.incomes.map((inc) => ({
        id: inc.id,
        periodId: inc.periodId,
        title: inc.title,
        amount: inc.amount,
        receivedAt: inc.receivedAt,
        notes: inc.notes,
      })),
    },
    summary,
    recentExpenses,
    dailyFoodExpenses,
  };
}

function buildStarterBuckets(initialIncomeAmount?: number): Array<{
  name: string;
  type: BucketType;
  allocatedAmount: number;
  color: string;
}> {
  if (initialIncomeAmount && initialIncomeAmount >= 10_000) {
    const nabung = Math.max(
      1_000,
      Math.round((initialIncomeAmount * 0.25) / 1_000) * 1_000
    );

    return [
      {
        name: "Nabung",
        type: "SAVING",
        allocatedAmount: Math.min(initialIncomeAmount, nabung),
        color: "#16a34a",
      },
    ];
  }

  return [
    {
      name: "Nabung",
      type: "SAVING",
      allocatedAmount: 1_000_000,
      color: "#16a34a",
    },
  ];
}

export async function createPeriod(
  userId: string,
  input: {
    name: string;
    startDate: string;
    endDate: string;
    copyFromPeriodId?: string;
    useStarterBuckets?: boolean;
    initialIncomeAmount?: number;
    initialIncomeTitle?: string;
  }
) {
  const startDate = parseDateInputToUTCNoon(input.startDate);
  const endDate = parseDateInputToUTCNoon(input.endDate);

  return prisma.$transaction(async (tx) => {
    let bucketsToCreate: Array<{
      name: string;
      type: BucketType;
      allocatedAmount: number;
      color: string;
    }> = [];

    if (input.copyFromPeriodId) {
      const sourcePeriod = await tx.period.findFirst({
        where: { id: input.copyFromPeriodId, userId },
        include: {
          buckets: {
            select: {
              name: true,
              type: true,
              allocatedAmount: true,
              color: true,
            },
            orderBy: { createdAt: "asc" },
          },
        },
      });

      if (!sourcePeriod) {
        throw new ServiceNotFoundError("Periode sumber tidak ditemukan.");
      }

      bucketsToCreate = sourcePeriod.buckets;
    } else if (input.useStarterBuckets) {
      bucketsToCreate = buildStarterBuckets(input.initialIncomeAmount);
    }

    const period = await tx.period.create({
      data: {
        userId,
        name: input.name.trim(),
        startDate,
        endDate,
        incomes: input.initialIncomeAmount
          ? {
              create: {
                title: input.initialIncomeTitle?.trim() || "Gaji Bulanan",
                amount: input.initialIncomeAmount,
                receivedAt: startDate,
              },
            }
          : undefined,
        buckets:
          bucketsToCreate.length > 0
            ? {
                create: bucketsToCreate,
              }
            : undefined,
      },
    });

    return period;
  });
}

export async function updatePeriod(
  userId: string,
  periodId: string,
  input: {
    name: string;
    startDate: string;
    endDate: string;
  }
) {
  const existing = await prisma.period.findFirst({
    where: { id: periodId, userId },
    select: { id: true },
  });

  if (!existing) {
    throw new ServiceNotFoundError("Periode tidak ditemukan.");
  }

  return prisma.period.update({
    where: { id: existing.id },
    data: {
      name: input.name.trim(),
      startDate: parseDateInputToUTCNoon(input.startDate),
      endDate: parseDateInputToUTCNoon(input.endDate),
    },
  });
}

export async function deletePeriod(userId: string, periodId: string) {
  const deleted = await prisma.period.deleteMany({
    where: { id: periodId, userId },
  });

  if (deleted.count === 0) {
    throw new ServiceNotFoundError("Periode tidak ditemukan.");
  }
}
