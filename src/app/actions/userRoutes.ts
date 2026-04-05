"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function createValidatedUser(formData: any, signatureMeaning: string) {
  const session = await getServerSession(authOptions);
  
  // Only HOD or IT can provision personnel. SITE_QA only verifies, they don't do HR Tasks.
  const appRole = (session?.user as any)?.role;
  if (appRole !== "HOD" && appRole !== "IT") {
    throw new Error("Unauthorized Access: Only HOD or IT personnel can execute User Generation matrices.");
  }

  const { email, name, role, department } = formData;

  const appEnv = process.env.APP_ENV || 'sandbox';
  let passwordHash = "mocked-hash-from-ui";
  if (appEnv === 'production') {
     // In production, this would be auto-generated or use bcrypt. 
     // For safety, we block the actual execution unless it gets wired up completely to a crypt library.
     throw new Error("Cannot provision users in production without the activated bcrypt hashing engine.");
  }

  const result = await prisma.$transaction(async (tx) => {
    // Check if the user exists
    const existing = await tx.user.findUnique({ where: { email } });
    if (existing) throw new Error("A Personnel record with this corporate email already exists.");

    const newUser = await tx.user.create({
      data: {
        email,
        name,
        role,
        department,
        passwordHash
      }
    });

    // We must log user provisioning strictly via Part 11 ledger
    await tx.auditLog.create({
      data: {
        userId: (session.user as any).id,
        action: "CREATE",
        entityType: "USER",
        entityId: newUser.id,
        newData: JSON.stringify(newUser),
        signatureMeaning: signatureMeaning
      }
    });

    return newUser;
  });

  revalidatePath("/dashboard/users");
  return { success: true, id: result.id };
}
