import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export type AuthenticatedUser = {
  id: string;
  name: string;
  email: string;
};

export async function getSessionUser(): Promise<AuthenticatedUser | null> {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }

  return {
    id: session.user.id,
    name: session.user.name ?? "Pengguna",
    email: session.user.email ?? "",
  };
}

export async function requireSessionUser(): Promise<AuthenticatedUser> {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

export async function requireActionUserId(): Promise<string> {
  const user = await getSessionUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user.id;
}
