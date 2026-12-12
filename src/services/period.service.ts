import type { BucketType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  computeCarryOverChain,
  computePeriodDayStatus,
  computePeriodSummary,
  isDailyFoodBucket,
  type CarryOver,
  type PeriodSummary,
} from "@/lib/budget-math";
import { parseDateInputToUTCNoon } from "@/lib/format";

export class ServiceNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ServiceNotFoundError";
  }
}

export class ServiceValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ServiceValidationError";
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
    icon: string;
    systemKey: string | null;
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

export async function getCarryOverChain(
  userId: string
): Promise<Record<string, CarryOver | null>> {
  const rows = await prisma.period.findMany({
    where: { userId },
    select: {
      id: true,
      name: true,
      startDate: true,
      endDate: true,
      incomes: { select: { amount: true } },
      buckets: {
        select: {
          id: true,
          name: true,
          type: true,
          systemKey: true,
          allocatedAmount: true,
          expenses: { select: { amount: true } },
        },
      },
    },
  });

  return computeCarryOverChain(rows);
}

function bucketSortRank(bucket: {
  type: BucketType;
  systemKey: string | null;
}): number {
  if (bucket.systemKey === "DAILY_SPEND") return 0;
  if (bucket.type === "SPENDING") return 1;
  return 2;
}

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
  const carryChain = await getCarryOverChain(userId);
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
          type: true,
          systemKey: true,
          allocatedAmount: true,
          createdAt: true,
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
    const sorted = [...row.buckets].sort((a, b) => {
      const rankDiff = bucketSortRank(a) - bucketSortRank(b);
      if (rankDiff !== 0) return rankDiff;
      return a.createdAt.getTime() - b.createdAt.getTime();
    });

    bucketsByPeriod[row.id] = sorted.map((bucket) => {
      const spent = bucket.expenses.reduce((sum, item) => sum + item.amount, 0);
      const carry =
        bucket.systemKey === "SAVING"
          ? (carryChain[row.id]?.savingAmount ?? 0)
          : 0;
      return {
        id: bucket.id,
        name: bucket.name,
        color: bucket.color,
        remainingBalance: bucket.allocatedAmount + carry - spent,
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
  const carryChain = await getCarryOverChain(userId);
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
      carryIn: carryChain[period.id] ?? null,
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

  const sortedBuckets = [...period.buckets].sort((a, b) => {
    const rankDiff = bucketSortRank(a) - bucketSortRank(b);
    if (rankDiff !== 0) return rankDiff;
    return a.createdAt.getTime() - b.createdAt.getTime();
  });

  const carryChain = await getCarryOverChain(userId);
  const summary = computePeriodSummary({
    startDate: period.startDate,
    endDate: period.endDate,
    incomes: period.incomes,
    bucketsWithExpenses: sortedBuckets,
    now,
    carryIn: carryChain[period.id] ?? null,
  });

  const recentExpenses: RecentExpenseItem[] = sortedBuckets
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
          icon: bucket.icon,
          systemKey: bucket.systemKey,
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

  const dailyFoodExpenses = sortedBuckets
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

type DefaultBucketCreateInput = {
  name: string;
  type: BucketType;
  systemKey: string | null;
  icon: string;
  allocatedAmount: number;
  color: string;
};

function buildDefaultSystemBuckets(
  initialIncomeAmount?: number
): DefaultBucketCreateInput[] {
  const hasIncome = Boolean(initialIncomeAmount && initialIncomeAmount >= 20_000);
  const round1k = (n: number) => Math.max(1_000, Math.round(n / 1_000) * 1_000);

  const makanAmount =
    hasIncome && initialIncomeAmount
      ? Math.min(initialIncomeAmount, round1k(initialIncomeAmount * 0.3))
      : 1_500_000;

  const nabungAmount =
    hasIncome && initialIncomeAmount
      ? Math.min(
          Math.max(1_000, initialIncomeAmount - makanAmount),
          round1k(initialIncomeAmount * 0.25)
        )
      : 1_000_000;

  return [
    {
      name: "Uang Makan",
      type: "SPENDING",
      systemKey: "DAILY_SPEND",
      icon: "utensils",
      allocatedAmount: makanAmount,
      color: "#2563eb",
    },
    {
      name: "Nabung",
      type: "SAVING",
      systemKey: "SAVING",
      icon: "piggy-bank",
      allocatedAmount: nabungAmount,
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
    const defaults = buildDefaultSystemBuckets(input.initialIncomeAmount);
    let bucketsToCreate: DefaultBucketCreateInput[] = defaults;

    if (input.copyFromPeriodId) {
      const sourcePeriod = await tx.period.findFirst({
        where: { id: input.copyFromPeriodId, userId },
        include: {
          buckets: {
            select: {
              name: true,
              type: true,
              systemKey: true,
              icon: true,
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

      const copied: DefaultBucketCreateInput[] = sourcePeriod.buckets.map(
        (b) => ({
          name: b.name,
          type: b.type,
          systemKey: b.systemKey,
          icon: b.icon,
          allocatedAmount: b.allocatedAmount,
          color: b.color,
        })
      );

      if (!copied.some((b) => b.systemKey === "DAILY_SPEND")) {
        copied.unshift(defaults[0]);
      }
      if (!copied.some((b) => b.systemKey === "SAVING")) {
        copied.push(defaults[1]);
      }

      bucketsToCreate = copied;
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
        buckets: {
          create: bucketsToCreate,
        },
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
