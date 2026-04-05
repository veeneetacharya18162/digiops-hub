"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function createIncident(formData: any, signatureMeaning: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("Unauthorized");

  const { title, description, criticality, isGxP, systemId } = formData;

  const result = await prisma.$transaction(async (tx) => {
    // Compute Maximum SLA Limit
    let slaOffset = 48; // Default LOW Priority
    if (criticality === "CRITICAL") slaOffset = 4;
    else if (criticality === "HIGH") slaOffset = 8;
    else if (criticality === "MEDIUM") slaOffset = 24;

    const deadline = new Date();
    deadline.setHours(deadline.getHours() + slaOffset);

    // 1. Create the DigiOps Hub Incident
    const incident = await tx.incident.create({
      data: {
        title,
        description,
        criticality,
        isGxP,
        systemId: systemId || null,
        initiatorId: (session.user as any).id,
        status: "PENDING_REVIEW",
        slaDeadline: deadline
      }
    });

    // 2. Automate the CFR Part 11 Audit Trail Ledger Entry
    await tx.auditLog.create({
      data: {
        userId: (session.user as any).id,
        action: "CREATE",
        entityType: "INCIDENT",
        entityId: incident.id,
        newData: JSON.stringify(incident),
        signatureMeaning: signatureMeaning,
        incidentId: incident.id
      }
    });

    return incident;
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/incidents");
  return { success: true, incidentId: result.id };
}

export async function resolveIncident(incidentId: string, signatureMeaning: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("Unauthorized Access Vector.");

  const appRole = (session?.user as any)?.role;
  if (appRole !== "SITE_QA" && appRole !== "IT" && appRole !== "HOD") {
    throw new Error("Resolution mathematically requires elevated corporate clearance.");
  }

  const result = await prisma.$transaction(async (tx) => {
    const closedInc = await tx.incident.update({
      where: { id: incidentId },
      data: {
        status: "CLOSED",
        resolvedAt: new Date()
      }
    });

    await tx.auditLog.create({
      data: {
        userId: (session.user as any).id,
        action: "UPDATE",
        entityType: "INCIDENT",
        entityId: closedInc.id,
        newData: JSON.stringify(closedInc),
        signatureMeaning,
        incidentId: closedInc.id
      }
    });

    return closedInc;
  });

  revalidatePath("/dashboard/incidents");
  revalidatePath(`/dashboard/incidents/${incidentId}`);
  return { success: true };
}
