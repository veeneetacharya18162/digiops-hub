const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Establishing 3-Tier Enterprise Database Seeder...");
  
  if (process.env.APP_ENV === "production") {
    console.log("❌ SEED ABORTED: The target environment is PRODUCTION. Seeding is strictly forbidden.");
    process.exit(1);
  }

  // 1. Wipe current simulation architecture
  console.log("🧹 Wiping legacy mock data...");
  await prisma.auditLog.deleteMany({});
  await prisma.capa.deleteMany({});
  await prisma.changeRequest.deleteMany({});
  await prisma.incident.deleteMany({});
  await prisma.systemInventory.deleteMany({});
  await prisma.user.deleteMany({});

  // 2. Generate Authorized Personnel
  console.log("👥 Generating Personnel & Role Matrix...");
  
  const initiator = await prisma.user.create({
    data: { email: "employee@pharma.com", name: "Sarah Connor", passwordHash: "mocked-hash", role: "INITIATOR", department: "Manufacturing" }
  });
  
  const itRep = await prisma.user.create({
    data: { email: "it@pharma.com", name: "David Tech", passwordHash: "mocked-hash", role: "IT", department: "Infrastructure" }
  });

  const hod = await prisma.user.create({
    data: { email: "admin@pharma.com", name: "System Administrator", passwordHash: "mocked-hash", role: "HOD", department: "Corporate Quality" }
  });

  const qaOfficer = await prisma.user.create({
    data: { email: "qa@pharma.com", name: "Alice Validator", passwordHash: "mocked-hash", role: "SITE_QA", department: "Quality Assurance" }
  });

  // 3. Generate Validated CMDB Systems
  console.log("💾 Provisioning GxP System Assets...");
  
  const sap = await prisma.systemInventory.create({
    data: { name: "SAP S/4HANA", version: "2024.1", isGxPRelevant: true, validationState: "VALIDATED", appType: "Enterprise", location: "Global Cloud", itOwnerId: itRep.id, businessOwnerId: hod.id }
  });

  const switchAsset = await prisma.systemInventory.create({
    data: { name: "Cisco Catalyst 9000", version: "OS-17.3", isGxPRelevant: false, validationState: "VALIDATED", appType: "Infrastructure", location: "Server Room A", itOwnerId: itRep.id }
  });

  const lims = await prisma.systemInventory.create({
    data: { name: "LabWare LIMS", version: "v8.0", isGxPRelevant: true, validationState: "VALIDATED", appType: "Stand Alone", location: "QC Lab 1", itOwnerId: itRep.id, businessOwnerId: qaOfficer.id }
  });

  // 4. Generate Live Incident Workflows
  console.log("🚨 Simulating Incident Traces & CAPA...");
  
  const lowInc = await prisma.incident.create({
    data: { title: "Network Drop in Warehouse", description: "Wifi signal lost for 10 minutes.", criticality: "LOW", status: "CLOSED", isGxP: false, systemId: switchAsset.id, initiatorId: initiator.id }
  });

  const criticalInc = await prisma.incident.create({
    data: { title: "Data Integrity Failure in Bio-Reactor", description: "LIMS failed to capture timestamped audit data during Phase 2 Mixing.", criticality: "CRITICAL", status: "CAPA_EXECUTION", isGxP: true, systemId: lims.id, initiatorId: initiator.id }
  });

  const capa = await prisma.capa.create({
    data: { incidentId: criticalInc.id, rootCause: "Database timeout during heavy load.", actionPlan: "Migrating LIMS to dedicated server cluster.", isVerified: false, status: "OPEN" }
  });

  // 5. Generate Change Control Workflows (Ready for testing)
  console.log("⚡ Executing active Multi-Stage Change Controls...");

  const draftCr = await prisma.changeRequest.create({
    data: { title: "Update Firewall Rules", description: "Opening port 443 for external vendors.", isNewRequirement: false, isGxP: false, status: "UNDER_ASSESSMENT", authorId: itRep.id, systemId: switchAsset.id }
  });

  const qaCr = await prisma.changeRequest.create({
    data: { title: "Upgrade SAP Database Engine", description: "Moving to HANA 2.0 SPS06.", isNewRequirement: true, isGxP: true, status: "PENDING_QA", impactLevel: "CRITICAL", requiresDowntime: true, authorId: hod.id, systemId: sap.id }
  });

  console.log("✅ E2E Seed Simulation Completed Successfully.");
}

main()
  .catch((e) => {
    console.error("Fatal Error during Database Seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
