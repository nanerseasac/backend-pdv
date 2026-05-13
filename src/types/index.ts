import type { Request } from "express"
import type { IUser } from "../models/User"

export interface AuthRequest extends Request {
  user?: IUser
  userId?: string
}

export interface StoreInfoInput {
  storeName: string
  phone: string
  address?: string
  cnpj?: string
  storeEmail?: string
  businessHours?: string
  segment?: string
}

export interface UserRegisterInput {
  name: string
  email: string
  password: string
  storeInfo: StoreInfoInput
}

export interface UserLoginInput {
  email: string
  password: string
}

export interface PaymentDetails {
  cardNumber?: string
  expiryDate?: string
  cvv?: string
  [key: string]: any
}

export interface PaymentInput {
  paymentMethod: string
  paymentDetails: PaymentDetails
}

export interface DeviceInput {
  name: string
}

export interface PasswordChangeInput {
  currentPassword: string
  newPassword: string
}

export interface ProfileUpdateInput {
  name: string
  email: string
}
