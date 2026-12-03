import * as wardService from "./wards.service.js";

export const listWards = async (req, res) => {
  const data = await wardService.listWards();
  res.status(200).json({ success: true, message: "Wards fetched successfully", data });
};

export const getWard = async (req, res) => {
  const data = await wardService.getWard(req.params.id);
  res.status(200).json({ success: true, message: "Ward fetched successfully", data });
};

export const createWard = async (req, res) => {
  const data = await wardService.createWard(req.body);
  res.status(201).json({ success: true, message: "Ward created successfully", data });
};

export const updateWard = async (req, res) => {
  const data = await wardService.updateWard(req.params.id, req.body);
  res.status(200).json({ success: true, message: "Ward updated successfully", data });
};

export const deleteWard = async (req, res) => {
  await wardService.deleteWard(req.params.id);
  res.status(200).json({ success: true, message: "Ward deleted successfully", data: null });
};