import { prisma } from "../../config/prisma.ts";
import { ApiError } from "../../utils/ApiError.js";

const wardSummary = { select: { id: true, name: true, wardCode: true } };

const findAreaOrThrow = async (id) => {
  const area = await prisma.area.findUnique({ where: { id } });
  if (!area) throw new ApiError(404, "Area not found");
  return area;
};

const ensureWardExists = async (wardId) => {
  const ward = await prisma.ward.findUnique({ where: { id: wardId } });
  if (!ward) throw new ApiError(404, "Ward not found");
};

const DUPLICATE_MSG = "This ward already has an area with that name";

export const listAreas = (wardId) =>
  prisma.area.findMany({
    where: wardId ? { wardId } : {},
    orderBy: { name: "asc" },
    include: { ward: wardSummary },
  });

export const getArea = async (id) => {
  const area = await prisma.area.findUnique({ where: { id }, include: { ward: wardSummary } });
  if (!area) throw new ApiError(404, "Area not found");
  return area;
};

export const createArea = async (data) => {
  await ensureWardExists(data.wardId);
  try {
    return await prisma.area.create({ data, include: { ward: wardSummary } });
  } catch (err) {
    if (err.code === "P2002") throw new ApiError(409, DUPLICATE_MSG);
    throw err;
  }
};

export const updateArea = async (id, data) => {
  await findAreaOrThrow(id);
  if (data.wardId) await ensureWardExists(data.wardId);
  try {
    return await prisma.area.update({ where: { id }, data, include: { ward: wardSummary } });
  } catch (err) {
    if (err.code === "P2002") throw new ApiError(409, DUPLICATE_MSG);
    throw err;
  }
};

export const deleteArea = async (id) => {
  await findAreaOrThrow(id);
  const complaintCount = await prisma.complaint.count({ where: { areaId: id } });
  if (complaintCount > 0) {
    throw new ApiError(409, `Cannot delete: ${complaintCount} complaint(s) use this area`);
  }
  await prisma.area.delete({ where: { id } });
};