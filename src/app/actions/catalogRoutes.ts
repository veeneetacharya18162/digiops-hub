"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function createServiceRequest(formData: any, signatureMeaning?: string | null) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("Unauthorized to create service requests.");

  const { title, description, category, isGxP, systemId } = formData;

  if (isGxP && !signatureMeaning) {
    throw new Error("[FATAL] GxP Scope active. A Part 11 Electronic Signature is strictly required to execute this creation logic.");
  }

  const result = await prisma.$transaction(async (tx) => {
    const sr = await tx.serviceRequest.create({
      data: {
        title,
        description,
        category,
        isGxP,
        status: "OPEN",
        systemId: systemId || null,
        requesterId: (session.user as any).id
      }
    });

    const meaning = signatureMeaning || "Standard Non-GxP Operation: No Part 11 Escrow needed.";

    await tx.auditLog.create({
      data: {
        userId: (session.user as any).id,
        action: "CREATE",
        entityType: "SERVICE_REQUEST",
        entityId: sr.id,
        newData: JSON.stringify(sr),
        signatureMeaning: meaning,
        serviceRequestId: sr.id
      }
    });

    return sr;
  });

  revalidatePath("/dashboard/catalog");
  revalidatePath("/dashboard/requests");
  return { success: true, id: result.id };
}

export async function fulfillServiceRequest(requestId: string, signatureMeaning: string) {
  const session = await getServerSession(authOptions);
  
  const appRole = (session?.user as any)?.role;
  if (appRole !== "IT" && appRole !== "HOD") {
    throw new Error("Unauthorized Access: Only IT or HOD personnel can fulfill Active Service Requests.");
  }

  if (!signatureMeaning) {
    throw new Error("A legally binding closure signature is required to fulfill a Service Request.");
  }

  const result = await prisma.$transaction(async (tx) => {
    const existing = await tx.serviceRequest.findUnique({ where: { id: requestId } });
    if (!existing) throw new Error("Request not found.");

    const updated = await tx.serviceRequest.update({
      where: { id: requestId },
      data: {
        status: "FULFILLED"
      }
    });

    await tx.auditLog.create({
      data: {
        userId: (session.user as any).id,
        action: "UPDATE",
        entityType: "SERVICE_REQUEST",
        entityId: updated.id,
        newData: JSON.stringify(updated),
        signatureMeaning: signatureMeaning,
        serviceRequestId: updated.id
      }
    });

    return updated;
  });

  revalidatePath("/dashboard/requests");
  return { success: true };
}
