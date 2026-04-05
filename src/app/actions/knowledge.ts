"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function publishKnowledgeArticle(formData: any, signatureMeaning: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("Unauthorized access vector.");

  const { title, symptoms, rootCause, workaround, systemId } = formData;

  const result = await prisma.knowledgeArticle.create({
     data: {
        title,
        symptoms,
        rootCause: rootCause || null,
        workaround,
        systemId: systemId || null,
        authorId: (session.user as any).id,
        isVerified: false // Strict default security matrix
     }
  });

  revalidatePath("/dashboard/knowledge");
  return { success: true, id: result.id };
}

export async function verifyKnowledgeArticle(articleId: string, signatureMeaning: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("Unauthorized access vector.");

  const userRole = (session?.user as any)?.role;
  if (userRole !== "IT" && userRole !== "SITE_QA" && userRole !== "HOD") {
     throw new Error("Strict Part 11 Escrow Failure: Insufficient authorization to formally verify GxP workarounds.");
  }

  const result = await prisma.knowledgeArticle.update({
      where: { id: articleId },
      data: {
          isVerified: true,
          verifiedById: (session.user as any).id
      }
  });

  revalidatePath("/dashboard/knowledge");
  return { success: true };
}

export async function publishControlledDocument(formData: any, fileData: string, signatureMeaning: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("Unauthorized access vector.");

  const { documentID, title, type, systemId, version } = formData;

  const result = await prisma.controlledDocument.create({
     data: {
         documentID,
         title,
         type, // URS, IQ_OQ_PQ, TRACE_MATRIX, SOP
         documentFileName: `${documentID}_v${version}.pdf`,
         documentData: fileData, // Base64 buffer string
         version,
         systemId: systemId || null,
         authorId: (session.user as any).id,
         status: "EFFECTIVE" // Auto-activate upon publish for this prototype
     }
  });

  revalidatePath("/dashboard/knowledge");
  return { success: true, id: result.id };
}
