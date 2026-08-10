import { prisma } from "@/lib/prisma";

export async function getUserAddresses(userId: string) {
  return prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    include: { city: true },
  });
}

export async function getPickupPointsByCity(cityId: string) {
  return prisma.pickupPoint.findMany({
    where: { cityId, isActive: true },
    orderBy: { name: "asc" },
  });
}
