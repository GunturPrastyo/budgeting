import { getJakartaDateKey } from "@/lib/format";

export type BucketTypeValue = "SPENDING" | "SAVING";

export type PeriodDayStatus = {
  status: "UPCOMING" | "ACTIVE" | "COMPLETED";
  totalDays: number;
  remainingDays: number;
  elapsedDays: number;
};

export type BucketInput = {
  id: string;
  name: string;
  type: BucketTypeValue;
  systemKey?: string | null;
  icon?: string;
  allocatedAmount: number;
  color: string;
};

export type ExpenseAmountInput = {
  amount: number;
  spentAt?: Date;
};

export type BucketMetrics = {
  id: string;
  name: string;
  type: BucketTypeValue;
  systemKey: string | null;
  icon: string;
  allocatedAmount: number;
  color: string;
  isDailyFood: boolean;
  isSystem: boolean;
  spentAmount: number;
  remainingBalance: number;
  usagePercent: number;
  isOverBudget: boolean;
  safeDailyAllowance: number;
  expenseCount: number;
};

export type PeriodSummary = {
  dayStatus: PeriodDayStatus;
  totalIncome: number;
  totalAllocated: number;
  unallocatedIncome: number;
  totalSpendingAllocated: number;
  totalSavingAllocated: number;
  totalSpentSpending: number;
  totalSpentSaving: number;
  totalSpentAll: number;
  remainingSpendingBalance: number;
  remainingSavingBalance: number;
  totalRemainingBalance: number;
  hasDailyFoodBucket: boolean;
  dailyFoodBucketId: string | null;
  dailyFoodBucketName: string | null;
  dailyFoodAllocated: number;
  dailyFoodSpent: number;
  dailyFoodRemainingBalance: number;
  safeDailySpend: number;
  spentToday: number;
  buckets: BucketMetrics[];
};

const MS_PER_DAY = 86_400_000;

export function isDailyFoodBucket(bucket: {
  name: string;
  type: BucketTypeValue;
  systemKey?: string | null;
}): boolean {
  if (bucket.systemKey !== undefined) {
    return bucket.systemKey === "DAILY_SPEND";
  }

  if (bucket.type !== "SPENDING") return false;
  const normalized = bucket.name.trim().toLowerCase().replace(/\s+/g, " ");
  return (
    normalized === "uang makan" ||
    normalized.startsWith("uang makan ") ||
    normalized === "pos makan" ||
    normalized === "makan harian"
  );
}

function toEpochDayIndex(date: Date): number {
  const key = getJakartaDateKey(date);
  const [y, m, d] = key.split("-").map((part) => Number.parseInt(part, 10));
  return Math.floor(Date.UTC(y, m - 1, d) / MS_PER_DAY);
}

export function computePeriodDayStatus(
  startDate: Date,
  endDate: Date,
  now: Date = new Date()
): PeriodDayStatus {
  const startDay = toEpochDayIndex(startDate);
  const endDay = toEpochDayIndex(endDate);
  const todayDay = toEpochDayIndex(now);

  const rawTotal = endDay - startDay;
  const totalDays = Math.max(1, rawTotal);

  if (todayDay < startDay) {
    return {
      status: "UPCOMING",
      totalDays,
      remainingDays: totalDays,
      elapsedDays: 0,
    };
  }

  if (rawTotal === 0 && todayDay === startDay) {
    return {
      status: "ACTIVE",
      totalDays: 1,
      remainingDays: 1,
      elapsedDays: 0,
    };
  }

  if (todayDay >= endDay) {
    return {
      status: "COMPLETED",
      totalDays,
      remainingDays: 0,
      elapsedDays: totalDays,
    };
  }

  return {
    status: "ACTIVE",
    totalDays,
    remainingDays: endDay - todayDay,
    elapsedDays: todayDay - startDay,
  };
}

export function computeBucketMetrics(
  bucket: BucketInput,
  expenses: ExpenseAmountInput[],
  remainingDays: number
): BucketMetrics {
  const systemKey = bucket.systemKey ?? null;
  const icon =
    bucket.icon ??
    (systemKey === "DAILY_SPEND"
      ? "utensils"
      : systemKey === "SAVING"
        ? "piggy-bank"
        : "wallet");
  const isDailyFood = isDailyFoodBucket(bucket);
  const isSystem = systemKey !== null;
  const spentAmount = expenses.reduce((sum, item) => sum + item.amount, 0);
  const remainingBalance = bucket.allocatedAmount - spentAmount;
  const usagePercent =
    bucket.allocatedAmount > 0
      ? Math.round((spentAmount / bucket.allocatedAmount) * 100)
      : spentAmount > 0
        ? 100
        : 0;
  const isOverBudget = remainingBalance < 0;
  const safeDailyAllowance =
    isDailyFood && remainingDays > 0
      ? Math.max(0, Math.floor(remainingBalance / remainingDays))
      : 0;

  return {
    id: bucket.id,
    name: bucket.name,
    type: bucket.type,
    systemKey,
    icon,
    allocatedAmount: bucket.allocatedAmount,
    color: bucket.color,
    isDailyFood,
    isSystem,
    spentAmount,
    remainingBalance,
    usagePercent,
    isOverBudget,
    safeDailyAllowance,
    expenseCount: expenses.length,
  };
}

export function computePeriodSummary(params: {
  startDate: Date;
  endDate: Date;
  incomes: { amount: number }[];
  bucketsWithExpenses: Array<
    BucketInput & {
      expenses: Array<{ amount: number; spentAt: Date }>;
    }
  >;
  now?: Date;
}): PeriodSummary {
  const now = params.now ?? new Date();
  const dayStatus = computePeriodDayStatus(
    params.startDate,
    params.endDate,
    now
  );
  const todayKey = getJakartaDateKey(now);

  const totalIncome = params.incomes.reduce((sum, inc) => sum + inc.amount, 0);
  let totalAllocated = 0;
  let totalSpendingAllocated = 0;
  let totalSavingAllocated = 0;
  let totalSpentSpending = 0;
  let totalSpentSaving = 0;

  let hasDailyFoodBucket = false;
  let dailyFoodBucketId: string | null = null;
  let dailyFoodBucketName: string | null = null;
  let dailyFoodAllocated = 0;
  let dailyFoodSpent = 0;
  let spentToday = 0;

  const buckets: BucketMetrics[] = params.bucketsWithExpenses.map((bucket) => {
    const metrics = computeBucketMetrics(
      {
        id: bucket.id,
        name: bucket.name,
        type: bucket.type,
        systemKey: bucket.systemKey,
        icon: bucket.icon,
        allocatedAmount: bucket.allocatedAmount,
        color: bucket.color,
      },
      bucket.expenses,
      dayStatus.remainingDays
    );

    totalAllocated += bucket.allocatedAmount;

    if (bucket.type === "SPENDING") {
      totalSpendingAllocated += bucket.allocatedAmount;
      totalSpentSpending += metrics.spentAmount;

      if (metrics.isDailyFood) {
        hasDailyFoodBucket = true;
        if (!dailyFoodBucketId) {
          dailyFoodBucketId = bucket.id;
          dailyFoodBucketName = bucket.name;
        }
        dailyFoodAllocated += bucket.allocatedAmount;
        dailyFoodSpent += metrics.spentAmount;

        for (const expense of bucket.expenses) {
          if (getJakartaDateKey(expense.spentAt) === todayKey) {
            spentToday += expense.amount;
          }
        }
      }
    } else {
      totalSavingAllocated += bucket.allocatedAmount;
      totalSpentSaving += metrics.spentAmount;
    }

    return metrics;
  });

  const totalSpentAll = totalSpentSpending + totalSpentSaving;
  const unallocatedIncome = totalIncome - totalAllocated;
  const remainingSpendingBalance = totalSpendingAllocated - totalSpentSpending;
  const remainingSavingBalance = totalSavingAllocated - totalSpentSaving;
  const totalRemainingBalance = totalAllocated - totalSpentAll;
  const dailyFoodRemainingBalance = dailyFoodAllocated - dailyFoodSpent;

  const safeDailySpend =
    hasDailyFoodBucket && dayStatus.remainingDays > 0
      ? Math.max(
          0,
          Math.floor(
            Math.max(0, dailyFoodRemainingBalance) / dayStatus.remainingDays
          )
        )
      : 0;

  return {
    dayStatus,
    totalIncome,
    totalAllocated,
    unallocatedIncome,
    totalSpendingAllocated,
    totalSavingAllocated,
    totalSpentSpending,
    totalSpentSaving,
    totalSpentAll,
    remainingSpendingBalance,
    remainingSavingBalance,
    totalRemainingBalance,
    hasDailyFoodBucket,
    dailyFoodBucketId,
    dailyFoodBucketName,
    dailyFoodAllocated,
    dailyFoodSpent,
    dailyFoodRemainingBalance,
    safeDailySpend,
    spentToday,
    buckets,
  };
}
