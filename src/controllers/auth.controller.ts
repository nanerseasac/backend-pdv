import type { Request, Response } from "express"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import User from "../models/User"
import StoreInfo from "../models/StoreInfo"
import Subscription from "../models/Subscription"
import Device from "../models/Device"
import type {
  AuthRequest,
  UserRegisterInput,
  UserLoginInput,
  StoreInfoInput,
  PaymentInput,
  DeviceInput,
  PasswordChangeInput,
  ProfileUpdateInput,
} from "../types"

/**
 * Registrar um novo usuário
 */
export const register = async (req: Request, res: Response): Promise<Response> => {
  const { name, email, password, storeInfo } = req.body as UserRegisterInput

  // Validação básica
  if (!name || !email || !password || !storeInfo.storeName || !storeInfo.phone) {
    return res.status(400).json({
      success: false,
      error: "Campos obrigatórios não preenchidos",
    })
  }

  try {
    // Verificar se o email já está em uso
    const existingUser = await User.findOne({ email })

    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: "Email já está em uso",
      })
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(password, 10)

    // Criar usuário
    const user = new User({
      name,
      email,
      password: hashedPassword,
      plan: "free",
      productCount: 0,
      role: "user",
    })

    await user.save()

    // Criar informações da loja
    const newStoreInfo = new StoreInfo({
      storeName: storeInfo.storeName,
      phone: storeInfo.phone,
      address: storeInfo.address || "",
      cnpj: storeInfo.cnpj || "",
      storeEmail: storeInfo.storeEmail || "",
      businessHours: storeInfo.businessHours || "",
      segment: storeInfo.segment || "",
      userId: user._id,
    })

    await newStoreInfo.save()

    // Gerar token JWT
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error("JWT_SECRET não está definido");
    }

    const token = jwt.sign({ userId: user._id }, jwtSecret, {
      expiresIn: process.env.JWT_EXPIRES_IN as any || "7d",
    })

    // Remover senha do objeto de resposta
    const userResponse = {
      id: user._id,
      name: user.name,
      email: user.email,
      plan: user.plan,
      productCount: user.productCount,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      role: user.role,
      storeInfo: newStoreInfo,
    }

    return res.status(201).json({
      success: true,
      data: {
        user: userResponse,
      },
      token,
    })
  } catch (error) {
    console.error("Erro ao registrar usuário:", error)
    return res.status(500).json({
      success: false,
      error: "Erro ao registrar usuário",
    })
  }
}

/**
 * Login de usuário
 */
export const login = async (req: Request, res: Response): Promise<Response> => {
  const { email, password } = req.body as UserLoginInput
  console.log("Email:", email)

  // Validação básica
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      error: "Email e senha são obrigatórios",
    })
  }

  try {
    // Buscar usuário pelo email
    const user = await User.findOne({ email })

    if (!user) {
      return res.status(401).json({
        success: false,
        error: "Credenciais inválidas",
      })
    }

    // Verificar senha
    const passwordMatch = await bcrypt.compare(password, user.password)
    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        error: "Credenciais inválidas",
      })
    }

    // Gerar token JWT
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error("JWT_SECRET não está definido");
    }

    const token = jwt.sign({ userId: user._id, }, jwtSecret, {
      expiresIn: process.env.JWT_EXPIRES_IN as any || "7d",
    })

    return res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
      },
      token,
    })
  } catch (error) {
    console.error("Erro ao fazer login:", error)
    return res.status(500).json({
      success: false,
      error: "Erro ao fazer login",
    })
  }
}

/**
 * Logout de usuário
 */
export const logout = async (req: AuthRequest, res: Response): Promise<Response> => {
  // No backend, não precisamos fazer nada especial para logout
  // O frontend é responsável por remover o token do localStorage
  return res.json({
    success: true,
    message: "Logout realizado com sucesso",
  })
}

/**
 * Obter perfil do usuário
 */
export const getProfile = async (req: AuthRequest, res: Response): Promise<Response> => {
  const userId = req.userId

  if (!userId) {
    return res.status(401).json({
      success: false,
      error: "Usuário não autenticado",
    })
  }

  try {
    // Buscar usuário com informações da loja
    const user = await User.findById(userId)
    if (!user) {
      return res.status(404).json({
        success: false,
        error: "Usuário não encontrado",
      })
    }

    const storeInfo = await StoreInfo.findOne({ userId })

    // Remover senha do objeto de resposta
    const userResponse = {
      id: user._id,
      name: user.name,
      email: user.email,
      plan: user.plan,
      productCount: user.productCount,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      role: user.role,
      storeInfo,
    }

    return res.json({
      success: true,
      data: userResponse,
    })
  } catch (error) {
    console.error("Erro ao obter perfil:", error)
    return res.status(500).json({
      success: false,
      error: "Erro ao obter perfil",
    })
  }
}

/**
 * Atualizar informações da loja
 */
export const updateStoreInfo = async (req: AuthRequest, res: Response): Promise<Response> => {
  const userId = req.userId

  if (!userId) {
    return res.status(401).json({
      success: false,
      error: "Usuário não autenticado",
    })
  }

  const { storeName, phone, address, cnpj, storeEmail, businessHours, segment } = req.body as StoreInfoInput

  // Validação básica
  if (!storeName || !phone) {
    return res.status(400).json({
      success: false,
      error: "Nome da loja e telefone são obrigatórios",
    })
  }

  try {
    // Verificar se o usuário tem informações de loja
    const storeInfo = await StoreInfo.findOne({ userId })

    if (!storeInfo) {
      return res.status(404).json({
        success: false,
        error: "Informações da loja não encontradas",
      })
    }

    // Atualizar informações da loja
    const updatedStoreInfo = await StoreInfo.findOneAndUpdate(
      { userId },
      {
        storeName,
        phone,
        address: address || storeInfo.address,
        cnpj: cnpj || storeInfo.cnpj,
        storeEmail: storeEmail || storeInfo.storeEmail,
        businessHours: businessHours || storeInfo.businessHours,
        segment: segment || storeInfo.segment,
      },
      { new: true },
    )

    return res.json({
      success: true,
      data: updatedStoreInfo,
    })
  } catch (error) {
    console.error("Erro ao atualizar informações da loja:", error)
    return res.status(500).json({
      success: false,
      error: "Erro ao atualizar informações da loja",
    })
  }
}

/**
 * Upload de logo
 */
export const uploadLogo = async (req: AuthRequest, res: Response): Promise<Response> => {
  const userId = req.userId

  if (!userId) {
    return res.status(401).json({
      success: false,
      error: "Usuário não autenticado",
    })
  }

  // Verificar se o arquivo foi enviado
  if (!req.file) {
    return res.status(400).json({
      success: false,
      error: "Nenhum arquivo enviado",
    })
  }

  try {
    // Gerar URL da logo
    const logoUrl = `/uploads/${req.file.filename}`

    // Atualizar a URL da logo no banco de dados
    await StoreInfo.findOneAndUpdate({ userId }, { logoUrl })

    return res.json({
      success: true,
      data: { logoUrl },
    })
  } catch (error) {
    console.error("Erro ao fazer upload da logo:", error)
    return res.status(500).json({
      success: false,
      error: "Erro ao fazer upload da logo",
    })
  }
}

/**
 * Atualizar perfil do usuário
 */
export const updateProfile = async (req: AuthRequest, res: Response): Promise<Response> => {
  const userId = req.userId
  const user = req.user

  if (!userId || !user) {
    return res.status(401).json({
      success: false,
      error: "Usuário não autenticado",
    })
  }

  const { name, email } = req.body as ProfileUpdateInput

  // Validação básica
  if (!name || !email) {
    return res.status(400).json({
      success: false,
      error: "Nome e email são obrigatórios",
    })
  }

  try {
    // Verificar se o email já está em uso por outro usuário
    if (email !== user.email) {
      const existingUser = await User.findOne({ email })

      if (existingUser && existingUser._id && existingUser._id.toString() !== userId) {
        return res.status(400).json({
          success: false,
          error: "Email já está em uso por outro usuário",
        })
      }
    }

    // Atualizar perfil do usuário
    const updatedUser = await User.findByIdAndUpdate(userId, { name, email }, { new: true })

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        error: "Usuário não encontrado",
      })
    }

    return res.json({
      success: true,
      data: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
      },
    })
  } catch (error) {
    console.error("Erro ao atualizar perfil:", error)
    return res.status(500).json({
      success: false,
      error: "Erro ao atualizar perfil",
    })
  }
}

/**
 * Alterar senha
 */
export const changePassword = async (req: AuthRequest, res: Response): Promise<Response> => {
  const userId = req.userId

  if (!userId) {
    return res.status(401).json({
      success: false,
      error: "Usuário não autenticado",
    })
  }

  const { currentPassword, newPassword } = req.body as PasswordChangeInput

  // Validação básica
  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      success: false,
      error: "Senha atual e nova senha são obrigatórias",
    })
  }

  try {
    // Buscar usuário
    const user = await User.findById(userId)

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "Usuário não encontrado",
      })
    }

    // Verificar senha atual
    const passwordMatch = await bcrypt.compare(currentPassword, user.password)
    if (!passwordMatch) {
      return res.status(400).json({
        success: false,
        error: "Senha atual incorreta",
      })
    }

    // Hash da nova senha
    const hashedPassword = await bcrypt.hash(newPassword, 10)

    // Atualizar senha
    await User.findByIdAndUpdate(userId, { password: hashedPassword })

    return res.json({
      success: true,
      message: "Senha alterada com sucesso",
    })
  } catch (error) {
    console.error("Erro ao alterar senha:", error)
    return res.status(500).json({
      success: false,
      error: "Erro ao alterar senha",
    })
  }
}

/**
 * Upgrade de plano
 */
export const upgradePlan = async (req: AuthRequest, res: Response): Promise<Response> => {
  const userId = req.userId

  if (!userId) {
    return res.status(401).json({
      success: false,
      error: "Usuário não autenticado",
    })
  }

  const { paymentMethod, paymentDetails } = req.body as PaymentInput

  // Validação básica
  if (!paymentMethod || !paymentDetails) {
    return res.status(400).json({
      success: false,
      error: "Método de pagamento e detalhes são obrigatórios",
    })
  }

  try {
    // Simulação de processamento de pagamento
    // Em um ambiente real, você integraria com um gateway de pagamento
    const paymentSuccess = Math.random() > 0.1 // 90% de chance de sucesso

    if (!paymentSuccess) {
      return res.status(400).json({
        success: false,
        error: "Erro ao processar pagamento",
      })
    }

    // Calcular data de término do período atual (1 mês a partir de agora)
    const currentPeriodEnd = new Date()
    currentPeriodEnd.setMonth(currentPeriodEnd.getMonth() + 1)

    // Verificar se o usuário já tem uma assinatura
    const existingSubscription = await Subscription.findOne({ userId })

    let subscription

    if (existingSubscription) {
      // Atualizar assinatura existente
      subscription = await Subscription.findOneAndUpdate(
        { userId },
        {
          status: "active",
          currentPeriodEnd,
        },
        { new: true },
      )
    } else {
      // Criar nova assinatura
      subscription = new Subscription({
        status: "active",
        currentPeriodEnd,
        userId,
      })
      await subscription.save()
    }

    // Atualizar plano do usuário
    await User.findByIdAndUpdate(userId, { plan: "paid" })

    return res.json({
      success: true,
      data: {
        plan: "paid",
        subscription: {
          status: subscription?.status,
          currentPeriodEnd: subscription?.currentPeriodEnd,
        },
      },
    })
  } catch (error) {
    console.error("Erro ao fazer upgrade de plano:", error)
    return res.status(500).json({
      success: false,
      error: "Erro ao fazer upgrade de plano",
    })
  }
}

/**
 * Registrar dispositivo
 */
export const registerDevice = async (req: AuthRequest, res: Response): Promise<Response> => {
  const userId = req.userId
  const user = req.user

  if (!userId || !user) {
    return res.status(401).json({
      success: false,
      error: "Usuário não autenticado",
    })
  }

  const { name } = req.body as DeviceInput

  // Validação básica
  if (!name) {
    return res.status(400).json({
      success: false,
      error: "Nome do dispositivo é obrigatório",
    })
  }

  try {
    // Verificar limite de dispositivos
    const deviceCount = await Device.countDocuments({ userId })

    // Limite de dispositivos baseado no plano
    const deviceLimit = user.plan === "paid" ? 5 : 2

    if (deviceCount >= deviceLimit) {
      return res.status(400).json({
        success: false,
        error: `Limite de ${deviceLimit} dispositivos atingido`,
      })
    }

    // Registrar novo dispositivo
    const device = new Device({
      name,
      userId,
      registeredAt: new Date(),
      lastUsedAt: new Date(),
    })

    await device.save()

    return res.json({
      success: true,
      data: {
        deviceId: device._id,
        name: device.name,
        registeredAt: device.registeredAt,
      },
    })
  } catch (error) {
    console.error("Erro ao registrar dispositivo:", error)
    return res.status(500).json({
      success: false,
      error: "Erro ao registrar dispositivo",
    })
  }
}
