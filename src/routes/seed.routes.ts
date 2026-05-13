import express from "express"
import * as seedController from "../controllers/seed.controller"

const router = express.Router()

router.get("/", seedController.seedData)
router.get("/status", seedController.getDatabaseStatus)

export default router
