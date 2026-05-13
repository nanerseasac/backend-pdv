import type { Request, Response, NextFunction } from "express"
import mongoose from "mongoose"

interface ValidationError extends Error {
  name: "ValidationError"
}

/**
 * Middleware para tratamento de erros
 */
export default (err: Error, req: Request, res: Response, next: NextFunction): Response => {
  console.error("Erro:", err)

  // Verificar se é um erro do Mongoose
  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({
      success: false,
      error: err.message,
    })
  }

  // Erro de validação
  if (err.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      error: err.message,
    })
  }

  // Erro de duplicação (código 11000 no MongoDB)
  if (err.name === "MongoServerError" && (err as any).code === 11000) {
    return res.status(400).json({
      success: false,
      error: "Já existe um registro com este valor único",
    })
  }

  // Erro genérico
  return res.status(500).json({
    success: false,
    error: "Erro interno do servidor",
  })
}
