"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function createCapaForm(incidentId: string, formData: any, signatureMeaning: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("Unauthorized");
  
  // Ensure the user actually has the authority to issue CAPA (e.g., SITE_QA, HOD, or IT)
  const role = (session.user as any).role;
  if (role === "INITIATOR") throw new Error("Unauthorized: Initiators cannot formalize Corrective Actions.");

  const { rootCause, actionPlan } = formData;

  const result = await prisma.$transaction(async (tx) => {
    // 1. Ensure a CAPA doesn't already magically exist
    const existingCapa = await tx.capa.findUnique({ where: { incidentId } });
    if (existingCapa) throw new Error("CAPA Already Exists for this Incident.");

    // 2. Create the strictly bound CAPA record
    const capa = await tx.capa.create({
      data: {
        incidentId,
        rootCause,
        actionPlan,
        status: "OPEN"
      }
    });

    // 3. Update Incident Status to denote its locked into CAPA Execution
    await tx.incident.update({
      where: { id: incidentId },
      data: { status: "CAPA_EXECUTION" }
    });

    // 4. Immutable Part 11 Audit Log
    await tx.auditLog.create({
      data: {
        userId: (session.user as any).id,
        action: "CREATE",
        entityType: "CAPA",
        entityId: capa.id,
        newData: JSON.stringify(capa),
        signatureMeaning: signatureMeaning,
        incidentId: incidentId
      }
    });

    return capa;
  });

  revalidatePath("/dashboard/incidents");
  revalidatePath(`/dashboard/incidents/${incidentId}`);
  return { success: true, capaId: result.id };
}

export async function verifyCapaCompletion(incidentId: string, verificationNotes: string, signatureMeaning: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== "SITE_QA" && (session.user as any).role !== "HOD") {
    throw new Error("Unauthorized: Only SITE_QA or HOD can Verify CAPA Effectiveness.");
  }

  const result = await prisma.$transaction(async (tx) => {
    const capa = await tx.capa.update({
      where: { incidentId },
      data: {
        isVerified: true,
        verificationNotes,
        status: "CLOSED_VERIFIED"
      }
    });

    await tx.incident.update({
      where: { id: incidentId },
      data: { status: "CLOSED" }
    });

    await tx.auditLog.create({
      data: {
        userId: (session.user as any).id,
        action: "UPDATE",
        entityType: "CAPA",
        entityId: capa.id,
        newData: JSON.stringify(capa),
        signatureMeaning: signatureMeaning,
        incidentId: incidentId
      }
    });

    return capa;
  });

  revalidatePath("/dashboard/incidents");
  revalidatePath(`/dashboard/incidents/${incidentId}`);
  return { success: true };
}
