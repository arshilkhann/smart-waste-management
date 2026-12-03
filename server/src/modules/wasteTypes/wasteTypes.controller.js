import * as wasteTypeService from "./wasteTypes.service.js";

export const listWasteTypes = async (req, res) => {
  const data = await wasteTypeService.listWasteTypes();
  res.status(200).json({ success: true, message: "Waste types fetched successfully", data });
};

export const getWasteType = async (req, res) => {
  const data = await wasteTypeService.getWasteType(req.params.id);
  res.status(200).json({ success: true, message: "Waste type fetched successfully", data });
};

export const createWasteType = async (req, res) => {
  const data = await wasteTypeService.createWasteType(req.body);
  res.status(201).json({ success: true, message: "Waste type created successfully", data });
};

export const updateWasteType = async (req, res) => {
  const data = await wasteTypeService.updateWasteType(req.params.id, req.body);
  res.status(200).json({ success: true, message: "Waste type updated successfully", data });
};

export const deleteWasteType = async (req, res) => {
  await wasteTypeService.deleteWasteType(req.params.id);
  res.status(200).json({ success: true, message: "Waste type deleted successfully", data: null });
};