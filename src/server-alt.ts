import "dotenv/config"
import "express-async-errors"
import express from "express"
import morgan from "morgan"
import path from "path"
import mongoose from "mongoose"
import connectDB from "./lib/database"

// Importar rotas
import apiRoutes from "./routes/index"
import authRoutes from "./routes/auth.routes"
import seedRoutes from "./routes/seed.routes"

// Importar middleware
import errorHandler from "./middleware/errorHandler"
import corsMiddleware from "./middleware/cors.middleware"

// Inicializar o Express
const app = express()

// Conectar ao MongoDB
connectDB()

// Usar middleware CORS personalizado
app.use(corsMiddleware)

// Adicionar middleware para log de todas as requisições
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url} - Origem: ${req.headers.origin || "Desconhecida"}`)
  next()
})

// Configurar middleware
app.use(express.json())
app.use(morgan("dev"))

// Configurar diretório de uploads
app.use("/uploads", express.static(path.join(__dirname, "..", process.env.UPLOAD_DIR || "uploads")))

// Configurar rotas
app.use("/api", apiRoutes)
app.use("/api/auth", authRoutes)
app.use("/api/seed", seedRoutes)

// Adicionar rota de fallback para /auth para corrigir possíveis problemas de rota
app.use("/auth", (req, res) => {
  res.redirect(`/api${req.originalUrl}`)
})

// Rota de teste
app.get("/", (req, res) => {
  res.json({
    message: "API do Moto Peças PDV está funcionando! (Versão alternativa)",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth",
      seed: "/api/seed",
    },
  })
})

// Middleware de tratamento de erros
app.use(errorHandler)

// Iniciar o servidor
const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`Servidor alternativo rodando na porta ${PORT}`)
  console.log(`Acesse: http://localhost:${PORT}`)
  console.log(`Usando middleware CORS personalizado`)
})

// Lidar com encerramento do processo
process.on("SIGINT", async () => {
  await mongoose.disconnect()
  console.log("Conexão com o banco de dados fechada")
  process.exit(0)
})

process.on("SIGTERM", async () => {
  await mongoose.disconnect()
  console.log("Conexão com o banco de dados fechada")
  process.exit(0)
})
