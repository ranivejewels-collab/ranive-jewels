import { NextFunction, Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import {
  changeAdminPassword,
  getAdminProfile,
  loginAdmin,
  updateAdminProfile,
} from '../services/auth.service';
import { env } from '../config/env';

export async function loginController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { email, password } = req.body;
    const result = await loginAdmin(email, password);

    res.cookie('ranive_admin_token', result.token, {
      httpOnly: true,
      secure: env.isProd,
      sameSite: env.isProd ? 'none' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function logoutController(_req: Request, res: Response): Promise<void> {
  res.clearCookie('ranive_admin_token', {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? 'none' : 'lax',
  });
  res.status(200).json({ success: true, message: 'Logged out successfully.' });
}

export async function meController(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const profile = await getAdminProfile(req.admin!.id);
    res.status(200).json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
}

export async function updateProfileController(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const updated = await updateAdminProfile(req.admin!.id, req.body.name, req.body.email);
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function changePasswordController(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await changeAdminPassword(
      req.admin!.id,
      req.body.currentPassword,
      req.body.newPassword
    );
    res.status(200).json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (err) {
    next(err);
  }
}
