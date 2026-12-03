import * as areaService from "./areas.service.js";

export const listAreas = async (req, res) => {
  const data = await areaService.listAreas(req.query.wardId);
  res.status(200).json({ success: true, message: "Areas fetched successfully", data });
};

export const getArea = async (req, res) => {
  const data = await areaService.getArea(req.params.id);
  res.status(200).json({ success: true, message: "Area fetched successfully", data });
};

export const createArea = async (req, res) => {
  const data = await areaService.createArea(req.body);
  res.status(201).json({ success: true, message: "Area created successfully", data });
};

export const updateArea = async (req, res) => {
  const data = await areaService.updateArea(req.params.id, req.body);
  res.status(200).json({ success: true, message: "Area updated successfully", data });
};

export const deleteArea = async (req, res) => {
  await areaService.deleteArea(req.params.id);
  res.status(200).json({ success: true, message: "Area deleted successfully", data: null });
};