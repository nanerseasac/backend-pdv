import express from "express"
import * as adminController from "../controllers/admin.controller"
import authMiddleware from "../middleware/auth"
import adminMiddleware from "../middleware/admin"

const router = express.Router()

// Rotas protegidas para admin
router.get("/users", authMiddleware, adminMiddleware, adminController.listUsers)
router.put("/users/:id", authMiddleware, adminMiddleware, adminController.editUser)

// Rotas dinâmicas (admin)
router.get("/dynamic-routes", authMiddleware, adminMiddleware, adminController.listDynamicRoutes)
router.post("/dynamic-routes", authMiddleware, adminMiddleware, adminController.createDynamicRoute)
router.put("/dynamic-routes/:id", authMiddleware, adminMiddleware, adminController.editDynamicRoute)
router.delete("/dynamic-routes/:id", authMiddleware, adminMiddleware, adminController.deleteDynamicRoute)

// Rota pública para leitura das rotas dinâmicas
router.get("/public/dynamic-routes", adminController.publicListDynamicRoutes)

// TODO: Rotas para informações de pagamentos

export default router