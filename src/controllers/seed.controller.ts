import type { Request, Response } from "express"
import bcrypt from "bcryptjs"
import mongoose from "mongoose"
import User from "../models/User"
import StoreInfo from "../models/StoreInfo"
import Subscription from "../models/Subscription"
import Device from "../models/Device"

/**
 * Seed de dados
 */
export const seedData = async (req: Request, res: Response): Promise<Response> => {
  try {
    // Verificar se já existem dados no banco
    const userCount = await User.countDocuments()

    // Se já existirem dados e não foi solicitado recriar, retornar informação
    const recreate = req.query.recreate === "true"
    if (userCount > 0 && !recreate) {
      return res.json({
        success: true,
        message: `Já existem ${userCount} usuários no banco de dados. Para recriar os dados, use ?recreate=true`,
        existingData: true,
        count: userCount,
      })
    }

    // Se foi solicitado recriar, limpar dados existentes
    if (recreate) {
      await Device.deleteMany({})
      await Subscription.deleteMany({})
      await StoreInfo.deleteMany({})
      await User.deleteMany({})
    }

    const now = new Date()
    const oneMonthLater = new Date(now)
    oneMonthLater.setMonth(oneMonthLater.getMonth() + 1)

    // Usuários de demonstração
    const users = [
      {
        name: "Admin Demo",
        email: "admin@motopecas.com",
        password: await bcrypt.hash("admin123", 10),
        plan: "free",
        productCount: 15,
        storeInfo: {
          storeName: "Moto Peças Demo",
          phone: "(11) 99999-9999",
          address: "Rua das Motos, 123",
          cnpj: "12.345.678/0001-90",
          storeEmail: "contato@motopecas.com",
          businessHours: "Segunda a Sexta: 8h às 18h",
          segment: "Peças para motos",
          logoUrl: "/uploads/demo-logo.png",
        },
        devices: [
          {
            name: "Computador Principal",
          },
          {
            name: "Tablet do Caixa",
          },
        ],
      },
      {
        name: "João Silva",
        email: "joao@motopecas.com",
        password: await bcrypt.hash("joao123", 10),
        plan: "paid",
        productCount: 150,
        storeInfo: {
          storeName: "Moto Peças Silva",
          phone: "(21) 98888-7777",
          address: "Av. Brasil, 500",
          cnpj: "98.765.432/0001-10",
          storeEmail: "contato@motopecassilva.com",
          businessHours: "Segunda a Sábado: 9h às 19h",
          segment: "Peças para motos esportivas",
          logoUrl: "/uploads/silva-logo.png",
        },
        subscription: {
          status: "active",
          currentPeriodEnd: oneMonthLater,
        },
        devices: [
          {
            name: "Computador da Loja",
          },
          {
            name: "Celular do Gerente",
          },
          {
            name: "Tablet de Vendas",
          },
        ],
      },
      {
        name: "Maria Oliveira",
        email: "maria@motopecas.com",
        password: await bcrypt.hash("maria123", 10),
        plan: "free",
        productCount: 8,
        storeInfo: {
          storeName: "Moto Peças Oliveira",
          phone: "(31) 97777-6666",
          address: "Rua das Oficinas, 45",
          cnpj: "45.678.901/0001-23",
          storeEmail: "contato@motopecasoliveira.com",
          businessHours: "Segunda a Sexta: 8h às 17h",
          segment: "Peças para motos custom",
          logoUrl: null,
        },
        devices: [
          {
            name: "Computador da Loja",
          },
        ],
      },
    ]

    // Criar usuários e relacionamentos
    for (const userData of users) {
      // Criar usuário
      const user = new User({
        name: userData.name,
        email: userData.email,
        password: userData.password,
        plan: userData.plan,
        productCount: userData.productCount,
        createdAt: now,
        updatedAt: now,
      })

      await user.save()

      // Criar informações da loja
      const storeInfo = new StoreInfo({
        storeName: userData.storeInfo.storeName,
        phone: userData.storeInfo.phone,
        address: userData.storeInfo.address,
        cnpj: userData.storeInfo.cnpj,
        storeEmail: userData.storeInfo.storeEmail,
        businessHours: userData.storeInfo.businessHours,
        segment: userData.storeInfo.segment,
        logoUrl: userData.storeInfo.logoUrl,
        createdAt: now,
        updatedAt: now,
        userId: user._id,
      })

      await storeInfo.save()

      // Criar assinatura (se existir)
      if (userData.subscription) {
        const subscription = new Subscription({
          status: userData.subscription.status,
          currentPeriodEnd: userData.subscription.currentPeriodEnd,
          createdAt: now,
          updatedAt: now,
          userId: user._id,
        })

        await subscription.save()
      }

      // Criar dispositivos
      if (userData.devices && userData.devices.length > 0) {
        for (const deviceData of userData.devices) {
          const device = new Device({
            name: deviceData.name,
            registeredAt: now,
            lastUsedAt: now,
            userId: user._id,
          })

          await device.save()
        }
      }
    }

    // Contar registros criados
    const counts = {
      users: await User.countDocuments(),
      storeInfo: await StoreInfo.countDocuments(),
      subscriptions: await Subscription.countDocuments(),
      devices: await Device.countDocuments(),
    }

    return res.json({
      success: true,
      message: "Dados de demonstração criados com sucesso",
      data: counts,
    })
  } catch (error) {
    console.error("Erro ao criar dados de demonstração:", error)
    return res.status(500).json({
      success: false,
      error: "Falha ao criar dados de demonstração",
    })
  }
}

/**
 * Obter status do banco de dados
 */
export const getDatabaseStatus = async (req: Request, res: Response): Promise<Response> => {
  try {
    // Verificar status do banco de dados
    const collections = ["User", "StoreInfo", "Subscription", "Device"]
    const counts: Record<string, number> = {}

    for (const collection of collections) {
      const model = mongoose.model(collection)
      counts[collection] = await model.countDocuments()
    }

    // Obter amostra de dados (limitado a 5 registros por tabela)
    const samples: Record<string, any[]> = {}

    for (const collection of collections) {
      const model = mongoose.model(collection)
      const data = await model.find().limit(5)

      // Remover senhas dos usuários
      if (collection === "User") {
        data.forEach((user: any) => {
          user = user.toObject()
          delete user.password
        })
      }

      samples[collection] = data
    }

    return res.json({
      success: true,
      message: "Status do banco de dados",
      counts,
      samples,
    })
  } catch (error) {
    console.error("Erro ao verificar status do banco de dados:", error)
    return res.status(500).json({
      success: false,
      error: "Erro ao verificar status do banco de dados",
    })
  }
}
