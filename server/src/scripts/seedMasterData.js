import "dotenv/config";
import { prisma } from "../config/prisma.ts";

const wasteTypes = [
  { name: "Dry", description: "Paper, plastic, metal, glass and other recyclable dry waste" },
  { name: "Wet", description: "Kitchen and food waste, other biodegradable waste" },
  { name: "E-waste", description: "Discarded electronic and electrical items" },
  { name: "Hospital", description: "Biomedical waste from hospitals and clinics" },
  { name: "Green", description: "Garden waste, leaves, tree cuttings" },
];

// SAMPLE DATA: verify against official NMC data before presenting
const wards = [
  { wardCode: "NMC-01", name: "Panchavati", areas: ["Panchavati", "Ramwadi"] },
  { wardCode: "NMC-02", name: "Nashik East", areas: ["Dwarka", "Bhadrakali"] },
  { wardCode: "NMC-03", name: "Nashik West", areas: ["College Road", "Gangapur Road"] },
  { wardCode: "NMC-04", name: "New Nashik (CIDCO)", areas: ["CIDCO", "Pathardi Phata"] },
  { wardCode: "NMC-05", name: "Satpur", areas: ["Satpur MIDC", "Ambad"] },
  { wardCode: "NMC-06", name: "Nashik Road", areas: ["Nashik Road", "Jail Road", "Deolali Gaon"] },
];

try {
  for (const wt of wasteTypes) {
    await prisma.wasteType.upsert({
      where: { name: wt.name },
      update: { description: wt.description },
      create: wt,
    });
  }

  let areaTotal = 0;
  for (const w of wards) {
    const ward = await prisma.ward.upsert({
      where: { wardCode: w.wardCode },
      update: { name: w.name },
      create: { wardCode: w.wardCode, name: w.name },
    });

    for (const areaName of w.areas) {
      await prisma.area.upsert({
        where: { name_wardId: { name: areaName, wardId: ward.id } },
        update: {},
        create: { name: areaName, wardId: ward.id },
      });
      areaTotal++;
    }
  }

  console.log(`Master data ready: ${wasteTypes.length} waste types, ${wards.length} wards, ${areaTotal} areas`);
} catch (err) {
  console.error("Seeding failed:", err);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}