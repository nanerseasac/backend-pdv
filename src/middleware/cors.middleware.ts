import type { Request, Response, NextFunction } from "express"

/**
 * Middleware para configurar cabeçalhos CORS manualmente
 */
export default function corsMiddleware(req: Request, res: Response, next: NextFunction) {
  // Obter a origem da requisição
  const origin = req.headers.origin || ""

  // Lista de origens permitidas
  const allowedOrigins = process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(",")
    : ["http://localhost:3000", "https://v0-moto-pecas-sistema.vercel.app", "https://simplificando-pdv.vercel.app"]

  // Verificar se a origem está na lista de permitidas
  if (allowedOrigins.includes(origin)) {
    // Configurar cabeçalhos CORS
    res.header("Access-Control-Allow-Origin", origin)
    res.header("Access-Control-Allow-Credentials", "true")
    res.header(
      "Access-Control-Allow-Headers",
      "Origin, X-Requested-With, Content-Type, Accept, Authorization, cache-control",
    )
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")

    // Lidar com requisições preflight OPTIONS
    if (req.method === "OPTIONS") {
      console.log(`Requisição preflight OPTIONS recebida de ${origin}`)
      return res.status(200).end()
    }
  }

  next()
}
