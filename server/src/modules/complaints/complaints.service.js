import { prisma } from "../../config/prisma.ts";
import { ApiError } from "../../utils/ApiError.js";

const baseInclude = {
  area: { select: { id: true, name: true, ward: { select: { id: true, name: true, wardCode: true } } } },
  wasteType: { select: { id: true, name: true } },
  createdBy: { select: { id: true, fullName: true } },
  assignedTo: { select: { id: true, fullName: true } },
};

const detailInclude = {
  ...baseInclude,
  statusHistory: {
    orderBy: { createdAt: "asc" },
    include: { changedBy: { select: { id: true, fullName: true, role: true } } },
  },
};

// Allowed status moves. ASSIGNED is reached only through the assignment endpoint (next step).
const TRANSITIONS = {
  SUBMITTED: ["UNDER_REVIEW", "REJECTED"],
  UNDER_REVIEW: ["ASSIGNED", "REJECTED"],
  ASSIGNED: ["IN_PROGRESS"],
  IN_PROGRESS: ["PENDING_VERIFICATION"],
  PENDING_VERIFICATION: ["RESOLVED", "IN_PROGRESS"], // IN_PROGRESS = sent back for rework
  RESOLVED: [],
  REJECTED: [],
};

const DRIVER_ALLOWED = ["IN_PROGRESS", "PENDING_VERIFICATION"];

export const createComplaint = async (userId, data, file) => {
  const [area, wasteType] = await Promise.all([
    prisma.area.findUnique({ where: { id: data.areaId } }),
    prisma.wasteType.findUnique({ where: { id: data.wasteTypeId } }),
  ]);
  if (!area) throw new ApiError(404, "Area not found");
  if (!wasteType) throw new ApiError(404, "Waste type not found");

  // One nested create = complaint + first history row, saved together or not at all
  return prisma.complaint.create({
    data: {
      title: data.title,
      description: data.description,
      address: data.address,
      latitude: data.latitude,
      longitude: data.longitude,
      imageUrl: file ? `/uploads/complaints/${file.filename}` : null,
      createdById: userId,
      areaId: data.areaId,
      wasteTypeId: data.wasteTypeId,
      statusHistory: {
        create: { newStatus: "SUBMITTED", note: "Complaint submitted", changedById: userId },
      },
    },
    include: detailInclude,
  });
};

const paginate = async (where, { page, limit }) => {
  const [items, total] = await prisma.$transaction([
    prisma.complaint.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: baseInclude,
    }),
    prisma.complaint.count({ where }),
  ]);
  return { items, page, limit, total };
};

export const listMyComplaints = (userId, query) =>
  paginate({ createdById: userId, ...(query.status && { status: query.status }) }, query);

export const listAllComplaints = (query) => {
  const where = {
    ...(query.status && { status: query.status }),
    ...(query.priority && { priority: query.priority }),
    ...(query.wasteTypeId && { wasteTypeId: query.wasteTypeId }),
    ...(query.areaId && { areaId: query.areaId }),
    ...(query.wardId && { area: { wardId: query.wardId } }),
  };
  return paginate(where, query);
};

export const getComplaint = async (id, user) => {
  const complaint = await prisma.complaint.findUnique({ where: { id }, include: detailInclude });
  // 404 (not 403) so people cannot probe which ids exist
  if (!complaint) throw new ApiError(404, "Complaint not found");
  if (user.role === "CITIZEN" && complaint.createdById !== user.id) throw new ApiError(404, "Complaint not found");
  if (user.role === "DRIVER" && complaint.assignedToId !== user.id) throw new ApiError(404, "Complaint not found");
  return complaint;
};

export const updateComplaintStatus = async (id, user, { status, note }) => {
  const complaint = await prisma.complaint.findUnique({ where: { id } });
  if (!complaint) throw new ApiError(404, "Complaint not found");
  if (user.role === "DRIVER" && complaint.assignedToId !== user.id) throw new ApiError(404, "Complaint not found");

  if (status === "ASSIGNED") {
    throw new ApiError(400, "Use the assignment endpoint to assign a driver");
  }
  if (!(TRANSITIONS[complaint.status] ?? []).includes(status)) {
    throw new ApiError(409, `Cannot change status from ${complaint.status} to ${status}`);
  }
  if (user.role === "DRIVER" && !DRIVER_ALLOWED.includes(status)) {
    throw new ApiError(403, "You do not have permission to set this status");
  }

  return prisma.$transaction(async (tx) => {
    // The old status in the WHERE guards against two people changing it at the same moment
    const { count } = await tx.complaint.updateMany({
      where: { id, status: complaint.status },
      data: { status },
    });
    if (count === 0) {
      throw new ApiError(409, "The complaint status was changed by someone else. Reload and try again.");
    }
    await tx.complaintStatusHistory.create({
      data: { complaintId: id, previousStatus: complaint.status, newStatus: status, note, changedById: user.id },
    });
    return tx.complaint.findUnique({ where: { id }, include: detailInclude });
  });
};