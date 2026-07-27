import jwt from "jsonwebtoken";

export const JWT_SECRET = process.env.JWT_SECRET || "connectify_secret_key_jwt_2026";

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization || req.headers["x-access-token"];

  let token;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
  } else if (authHeader) {
    token = authHeader;
  } else if (req.query && req.query.token) {
    token = req.query.token;
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Access Denied: No authentication token provided.",
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      message: "Forbidden: Invalid or expired authentication token.",
    });
  }
};

export default verifyToken;
