"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function createChangeRequest(formData: any, signatureMeaning: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("Unauthorized");

  const { title, description, systemId, isNewRequirement, isGxP, multiSite } = formData;

  const result = await prisma.$transaction(async (tx) => {
    const cr = await tx.changeRequest.create({
      data: {
        title,
        description,
        systemId,
        isNewRequirement,
        isGxP,
        multiSite,
        status: "UNDER_ASSESSMENT", // Moves directly to IT Assessment after Draft creation
        authorId: (session.user as any).id,
      }
    });

    await tx.auditLog.create({
      data: {
        userId: (session.user as any).id,
        action: "CREATE",
        entityType: "CHANGEREQUEST",
        entityId: cr.id,
        newData: JSON.stringify(cr),
        signatureMeaning: signatureMeaning,
        changeRequestId: cr.id
      }
    });

    return cr;
  });

  revalidatePath("/dashboard/changes");
  return { success: true, id: result.id };
}

export async function submitImpactAssessment(crId: string, assessmentData: any, signatureMeaning: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== "HOD" && (session.user as any).role !== "IT") {
    throw new Error("Unauthorized: Only IT or HOD can perform Impact Assessments");
  }

  const { impactLevel, requiresDowntime, impactNotes, targetDeadline } = assessmentData;

  const result = await prisma.$transaction(async (tx) => {
    const oldCr = await tx.changeRequest.findUnique({ where: { id: crId } });
    
    // If it's a GxP change, it goes to QA. If non-GxP, IT can approve it immediately.
    const nextStatus = oldCr?.isGxP ? "PENDING_QA" : "APPROVED";

    const cr = await tx.changeRequest.update({
      where: { id: crId },
      data: {
        impactLevel,
        requiresDowntime,
        impactNotes,
        slaDeadline: targetDeadline ? new Date(targetDeadline) : null,
        status: nextStatus
      }
    });

    await tx.auditLog.create({
      data: {
        userId: (session.user as any).id,
        action: "UPDATE",
        entityType: "CHANGEREQUEST",
        entityId: cr.id,
        oldData: JSON.stringify(oldCr),
        newData: JSON.stringify(cr),
        signatureMeaning: signatureMeaning,
        changeRequestId: cr.id
      }
    });

    return cr;
  });

  revalidatePath("/dashboard/changes");
  revalidatePath(`/dashboard/changes/${crId}`);
  return { success: true, id: result.id, status: result.status };
}

export async function submitQaDecision(crId: string, decision: "APPROVED" | "REJECTED", qaNotes: string, signatureMeaning: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== "SITE_QA" && (session.user as any).role !== "HOD") {
    throw new Error("Unauthorized: Only QA can execute final Part 11 Terminal Sign-off");
  }

  const result = await prisma.$transaction(async (tx) => {
    const oldCr = await tx.changeRequest.findUnique({ where: { id: crId } });

    const cr = await tx.changeRequest.update({
      where: { id: crId },
      data: {
        status: decision,
        qaApproverId: (session.user as any).id
      }
    });

    await tx.auditLog.create({
      data: {
        userId: (session.user as any).id,
        action: "UPDATE",
        entityType: "CHANGEREQUEST",
        entityId: cr.id,
        oldData: JSON.stringify(oldCr),
        newData: JSON.stringify({...cr, qaDecisionNotes: qaNotes}),
        signatureMeaning: signatureMeaning,
        changeRequestId: cr.id
      }
    });

    return cr;
  });

  revalidatePath("/dashboard/changes");
  revalidatePath(`/dashboard/changes/${crId}`);
  return { success: true, id: result.id };
}
