import "dotenv/config"
import mongoose from "mongoose"
import bcrypt from "bcryptjs"
import User from "../models/User"
import StoreInfo from "../models/StoreInfo"
import Subscription from "../models/Subscription"
import Device from "../models/Device"
import connectDB from "../lib/database"

const seedDatabase = async () => {
  try {
    // Conectar ao banco de dados
    await connectDB()

    console.log("Limpando banco de dados...")
    await Device.deleteMany({})
    await Subscription.deleteMany({})
    await StoreInfo.deleteMany({})
    await User.deleteMany({})

    const now = new Date()
    const oneMonthLater = new Date(now)
    oneMonthLater.setMonth(oneMonthLater.getMonth() + 1)

    console.log("Criando dados de demonstração...")

    // Usuários de demonstração
    const users = [
      {
        name: "Admin Demo",
        email: "admin@motopecas.com",
        password: await bcrypt.hash("admin123", 10),
        plan: "free",
        productCount: 15,
        role: "admin",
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
        role: "user",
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
        role: "user",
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
      console.log(`Criando usuário: ${userData.name}`)

      // Criar usuário
      const user = new User({
        name: userData.name,
        email: userData.email,
        password: userData.password,
        plan: userData.plan,
        productCount: userData.productCount,
        role: userData.role,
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
        userId: user._id,
      })

      await storeInfo.save()

      // Criar assinatura (se existir)
      if (userData.subscription) {
        const subscription = new Subscription({
          status: userData.subscription.status,
          currentPeriodEnd: userData.subscription.currentPeriodEnd,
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

    console.log("Dados de demonstração criados com sucesso:")
    console.log(counts)

    await mongoose.disconnect()
    console.log("Conexão com o banco de dados fechada")
  } catch (error) {
    console.error("Erro ao criar dados de demonstração:", error)
    process.exit(1)
  }
}

seedDatabase()
