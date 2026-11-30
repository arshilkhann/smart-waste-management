import { registerCitizen } from "./auth.service.js";
import { loginUser } from "./auth.service.js" ;

export const register = async (req, res) => {
  const user = await registerCitizen(req.body);
  res.status(201).json({
    success: true,
    message: "Registration successful",
    data: { user },
  });
};

export const login = async (req, res) => {
  const { user, token } = await loginUser(req.body);
  res.json({ success: true, message: "Login successful", data: { user, token } });
};

export const me = async (req, res) => {
  res.json({ success: true, data: { user: req.user } });
};