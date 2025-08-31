import jwt from "jsonwebtoken";
import { NextFunction, Request, Response } from "express";
import { parseCookies } from "../utils";

interface RequestWithUserID extends Request {
  userID?: string;
}

export default function authMiddleware(
  req: RequestWithUserID,
  res: Response,
  next: NextFunction,
) {
	const token = parseCookies(req.headers.cookie || "")["auth"];

  if (!token) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as {
      userId: string;
    };

    req.userID = decoded.userId;
    next();
  } catch (error) {
    res.status(401).json(error);
  }
}
