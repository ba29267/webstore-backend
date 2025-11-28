import jwt from "jsonwebtoken";

export const authenticateToken = (req, res, next) => {
  const header = req.headers.authorization;
  const token = header?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role, iat, exp }
    next();
  } catch (err) {
    return res.status(403).json({ message: "Invalid token" });
  }
};
