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
  carryInAmount?: number;
  color: string;
};

export type CarryOverItem = {
  key:
    | "UNALLOCATED"
    | "SPENDING_LEFTOVER"
    | "DAILY_TO_SAVING"
    | "SAVING_BALANCE";
  label: string;
  amount: number;
  destination: "READY_FUNDS" | "SAVING";
  note: string;
};

/**
 * Automatic carry-over from the immediately preceding period.
 * Always derived dynamically (never stored) so editing old expenses never drifts.
 */
export type CarryOver = {
  fromPeriodId: string;
  fromPeriodName: string;
  /** false while the previous period has not ended yet (amount is provisional) */
  isFinal: boolean;
  /** Unallocated income + leftover custom spending buckets -> Dana siap dialokasikan */
  readyFundsAmount: number;
  /** Leftover Uang Makan + previous Nabung balance -> Nabung */
  savingAmount: number;
  total: number;
  items: CarryOverItem[];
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
  carryInAmount: number;
  totalFunds: number;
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
  carryIn: CarryOver | null;
  carryInTotal: number;
  totalAvailable: number;
  otherSpendingAllocated: number;
  otherSpendingRemaining: number;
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
  const carryInAmount = bucket.carryInAmount ?? 0;
  const totalFunds = bucket.allocatedAmount + carryInAmount;
  const remainingBalance = totalFunds - spentAmount;
  const usagePercent =
    totalFunds > 0
      ? Math.round((spentAmount / totalFunds) * 100)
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
    carryInAmount,
    totalFunds,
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
  carryIn?: CarryOver | null;
}): PeriodSummary {
  const now = params.now ?? new Date();
  const dayStatus = computePeriodDayStatus(
    params.startDate,
    params.endDate,
    now
  );
  const todayKey = getJakartaDateKey(now);

  const carryIn = params.carryIn ?? null;
  const carryInTotal = carryIn?.total ?? 0;
  const totalIncome = params.incomes.reduce((sum, inc) => sum + inc.amount, 0);
  let otherSpendingAllocated = 0;
  let otherSpendingSpent = 0;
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
        carryInAmount: bucket.systemKey === "SAVING" ? (carryIn?.savingAmount ?? 0) : 0,
        color: bucket.color,
      },
      bucket.expenses,
      dayStatus.remainingDays
    );

    totalAllocated += metrics.totalFunds;

    if (bucket.type === "SPENDING") {
      totalSpendingAllocated += metrics.totalFunds;
      totalSpentSpending += metrics.spentAmount;

      if (!metrics.isDailyFood) {
        otherSpendingAllocated += metrics.totalFunds;
        otherSpendingSpent += metrics.spentAmount;
      }

      if (metrics.isDailyFood) {
        hasDailyFoodBucket = true;
        if (!dailyFoodBucketId) {
          dailyFoodBucketId = bucket.id;
          dailyFoodBucketName = bucket.name;
        }
        dailyFoodAllocated += metrics.totalFunds;
        dailyFoodSpent += metrics.spentAmount;

        for (const expense of bucket.expenses) {
          if (getJakartaDateKey(expense.spentAt) === todayKey) {
            spentToday += expense.amount;
          }
        }
      }
    } else {
      totalSavingAllocated += metrics.totalFunds;
      totalSpentSaving += metrics.spentAmount;
    }

    return metrics;
  });

  const totalSpentAll = totalSpentSpending + totalSpentSaving;
  const totalAvailable = totalIncome + carryInTotal;
  const unallocatedIncome = totalAvailable - totalAllocated;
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
    carryIn,
    carryInTotal,
    totalAvailable,
    otherSpendingAllocated,
    otherSpendingRemaining: otherSpendingAllocated - otherSpendingSpent,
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

export type CarryChainPeriod = {
  id: string;
  name: string;
  startDate: Date;
  endDate: Date;
  incomes: Array<{ amount: number }>;
  buckets: Array<{
    id: string;
    name: string;
    type: BucketTypeValue;
    systemKey: string | null;
    allocatedAmount: number;
    expenses: Array<{ amount: number }>;
  }>;
};

function buildCarryFromPeriod(
  period: CarryChainPeriod,
  carryIn: CarryOver | null,
  now: Date
): CarryOver | null {
  const status = computePeriodDayStatus(
    period.startDate,
    period.endDate,
    now
  ).status;

  const available =
    period.incomes.reduce((sum, inc) => sum + inc.amount, 0) +
    (carryIn?.total ?? 0);

  let allocated = 0;
  let dailyLeft = 0;
  let dailyName = "Uang Makan";
  let savingLeft = 0;
  let spendingLeft = 0;
  const spendingNames: string[] = [];

  for (const bucket of period.buckets) {
    const spent = bucket.expenses.reduce((sum, e) => sum + e.amount, 0);
    const carry =
      bucket.systemKey === "SAVING" ? (carryIn?.savingAmount ?? 0) : 0;
    const funds = bucket.allocatedAmount + carry;
    const remaining = funds - spent;
    allocated += funds;

    if (bucket.systemKey === "DAILY_SPEND") {
      dailyLeft = Math.max(0, remaining);
      dailyName = bucket.name;
    } else if (bucket.systemKey === "SAVING") {
      savingLeft = Math.max(0, remaining);
    } else if (remaining > 0) {
      spendingLeft += remaining;
      spendingNames.push(bucket.name);
    }
  }

  const unallocated = Math.max(0, available - allocated);
  const items: CarryOverItem[] = [];

  if (unallocated > 0) {
    items.push({
      key: "UNALLOCATED",
      label: "Sisa dana belum dialokasikan",
      amount: unallocated,
      destination: "READY_FUNDS",
      note: `Otomatis dari ${period.name}`,
    });
  }
  if (spendingLeft > 0) {
    items.push({
      key: "SPENDING_LEFTOVER",
      label: "Sisa pos belanja",
      amount: spendingLeft,
      destination: "READY_FUNDS",
      note: `Otomatis dari ${period.name}: ${spendingNames.join(", ")}`,
    });
  }
  if (dailyLeft > 0) {
    items.push({
      key: "DAILY_TO_SAVING",
      label: `Sisa ${dailyName}`,
      amount: dailyLeft,
      destination: "SAVING",
      note: `Otomatis dipindahkan ke Nabung dari ${period.name}`,
    });
  }
  if (savingLeft > 0) {
    items.push({
      key: "SAVING_BALANCE",
      label: "Saldo Nabung sebelumnya",
      amount: savingLeft,
      destination: "SAVING",
      note: `Otomatis menumpuk dari ${period.name}`,
    });
  }

  const readyFundsAmount = unallocated + spendingLeft;
  const savingAmount = dailyLeft + savingLeft;
  const total = readyFundsAmount + savingAmount;
  if (total <= 0) return null;

  return {
    fromPeriodId: period.id,
    fromPeriodName: period.name,
    isFinal: status === "COMPLETED",
    readyFundsAmount,
    savingAmount,
    total,
    items,
  };
}

/**
 * Computes, for every period, the automatic carry-over coming from the period
 * immediately before it (by startDate). Derived dynamically on every read.
 */
export function computeCarryOverChain(
  periods: CarryChainPeriod[],
  now: Date = new Date()
): Record<string, CarryOver | null> {
  const sorted = [...periods].sort(
    (a, b) => a.startDate.getTime() - b.startDate.getTime()
  );
  const result: Record<string, CarryOver | null> = {};
  let previous: { period: CarryChainPeriod; carry: CarryOver | null } | null =
    null;

  for (const period of sorted) {
    const carry: CarryOver | null = previous
      ? buildCarryFromPeriod(previous.period, previous.carry, now)
      : null;
    result[period.id] = carry;
    previous = { period, carry };
  }

  return result;
}
