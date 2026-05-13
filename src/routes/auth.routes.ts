import express from "express"
import * as authController from "../controllers/auth.controller"
import authMiddleware from "../middleware/auth"
import upload from "../middleware/upload"

const router = express.Router()

// Rotas públicas
router.post("/register", authController.register)
router.post("/login", authController.login)

// Rotas protegidas
router.get("/logout", authMiddleware, authController.logout)
router.get("/me", authMiddleware, authController.getProfile)
router.put("/store-info", authMiddleware, authController.updateStoreInfo)
router.post("/upload-logo", authMiddleware, upload.single("logo"), authController.uploadLogo)
router.put("/profile", authMiddleware, authController.updateProfile)
router.put("/change-password", authMiddleware, authController.changePassword)
router.post("/upgrade-plan", authMiddleware, authController.upgradePlan)
router.post("/register-device", authMiddleware, authController.registerDevice)

export default router
