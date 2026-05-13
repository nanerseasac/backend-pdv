import type { Response, NextFunction } from "express"
import type { AuthRequest } from "../types"

export default (req: AuthRequest, res: Response, next: NextFunction): void | Response => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ success: false, error: "Acesso restrito a administradores" })
  }
  next()
}