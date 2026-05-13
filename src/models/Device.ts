import mongoose, { Schema, type Document } from "mongoose"

export interface IDevice extends Document {
  name: string
  registeredAt: Date
  lastUsedAt: Date
  userId: mongoose.Types.ObjectId
}

const DeviceSchema: Schema = new Schema({
  name: { type: String, required: true },
  registeredAt: { type: Date, default: Date.now },
  lastUsedAt: { type: Date, default: Date.now },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
})

export default mongoose.model<IDevice>("Device", DeviceSchema)
