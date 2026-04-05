"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function createSystemInventory(formData: any, signatureMeaning: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("Unauthorized");

  const { 
    name, 
    version, 
    validationState, 
    isGxPRelevant,
    businessOwnerId,
    appType,
    oem,
    supportPartner,
    location,
    certificateFileName,
    certificateData
  } = formData;

  const result = await prisma.$transaction(async (tx) => {
    // 1. Register the core system with extended tracking
    const system = await tx.systemInventory.create({
      data: {
        name,
        version,
        validationState,
        isGxPRelevant,
        itOwnerId: (session.user as any).id,
        businessOwnerId: businessOwnerId || null,
        appType,
        oem,
        supportPartner,
        location,
        certificateFileName,
        certificateData
      }
    });

    // 2. Log exactly who provisioned this asset into the regulatory ledger
    await tx.auditLog.create({
      data: {
        userId: (session.user as any).id,
        action: "CREATE",
        entityType: "SYSTEM",
        entityId: system.id,
        newData: JSON.stringify(system),
        signatureMeaning: signatureMeaning,
      }
    });

    return system;
  });

  revalidatePath("/dashboard/inventory");
  revalidatePath("/dashboard/incidents/new"); // Forces refresh of the target system dropdown
  return { success: true, systemId: result.id };
}
