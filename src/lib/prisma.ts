import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export function isPlaceholderDatabaseUrl(): boolean {
  const url = process.env.DATABASE_URL ?? "";
  return (
    !url ||
    url.includes("ep-example") ||
    url.includes("USER:PASSWORD")
  );
}

export function isDatabaseConfigError(error: unknown): boolean {
  if (isPlaceholderDatabaseUrl()) {
    return true;
  }

  if (!error || typeof error !== "object") {
    return false;
  }

  const err = error as { name?: string; code?: string; message?: string };
  if (
    err.name === "PrismaClientInitializationError" ||
    err.code === "P1001" ||
    err.code === "P1000" ||
    err.code === "P1003" ||
    err.code === "P2021"
  ) {
    return true;
  }

  const msg = err.message ?? "";
  return (
    msg.includes("Can't reach database server") ||
    msg.includes("Environment variable not found: DATABASE_URL") ||
    msg.includes("the URL must start with the protocol")
  );
}

export const DB_NOT_CONFIGURED_MESSAGE =
  "Koneksi database belum siap. Pastikan DATABASE_URL dan DIRECT_URL di file .env sudah diisi URL PostgreSQL Neon/Supabase Anda, lalu jalankan npx prisma db push.";
