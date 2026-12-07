import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { Admin } from '../models/Admin';
import { ApiError } from '../utils/ApiError';

export async function loginAdmin(email: string, password: string) {
  if (!env.jwtSecret) {
    throw new ApiError(500, 'JWT_SECRET is not configured on the server.');
  }

  const admin = await Admin.findOne({ email: email.toLowerCase() });
  if (!admin) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await bcrypt.compare(password, admin.passwordHash);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  const token = jwt.sign(
    { id: admin._id.toString(), email: admin.email, role: admin.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'] }
  );

  return {
    token,
    admin: {
      id: admin._id.toString(),
      name: admin.name,
      email: admin.email,
      lastLoginAt: admin.lastLoginAt,
    },
  };
}

export async function getAdminProfile(adminId: string) {
  const admin = await Admin.findById(adminId).select('-passwordHash').lean();
  if (!admin) {
    throw new ApiError(404, 'Admin profile not found.');
  }
  return admin;
}

export async function updateAdminProfile(adminId: string, name: string, email: string) {
  const existing = await Admin.findOne({
    email: email.toLowerCase(),
    _id: { $ne: adminId },
  });
  if (existing) {
    throw new ApiError(409, 'Email is already in use.');
  }

  const admin = await Admin.findByIdAndUpdate(
    adminId,
    { name, email: email.toLowerCase() },
    { new: true, runValidators: true }
  ).select('-passwordHash');

  if (!admin) {
    throw new ApiError(404, 'Admin account not found.');
  }
  return admin;
}

export async function changeAdminPassword(
  adminId: string,
  currentPassword: string,
  newPassword: string
) {
  const admin = await Admin.findById(adminId);
  if (!admin) {
    throw new ApiError(404, 'Admin account not found.');
  }

  const isMatch = await bcrypt.compare(currentPassword, admin.passwordHash);
  if (!isMatch) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  const salt = await bcrypt.genSalt(12);
  admin.passwordHash = await bcrypt.hash(newPassword, salt);
  await admin.save();
}
