import mongoose, { Schema, type Document } from "mongoose"

export interface IUser extends Document {
  name: string
  email: string
  password: string
  plan: "free" | "paid"
  productCount: number
  createdAt: Date
  updatedAt: Date
  role?: "user" | "admin"
}

const UserSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    plan: { type: String, enum: ["free", "paid"], default: "free" },
    productCount: { type: Number, default: 0 },
    role: { type: String, enum: ["user", "admin"], default: "user" },
  },
  { timestamps: true },
)

export default mongoose.model<IUser>("User", UserSchema)
