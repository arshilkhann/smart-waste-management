import * as complaintService from "./complaints.service.js";
import { listComplaintsQuerySchema, myComplaintsQuerySchema } from "./complaints.validation.js";

export const createComplaint = async (req, res) => {
  const data = await complaintService.createComplaint(req.user.id, req.body, req.file);
  res.status(201).json({ success: true, message: "Complaint submitted successfully", data });
};

export const listMyComplaints = async (req, res) => {
  const query = myComplaintsQuerySchema.parse(req.query); // already validated; parse again to get coerced numbers
  const data = await complaintService.listMyComplaints(req.user.id, query);
  res.status(200).json({ success: true, message: "Complaints fetched successfully", data });
};

export const listAllComplaints = async (req, res) => {
  const query = listComplaintsQuerySchema.parse(req.query);
  const data = await complaintService.listAllComplaints(query);
  res.status(200).json({ success: true, message: "Complaints fetched successfully", data });
};

export const getComplaint = async (req, res) => {
  const data = await complaintService.getComplaint(req.params.id, req.user);
  res.status(200).json({ success: true, message: "Complaint fetched successfully", data });
};

export const updateComplaintStatus = async (req, res) => {
  const data = await complaintService.updateComplaintStatus(req.params.id, req.user, req.body);
  res.status(200).json({ success: true, message: "Complaint status updated successfully", data });
};