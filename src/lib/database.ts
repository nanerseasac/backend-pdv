import mongoose from "mongoose"

const connectDB = async (): Promise<void> => {
  try {
    const mongoURI = process.env.MONGODB_URI || ""

    if (!mongoURI) {
      throw new Error("MONGODB_URI não está definido nas variáveis de ambiente")
    }

    await mongoose.connect(mongoURI)
    console.log("Conexão com MongoDB estabelecida com sucesso")
  } catch (error) {
    console.error("Erro ao conectar ao MongoDB:", error)
    process.exit(1)
  }
}

export default connectDB
