import type { Response, NextFunction } from "express"
import jwt from "jsonwebtoken"
import User from "../models/User"
import type { AuthRequest } from "../types"

interface JwtPayload {
  userId: string
}

/**
 * Middleware para verificar se o usuário está autenticado
 */
export default async (req: AuthRequest, res: Response, next: NextFunction): Promise<void | Response> => {
  try {
    // Verificar se o token foi fornecido
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, error: "Token não fornecido" })
    }

    // Extrair o token
    const token = authHeader.split(" ")[1]

    // Verificar o token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "") as JwtPayload
    if (!decoded || !decoded.userId) {
      return res.status(401).json({ success: false, error: "Token inválido" })
    }

    // Verificar se o usuário existe
    const user = await User.findById(decoded.userId)

    if (!user) {
      return res.status(401).json({ success: false, error: "Usuário não encontrado" })
    }

    // Adicionar o usuário ao objeto de requisição
    req.user = user
    req.userId = user.id

    next()
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ success: false, error: "Token expirado" })
    }
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ success: false, error: "Token inválido" })
    }
    return res.status(401).json({ success: false, error: "Erro de autenticação" })
  }
}
