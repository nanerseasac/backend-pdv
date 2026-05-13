import { Request, Response } from "express"
import User from "../models/User"
import DynamicRoute from "../models/DynamicRoute"

// Listar todos os usuários
export const listUsers = async (req: Request, res: Response) => {
  const users = await User.find()
  res.json({ success: true, users })
}

// Editar usuário
export const editUser = async (req: Request, res: Response) => {
  const { id } = req.params
  const update = req.body
  const user = await User.findByIdAndUpdate(id, update, { new: true })
  if (!user) return res.status(404).json({ success: false, error: "Usuário não encontrado" })
  res.json({ success: true, user })
}

// Listar rotas dinâmicas
export const listDynamicRoutes = async (req: Request, res: Response) => {
  const routes = await DynamicRoute.find()
  res.json({ success: true, routes })
}

// Criar rota dinâmica
export const createDynamicRoute = async (req: Request, res: Response) => {
  const { entity, fields } = req.body
  const exists = await DynamicRoute.findOne({ entity })
  if (exists) return res.status(400).json({ success: false, error: "Entidade já existe" })
  const route = await DynamicRoute.create({ entity, fields, createdBy: (req as any).user._id })
  res.status(201).json({ success: true, route })
}

// Editar rota dinâmica
export const editDynamicRoute = async (req: Request, res: Response) => {
  const { id } = req.params
  const update = req.body
  const route = await DynamicRoute.findByIdAndUpdate(id, { ...update, updatedBy: (req as any).user._id }, { new: true })
  if (!route) return res.status(404).json({ success: false, error: "Rota dinâmica não encontrada" })
  res.json({ success: true, route })
}

// Deletar rota dinâmica
export const deleteDynamicRoute = async (req: Request, res: Response) => {
  const { id } = req.params
  const route = await DynamicRoute.findByIdAndDelete(id)
  if (!route) return res.status(404).json({ success: false, error: "Rota dinâmica não encontrada" })
  res.json({ success: true })
}

// Listar rotas dinâmicas (acesso público)
export const publicListDynamicRoutes = async (req: Request, res: Response) => {
  const routes = await DynamicRoute.find()
  res.json({ success: true, routes })
}

// TODO: Adicionar funções para informações de pagamentos