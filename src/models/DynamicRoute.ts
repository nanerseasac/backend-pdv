import mongoose, { Schema, Document } from "mongoose"

export interface IDynamicField {
  nome: string
  tipo: string
}

export interface IDynamicRoute extends Document {
  entity: string
  fields: IDynamicField[]
  createdBy: mongoose.Types.ObjectId
  updatedBy?: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const DynamicFieldSchema = new Schema<IDynamicField>({
  nome: { type: String, required: true },
  tipo: { type: String, required: true },
})

const DynamicRouteSchema = new Schema<IDynamicRoute>({
  entity: { type: String, required: true, unique: true },
  fields: { type: [DynamicFieldSchema], required: true },
  createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true })

export default mongoose.model<IDynamicRoute>("DynamicRoute", DynamicRouteSchema)