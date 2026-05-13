import mongoose, { Schema, type Document } from "mongoose"

export interface IStoreInfo extends Document {
  storeName: string
  phone: string
  address?: string
  cnpj?: string
  storeEmail?: string
  businessHours?: string
  segment?: string
  logoUrl?: string
  userId: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const StoreInfoSchema: Schema = new Schema(
  {
    storeName: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String },
    cnpj: { type: String },
    storeEmail: { type: String },
    businessHours: { type: String },
    segment: { type: String },
    logoUrl: { type: String },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  },
  { timestamps: true },
)

export default mongoose.model<IStoreInfo>("StoreInfo", StoreInfoSchema)
