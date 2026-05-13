import "dotenv/config"
import "express-async-errors"
import express from "express"
import cors from "cors"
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

// Inicializar o Express
const app = express()

// Conectar ao MongoDB
connectDB()

// Configurar CORS com opções específicas
const allowedOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(",")
  : ["http://localhost:3000", "https://v0-moto-pecas-sistema.vercel.app", "https://simplificando-pdv.vercel.app"]

console.log("Origens permitidas para CORS:", allowedOrigins.join(", "))

// Configurar middleware CORS antes de qualquer outro middleware
app.use(
  cors({
    origin: (origin, callback) => {
      // Permitir requisições sem origem (como apps mobile ou curl)
      if (!origin) return callback(null, true)

      if (allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true)
      } else {
        console.log(`Origem bloqueada pelo CORS: ${origin}`)
        callback(new Error("Não permitido pela política de CORS"))
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "cache-control",
      "x-requested-with",
      "accept",
      "origin",
      "Access-Control-Allow-Origin",
      "Access-Control-Allow-Headers",
      "X-Requested-With",
    ],
    exposedHeaders: ["Content-Length", "X-Foo", "X-Bar"],
    maxAge: 86400, // 24 horas em segundos - tempo que o navegador pode armazenar em cache a resposta preflight
  }),
)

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

// Rota para listar todas as rotas registradas
app.get("/debug/routes", (req, res) => {
  const routes: { path: string; methods: string[] }[] = []

  // Função para extrair rotas recursivamente
  function extractRoutes(stack: any[], basePath = "") {
    stack.forEach((layer) => {
      if (layer.route) {
        // É uma rota
        const methods = Object.keys(layer.route.methods).map((m) => m.toUpperCase())
        routes.push({
          path: basePath + layer.route.path,
          methods,
        })
      } else if (layer.name === "router" && layer.handle.stack) {
        // É um router
        const newBase =
          basePath +
          (layer.regexp
            .toString()
            .match(/^\/\^\\(.*)\\\//)?.[1]
            ?.replace(/\\\//g, "/") || "")
        extractRoutes(layer.handle.stack, newBase)
      }
    })
  }

  // Extrair rotas do app
  extractRoutes(app._router.stack)

  res.json({
    success: true,
    routes: routes.sort((a, b) => a.path.localeCompare(b.path)),
  })
})

// Rota específica para testar CORS
app.options("/api/auth/login", (req, res) => {
  res.header("Access-Control-Allow-Origin", req.headers.origin)
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization, cache-control")
  res.header("Access-Control-Allow-Methods", "POST, OPTIONS")
  res.header("Access-Control-Allow-Credentials", "true")
  res.status(200).end()
})

// Rota de teste
app.get("/", (req, res) => {
  res.json({
    message: "API do Moto Peças PDV está funcionando!",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth",
      seed: "/api/seed",
      debug: "/debug/routes",
    },
  })
})

// Middleware de tratamento de erros
app.use(errorHandler)

// Iniciar o servidor
const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`)
  console.log(`Acesse: http://localhost:${PORT}`)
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
