import { Router } from "express"
import authRoutes from "./auth.routes"
import seedRoutes from "./seed.routes"
import adminRoutes from "./admin.routes"

const router = Router()

// Registrar todas as rotas
router.use("/auth", authRoutes)
router.use("/seed", seedRoutes)
router.use("/admin", adminRoutes)

// Rota para verificar todas as rotas registradas
router.get("/routes", (req, res) => {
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
                        .replace(/\\\//g, "/") || "")
                extractRoutes(layer.handle.stack, newBase)
            }
        })
    }

    // Extrair rotas do router principal
    extractRoutes(router.stack)

    res.json({
        success: true,
        routes,
    })
})

export default router
