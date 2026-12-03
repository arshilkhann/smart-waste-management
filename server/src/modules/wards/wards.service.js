import { prisma } from "../../config/prisma.ts";
import { ApiError } from "../../utils/ApiError.js";

const findWardOrThrow = async (id) => {
  const ward = await prisma.ward.findUnique({ where: { id } });
  if (!ward) throw new ApiError(404, "Ward not found");
  return ward;
};

export const listWards = () =>
  prisma.ward.findMany({
    orderBy: { wardCode: "asc" },
    include: { _count: { select: { areas: true } } },
  });

export const getWard = async (id) => {
  const ward = await prisma.ward.findUnique({
    where: { id },
    include: { areas: { orderBy: { name: "asc" } } },
  });
  if (!ward) throw new ApiError(404, "Ward not found");
  return ward;
};

export const createWard = async (data) => {
  try {
    return await prisma.ward.create({ data });
  } catch (err) {
    if (err.code === "P2002") throw new ApiError(409, "A ward with this code already exists");
    throw err;
  }
};

export const updateWard = async (id, data) => {
  await findWardOrThrow(id);
  try {
    return await prisma.ward.update({ where: { id }, data });
  } catch (err) {
    if (err.code === "P2002") throw new ApiError(409, "A ward with this code already exists");
    throw err;
  }
};

export const deleteWard = async (id) => {
  await findWardOrThrow(id);
  const areaCount = await prisma.area.count({ where: { wardId: id } });
  if (areaCount > 0) {
    throw new ApiError(409, `Cannot delete: this ward still has ${areaCount} area(s). Delete them first.`);
  }
  await prisma.ward.delete({ where: { id } });
};