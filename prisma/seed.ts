import { PrismaClient } from "@prisma/client";
import { addHours } from "date-fns";
import { randomUUID } from "crypto";

const prisma = new PrismaClient();

const tables = [
  { id: "R1", name: "R1", capacity: 8, area: "Restaurant" },
  { id: "R3", name: "R3", capacity: 4, area: "Restaurant" },
  { id: "R5", name: "R5", capacity: 6, area: "Restaurant" },
  { id: "R6", name: "R6", capacity: 6, area: "Restaurant" },
  { id: "R7", name: "R7", capacity: 6, area: "Restaurant" },
  { id: "R8", name: "R8", capacity: 6, area: "Restaurant" },
  { id: "R9", name: "R9", capacity: 10, area: "Restaurant" },
  { id: "R10", name: "R10", capacity: 8, area: "Restaurant" },
  { id: "R11", name: "R11", capacity: 4, area: "Restaurant" },
];

const sampleReservations = () => {
  const referenceDay = "2025-02-15";
  const slots = [
    {
      tableId: "R1",
      start: new Date(`${referenceDay}T18:00:00`),
      guest: {
        firstName: "Anna",
        lastName: "Hofbauer",
        phone: "+43 664 1111111",
        email: "anna@example.com",
        personCount: 6,
      },
    },
    {
      tableId: "R9",
      start: new Date(`${referenceDay}T19:00:00`),
      guest: {
        firstName: "Lukas",
        lastName: "Gruber",
        phone: "+43 664 2222222",
        email: "lukas@example.com",
        personCount: 8,
      },
    },
    {
      tableId: "R5",
      start: new Date(`${referenceDay}T20:30:00`),
      guest: {
        firstName: "Maria",
        lastName: "Aigner",
        phone: "+43 664 3333333",
        email: "maria@example.com",
        personCount: 4,
      },
    },
  ];

  return slots.map((slot) => ({
    id: randomUUID(),
    tableId: slot.tableId,
    firstName: slot.guest.firstName,
    lastName: slot.guest.lastName,
    phone: slot.guest.phone,
    email: slot.guest.email,
    personCount: slot.guest.personCount,
    startTime: slot.start,
    endTime: addHours(slot.start, 2),
  }));
};

async function main() {
  await prisma.reservation.deleteMany();
  await prisma.table.deleteMany();

  await prisma.table.createMany({ data: tables });
  await prisma.reservation.createMany({ data: sampleReservations() });
}

main()
  .catch((error) => {
    console.error("Seed failed", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
