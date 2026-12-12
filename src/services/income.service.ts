import { prisma } from "@/lib/prisma";
import { parseDateInputToUTCNoon } from "@/lib/format";
import { ServiceNotFoundError } from "@/services/period.service";

export async function createIncome(
  userId: string,
  input: {
    periodId: string;
    title: string;
    amount: number;
    receivedAt: string;
    notes?: string;
  }
) {
  const period = await prisma.period.findFirst({
    where: { id: input.periodId, userId },
    select: { id: true },
  });

  if (!period) {
    throw new ServiceNotFoundError("Periode tidak ditemukan.");
  }

  return prisma.income.create({
    data: {
      periodId: period.id,
      title: input.title.trim(),
      amount: input.amount,
      receivedAt: parseDateInputToUTCNoon(input.receivedAt),
      notes: input.notes?.trim() || null,
    },
  });
}

export async function updateIncome(
  userId: string,
  incomeId: string,
  input: {
    title: string;
    amount: number;
    receivedAt: string;
    notes?: string;
  }
) {
  const existing = await prisma.income.findFirst({
    where: {
      id: incomeId,
      period: { userId },
    },
    select: { id: true, periodId: true },
  });

  if (!existing) {
    throw new ServiceNotFoundError("Data pemasukan tidak ditemukan.");
  }

  return prisma.income.update({
    where: { id: existing.id },
    data: {
      title: input.title.trim(),
      amount: input.amount,
      receivedAt: parseDateInputToUTCNoon(input.receivedAt),
      notes: input.notes?.trim() || null,
    },
  });
}

export async function deleteIncome(userId: string, incomeId: string) {
  const existing = await prisma.income.findFirst({
    where: {
      id: incomeId,
      period: { userId },
    },
    select: { id: true, periodId: true },
  });

  if (!existing) {
    throw new ServiceNotFoundError("Data pemasukan tidak ditemukan.");
  }

  await prisma.income.delete({
    where: { id: existing.id },
  });

  return { periodId: existing.periodId };
}
