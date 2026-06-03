import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization || "";

    if (!authorization.startsWith("Bearer ")) {
      res.status(401);
      throw new Error("Authentication required.");
    }

    const token = authorization.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "runnova-dev-secret");
    const user = await User.findById(decoded.userId);

    if (!user) {
      res.status(401);
      throw new Error("User session is no longer valid.");
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      res.status(401);
      next(new Error("Session expired. Please log in again."));
      return;
    }

    next(error);
  }
};

