import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  computeBucketMetrics,
  computeCarryOverChain,
  computePeriodDayStatus,
  computePeriodSummary,
  isDailyFoodBucket,
} from "../budget-math";
import {
  formatCompactIDR,
  formatIDR,
  parseDateInputToUTCNoon,
  parseIDRDigits,
} from "../format";
import { idrAmountSchema } from "../validations/shared";
import { createPeriodSchema } from "../validations/period";
import { createBucketSchema } from "../validations/bucket";
import { registerSchema } from "../validations/auth";

describe("IDR currency formatting and integer precision", () => {
  it("formats IDR amounts cleanly without decimals", () => {
    const formatted = formatIDR(5_000_000).replace(/\u00a0/g, " ");
    assert.equal(formatted, "Rp 5.000.000");

    const negative = formatIDR(-75_000).replace(/\u00a0/g, " ");
    assert.equal(negative, "-Rp 75.000");

    const zero = formatIDR(0).replace(/\u00a0/g, " ");
    assert.equal(zero, "Rp 0");
  });

  it("parses formatted Indonesian currency strings to exact integers", () => {
    assert.equal(parseIDRDigits("Rp 5.000.000"), 5_000_000);
    assert.equal(parseIDRDigits("25.000"), 25_000);
    assert.equal(parseIDRDigits(""), 0);
  });

  it("formats compact IDR labels cleanly for service grid tiles", () => {
    assert.equal(formatCompactIDR(1_500_000), "Rp 1,5 jt");
    assert.equal(formatCompactIDR(2_000_000), "Rp 2 jt");
    assert.equal(formatCompactIDR(450_000), "Rp 450 rb");
    assert.equal(formatCompactIDR(-75_000), "-Rp 75 rb");
    assert.equal(formatCompactIDR(0), "Rp 0");
  });
});

describe("Dynamic balance integrity (allocatedAmount - SUM(expenses))", () => {
  it("recalculates remaining balance dynamically on add, edit, and delete", () => {
    const bucket = {
      id: "b1",
      name: "Uang Makan",
      type: "SPENDING" as const,
      allocatedAmount: 1_500_000,
      color: "#2563eb",
    };

    const initialExpenses = [{ amount: 25_000 }, { amount: 35_000 }];
    const m1 = computeBucketMetrics(bucket, initialExpenses, 10);
    assert.equal(m1.spentAmount, 60_000);
    assert.equal(m1.remainingBalance, 1_440_000);
    assert.equal(m1.safeDailyAllowance, 144_000);
    assert.equal(m1.isOverBudget, false);

    // Edit second expense from 35_000 to 50_000
    const editedExpenses = [{ amount: 25_000 }, { amount: 50_000 }];
    const m2 = computeBucketMetrics(bucket, editedExpenses, 10);
    assert.equal(m2.spentAmount, 75_000);
    assert.equal(m2.remainingBalance, 1_425_000);

    // Delete first expense
    const afterDelete = [{ amount: 50_000 }];
    const m3 = computeBucketMetrics(bucket, afterDelete, 10);
    assert.equal(m3.spentAmount, 50_000);
    assert.equal(m3.remainingBalance, 1_450_000);
  });

  it("sets isDailyFood=false and safeDailyAllowance=0 for non-Uang Makan buckets", () => {
    assert.equal(isDailyFoodBucket({ name: "Uang Makan", type: "SPENDING" }), true);
    assert.equal(isDailyFoodBucket({ name: "uang makan harian", type: "SPENDING" }), true);
    assert.equal(isDailyFoodBucket({ name: "Kebutuhan rumah", type: "SPENDING" }), false);
    assert.equal(isDailyFoodBucket({ name: "Transport", type: "SPENDING" }), false);
    assert.equal(isDailyFoodBucket({ name: "Uang Makan", type: "SAVING" }), false);
    assert.equal(isDailyFoodBucket({ name: "Nabung", type: "SAVING" }), false);

    const rumahBucket = {
      id: "b-rumah",
      name: "Kebutuhan rumah",
      type: "SPENDING" as const,
      allocatedAmount: 1_500_000,
      color: "#dc2626",
    };

    const rumahMetrics = computeBucketMetrics(
      rumahBucket,
      [{ amount: 100_000 }],
      30
    );
    assert.equal(rumahMetrics.isDailyFood, false);
    assert.equal(rumahMetrics.remainingBalance, 1_400_000);
    assert.equal(rumahMetrics.safeDailyAllowance, 0);
  });

  it("flags over-budget buckets and clamps daily allowance at 0", () => {
    const bucket = {
      id: "b2",
      name: "Uang Makan",
      type: "SPENDING" as const,
      allocatedAmount: 300_000,
      color: "#2563eb",
    };

    const metrics = computeBucketMetrics(
      bucket,
      [{ amount: 200_000 }, { amount: 150_000 }],
      5
    );
    assert.equal(metrics.isDailyFood, true);
    assert.equal(metrics.remainingBalance, -50_000);
    assert.equal(metrics.isOverBudget, true);
    assert.equal(metrics.safeDailyAllowance, 0);
  });
});

describe("Period day status & safeDailySpend computation", () => {
  const start = parseDateInputToUTCNoon("2026-12-10");
  const end = parseDateInputToUTCNoon("2027-01-10");

  it("computes exact remainingDays across payday-to-payday cycle (10 Dec -> 10 Jan)", () => {
    // 10 Dec -> 10 Jan = 31 days (Dec has 31 days). On 12 Dec: 2 elapsed, 29 remaining.
    const active = computePeriodDayStatus(
      start,
      end,
      parseDateInputToUTCNoon("2026-12-12")
    );
    assert.equal(active.status, "ACTIVE");
    assert.equal(active.totalDays, 31);
    assert.equal(active.elapsedDays, 2);
    assert.equal(active.remainingDays, 29);

    // H-1 before end date (9 Jan) -> 1 day remaining
    const dayBeforeEnd = computePeriodDayStatus(
      start,
      end,
      parseDateInputToUTCNoon("2027-01-09")
    );
    assert.equal(dayBeforeEnd.status, "ACTIVE");
    assert.equal(dayBeforeEnd.remainingDays, 1);

    // On end date (10 Jan, next payday) -> completed, 0 remaining
    const onEndDate = computePeriodDayStatus(
      start,
      end,
      parseDateInputToUTCNoon("2027-01-10")
    );
    assert.equal(onEndDate.status, "COMPLETED");
    assert.equal(onEndDate.remainingDays, 0);

    // Before start date -> upcoming, full 31 days
    const upcoming = computePeriodDayStatus(
      start,
      end,
      parseDateInputToUTCNoon("2026-12-08")
    );
    assert.equal(upcoming.status, "UPCOMING");
    assert.equal(upcoming.remainingDays, 31);

    // Single-day period edge case
    const sameDay = parseDateInputToUTCNoon("2026-12-12");
    const singleDay = computePeriodDayStatus(sameDay, sameDay, sameDay);
    assert.equal(singleDay.status, "ACTIVE");
    assert.equal(singleDay.totalDays, 1);
    assert.equal(singleDay.remainingDays, 1);
  });

  it("calculates safeDailySpend & spentToday exclusively from Uang Makan (ignoring Kebutuhan rumah and Nabung)", () => {
    const today = parseDateInputToUTCNoon("2026-12-12");
    const yesterday = parseDateInputToUTCNoon("2026-12-11");

    const summary = computePeriodSummary({
      startDate: start,
      endDate: end,
      now: today,
      incomes: [{ amount: 5_700_000 }],
      bucketsWithExpenses: [
        {
          id: "makan",
          name: "Uang Makan",
          type: "SPENDING",
          allocatedAmount: 1_500_000,
          color: "#2563eb",
          expenses: [
            { amount: 50_000, spentAt: today },
            { amount: 100_000, spentAt: yesterday },
          ],
        },
        {
          id: "rumah",
          name: "Kebutuhan rumah",
          type: "SPENDING",
          allocatedAmount: 1_500_000,
          color: "#dc2626",
          expenses: [{ amount: 300_000, spentAt: today }],
        },
        {
          id: "nabung",
          name: "Nabung",
          type: "SAVING",
          allocatedAmount: 1_426_000,
          color: "#16a34a",
          expenses: [{ amount: 100_000, spentAt: today }],
        },
      ],
    });

    assert.equal(summary.dayStatus.remainingDays, 29);
    assert.equal(summary.totalIncome, 5_700_000);
    // Uang Makan remaining = 1_500_000 - 150_000 = 1_350_000 across 29 remaining days => floor(1_350_000 / 29) = 46_551
    // Neither Kebutuhan rumah nor Nabung affects safeDailySpend
    assert.equal(summary.hasDailyFoodBucket, true);
    assert.equal(summary.dailyFoodRemainingBalance, 1_350_000);
    assert.equal(summary.safeDailySpend, Math.floor(1_350_000 / 29));
    // spentToday ONLY counts Uang Makan expenses on Dec 12 (50_000)
    assert.equal(summary.spentToday, 50_000);

    // Also verify zero-expense 1.5M / 29 = 51_724
    const cleanSummary = computePeriodSummary({
      startDate: start,
      endDate: end,
      now: today,
      incomes: [{ amount: 5_700_000 }],
      bucketsWithExpenses: [
        {
          id: "makan",
          name: "Uang Makan",
          type: "SPENDING",
          allocatedAmount: 1_500_000,
          color: "#2563eb",
          expenses: [],
        },
      ],
    });
    assert.equal(cleanSummary.safeDailySpend, 51_724);
  });

  it("returns 0 safeDailySpend when period is completed or spending pool is negative", () => {
    const completedSummary = computePeriodSummary({
      startDate: start,
      endDate: end,
      now: parseDateInputToUTCNoon("2027-01-10"),
      incomes: [{ amount: 5_000_000 }],
      bucketsWithExpenses: [
        {
          id: "makan",
          name: "Uang Makan",
          type: "SPENDING",
          allocatedAmount: 1_000_000,
          color: "#2563eb",
          expenses: [],
        },
      ],
    });
    assert.equal(completedSummary.safeDailySpend, 0);

    const overspentSummary = computePeriodSummary({
      startDate: start,
      endDate: end,
      now: parseDateInputToUTCNoon("2026-12-12"),
      incomes: [{ amount: 1_000_000 }],
      bucketsWithExpenses: [
        {
          id: "makan",
          name: "Uang Makan",
          type: "SPENDING",
          allocatedAmount: 500_000,
          color: "#2563eb",
          expenses: [{ amount: 700_000, spentAt: parseDateInputToUTCNoon("2026-12-12") }],
        },
      ],
    });
    assert.equal(overspentSummary.remainingSpendingBalance, -200_000);
    assert.equal(overspentSummary.safeDailySpend, 0);
  });

  it("uses systemKey DAILY_SPEND even when renamed, and excludes custom & SAVING buckets from daily spend", () => {
    const start = parseDateInputToUTCNoon("2026-12-10");
    const end = parseDateInputToUTCNoon("2027-01-10");
    const now = new Date("2026-12-12T10:00:00Z"); // 29 days remaining

    const summary = computePeriodSummary({
      startDate: start,
      endDate: end,
      now,
      incomes: [{ amount: 5_000_000 }],
      bucketsWithExpenses: [
        {
          id: "daily",
          name: "Makan & Jajan Harian",
          type: "SPENDING",
          systemKey: "DAILY_SPEND",
          icon: "utensils",
          allocatedAmount: 1_500_000,
          color: "#2563eb",
          expenses: [
            { amount: 50_000, spentAt: parseDateInputToUTCNoon("2026-12-12") },
          ],
        },
        {
          id: "custom-kantor",
          name: "Uang Makan Kantor",
          type: "SPENDING",
          systemKey: null,
          icon: "coffee",
          allocatedAmount: 600_000,
          color: "#d97706",
          expenses: [
            { amount: 100_000, spentAt: parseDateInputToUTCNoon("2026-12-12") },
          ],
        },
        {
          id: "saving",
          name: "Nabung",
          type: "SAVING",
          systemKey: "SAVING",
          icon: "piggy-bank",
          allocatedAmount: 2_000_000,
          color: "#16a34a",
          expenses: [],
        },
      ],
    });

    const dailyBucket = summary.buckets.find((b) => b.id === "daily")!;
    const customBucket = summary.buckets.find((b) => b.id === "custom-kantor")!;
    const savingBucket = summary.buckets.find((b) => b.id === "saving")!;

    assert.equal(isDailyFoodBucket(dailyBucket), true);
    assert.equal(isDailyFoodBucket(customBucket), false);
    assert.equal(isDailyFoodBucket(savingBucket), false);

    assert.equal(dailyBucket.isSystem, true);
    assert.equal(dailyBucket.icon, "utensils");
    assert.equal(customBucket.isSystem, false);
    assert.equal(customBucket.icon, "coffee");
    assert.equal(savingBucket.isSystem, true);
    assert.equal(savingBucket.icon, "piggy-bank");

    assert.equal(summary.hasDailyFoodBucket, true);
    assert.equal(summary.dailyFoodBucketName, "Makan & Jajan Harian");
    assert.equal(summary.dailyFoodRemainingBalance, 1_450_000);
    assert.equal(summary.spentToday, 50_000);
    // 1_450_000 / 29 = 50_000
    assert.equal(summary.safeDailySpend, 50_000);
  });
});

describe("Zod validation schemas", () => {
  it("accepts valid integer IDR amounts and rejects 0, negatives, floats, empty, and >2B", () => {
    assert.equal(idrAmountSchema.parse("5.000.000"), 5_000_000);
    assert.equal(idrAmountSchema.parse("25000"), 25_000);
    assert.equal(idrAmountSchema.parse(150_000), 150_000);

    assert.equal(idrAmountSchema.safeParse("0").success, false);
    assert.equal(idrAmountSchema.safeParse("-10000").success, false);
    assert.equal(idrAmountSchema.safeParse("12.5").success, false);
    assert.equal(idrAmountSchema.safeParse(12.5).success, false);
    assert.equal(idrAmountSchema.safeParse("").success, false);
    assert.equal(idrAmountSchema.safeParse("2500000000").success, false);
  });

  it("rejects periods where endDate is earlier than startDate", () => {
    const bad = createPeriodSchema.safeParse({
      name: "Desember 2026",
      startDate: "2026-12-31",
      endDate: "2026-12-01",
    });
    assert.equal(bad.success, false);

    const good = createPeriodSchema.safeParse({
      name: "Desember 2026",
      startDate: "2026-12-01",
      endDate: "2026-12-31",
    });
    assert.equal(good.success, true);
  });

  it("rejects registration when confirmPassword does not match password", () => {
    const mismatch = registerSchema.safeParse({
      name: "Budi",
      email: "budi@example.com",
      password: "password123",
      confirmPassword: "password456",
    });
    assert.equal(mismatch.success, false);

    const ok = registerSchema.safeParse({
      name: "Budi",
      email: "budi@example.com",
      password: "password123",
      confirmPassword: "password123",
    });
    assert.equal(ok.success, true);
  });

  it("validates custom bucket creation with icon and without type", () => {
    const valid = createBucketSchema.safeParse({
      periodId: "period_123",
      name: "Transportasi",
      allocatedAmount: "500.000",
      color: "#0891b2",
      icon: "car",
    });
    assert.equal(valid.success, true);
    if (valid.success) {
      assert.equal(valid.data.icon, "car");
      assert.equal(valid.data.allocatedAmount, 500_000);
    }

    const defaultIcon = createBucketSchema.safeParse({
      periodId: "period_123",
      name: "Belanja Bulanan",
      allocatedAmount: "750.000",
      color: "#2563eb",
    });
    assert.equal(defaultIcon.success, true);
    if (defaultIcon.success) {
      assert.equal(defaultIcon.data.icon, "wallet");
    }

    const invalidIcon = createBucketSchema.safeParse({
      periodId: "period_123",
      name: "Transportasi",
      allocatedAmount: "500.000",
      color: "#0891b2",
      icon: "rocket-invalid",
    });
    assert.equal(invalidIcon.success, false);
  });
});

describe("Automatic carry-over between periods", () => {
  const mk = (
    id: string,
    name: string,
    start: string,
    end: string,
    daily: number,
    dailySpent: number,
    saving: number,
    custom: number,
    customSpent: number,
    income: number
  ) => ({
    id,
    name,
    startDate: parseDateInputToUTCNoon(start),
    endDate: parseDateInputToUTCNoon(end),
    incomes: [{ amount: income }],
    buckets: [
      { id: id + "-d", name: "Uang Makan", type: "SPENDING" as const, systemKey: "DAILY_SPEND", allocatedAmount: daily, expenses: [{ amount: dailySpent }] },
      { id: id + "-s", name: "Nabung", type: "SAVING" as const, systemKey: "SAVING", allocatedAmount: saving, expenses: [] },
      { id: id + "-c", name: "Rumah", type: "SPENDING" as const, systemKey: null, allocatedAmount: custom, expenses: [{ amount: customSpent }] },
    ],
  });

  it("moves leftover Uang Makan to Nabung and other leftovers to ready funds", () => {
    const dec = mk("dec", "Desember 2026", "2026-12-10", "2027-01-10", 1_500_000, 1_200_000, 1_000_000, 500_000, 300_000, 5_000_000);
    const jan = mk("jan", "Januari 2027", "2027-01-10", "2027-02-10", 1_500_000, 0, 1_000_000, 500_000, 0, 5_000_000);
    const now = new Date("2027-01-11T05:00:00Z");

    const chain = computeCarryOverChain([jan, dec], now);
    assert.equal(chain["dec"], null);

    const carry = chain["jan"]!;
    assert.equal(carry.isFinal, true);
    // Uang Makan 300k + Nabung 1.0M -> saving
    assert.equal(carry.savingAmount, 1_300_000);
    // Rumah 200k + unallocated (5.0M - 3.0M = 2.0M) -> ready funds
    assert.equal(carry.readyFundsAmount, 2_200_000);
    assert.equal(carry.total, 3_500_000);
    assert.ok(carry.items.every((i) => i.note.startsWith("Otomatis")));

    const summary = computePeriodSummary({
      startDate: jan.startDate,
      endDate: jan.endDate,
      incomes: jan.incomes,
      bucketsWithExpenses: jan.buckets.map((b) => ({
        ...b,
        icon: undefined,
        color: "#000000",
        expenses: b.expenses.map((e) => ({ ...e, spentAt: now })),
      })),
      carryIn: carry,
      now,
    });

    const saving = summary.buckets.find((b) => b.systemKey === "SAVING")!;
    assert.equal(saving.carryInAmount, 1_300_000);
    assert.equal(saving.remainingBalance, 2_300_000);
    // available 8.5M - allocated (1.5M + 2.3M + 0.5M) = 4.2M ready to allocate
    assert.equal(summary.totalAvailable, 8_500_000);
    assert.equal(summary.unallocatedIncome, 4_200_000);
    // Uang Makan is not mixed with other spending buckets
    assert.equal(summary.otherSpendingAllocated, 500_000);
    assert.equal(summary.otherSpendingRemaining, 500_000);
  });
});
