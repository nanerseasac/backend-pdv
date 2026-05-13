import mongoose, { Schema, type Document } from "mongoose"

export interface ISubscription extends Document {
  status: string
  currentPeriodEnd: Date
  userId: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const SubscriptionSchema: Schema = new Schema(
  {
    status: { type: String, enum: ["active", "canceled", "expired"], required: true },
    currentPeriodEnd: { type: Date, required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  },
  { timestamps: true },
)

export default mongoose.model<ISubscription>("Subscription", SubscriptionSchema)
