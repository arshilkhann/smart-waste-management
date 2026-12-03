import { prisma } from "../../config/prisma.ts";
import { ApiError } from "../../utils/ApiError.js";

const DUPLICATE_MSG = "A waste type with this name already exists";

const findWasteTypeOrThrow = async (id) => {
  const wasteType = await prisma.wasteType.findUnique({ where: { id } });
  if (!wasteType) throw new ApiError(404, "Waste type not found");
  return wasteType;
};

export const listWasteTypes = () => prisma.wasteType.findMany({ orderBy: { name: "asc" } });

export const getWasteType = (id) => findWasteTypeOrThrow(id);

export const createWasteType = async (data) => {
  try {
    return await prisma.wasteType.create({ data });
  } catch (err) {
    if (err.code === "P2002") throw new ApiError(409, DUPLICATE_MSG);
    throw err;
  }
};

export const updateWasteType = async (id, data) => {
  await findWasteTypeOrThrow(id);
  try {
    return await prisma.wasteType.update({ where: { id }, data });
  } catch (err) {
    if (err.code === "P2002") throw new ApiError(409, DUPLICATE_MSG);
    throw err;
  }
};

export const deleteWasteType = async (id) => {
  await findWasteTypeOrThrow(id);
  const complaintCount = await prisma.complaint.count({ where: { wasteTypeId: id } });
  if (complaintCount > 0) {
    throw new ApiError(409, `Cannot delete: ${complaintCount} complaint(s) use this waste type`);
  }
  await prisma.wasteType.delete({ where: { id } });
};