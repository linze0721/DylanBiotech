// src/models/UserModel.ts
import mongoose, { Schema, Document, Types } from 'mongoose';
import bcrypt from 'bcryptjs';
import { AdminLevel, Permission } from '../../../types/permissions';

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin'
}

export interface IUser extends Document {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password?: string;
  phone?: string;
  role: UserRole;
  adminLevel?: AdminLevel; // Admin hierarchy level (only for admins)
  adminRoleId?: Types.ObjectId; // Reference to AdminRole
  permissions?: Permission[]; // Custom permissions (only for admins)
  isDeleted?: boolean;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  matchPassword(enteredPassword: string): Promise<boolean>;
  hasPermission(permission: Permission): boolean;
  isSuperAdmin(): boolean;
  isAdmin(): boolean;
}

const userSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: {
    type: String,
    required: false,
    unique: true,
    sparse: true,
    lowercase: true,
    trim: true,
    // Add simple regex validation for email
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
  },
  password: { type: String, required: false },
  role: { type: String, enum: Object.values(UserRole), default: UserRole.USER },
  adminLevel: {
    type: Number,
    enum: [AdminLevel.MODERATOR, AdminLevel.ADMIN, AdminLevel.SUPER_ADMIN],
  },
  adminRoleId: {
    type: Schema.Types.ObjectId,
    ref: 'AdminRole'
  },
  permissions: {
    type: [String],
    enum: Object.values(Permission),
    default: []
  },
  phone: { type: String, unique: true, sparse: true },
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date, default: null },
}, {
  timestamps: true // Automatically manage createdAt and updatedAt
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword: string) {
  if (!this.password) {
    return false;
  }
  return await bcrypt.compare(enteredPassword, this.password);
};

// Check if user has a specific permission
userSchema.methods.hasPermission = function (permission: Permission): boolean {
  if (this.role !== UserRole.ADMIN) return false;

  // Super admin has all permissions
  if (this.adminLevel === AdminLevel.SUPER_ADMIN) return true;

  // Check custom permissions
  return this.permissions && this.permissions.includes(permission);
};

// Check if user is super admin
userSchema.methods.isSuperAdmin = function (): boolean {
  return this.role === UserRole.ADMIN && this.adminLevel === AdminLevel.SUPER_ADMIN;
};

// Check if user is any type of admin
userSchema.methods.isAdmin = function (): boolean {
  return this.role === UserRole.ADMIN;
};

export default mongoose.model<IUser>('User', userSchema);
