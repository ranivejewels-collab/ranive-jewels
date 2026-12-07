import { NextFunction, Request, Response } from 'express';
import {
  addMediaByUrl,
  deleteMediaById,
  listMedia,
  uploadMediaFile,
} from '../services/media.service';
import { ApiError } from '../utils/ApiError';

export async function listMediaController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const search = req.query.search ? String(req.query.search) : undefined;
    const page = req.query.page ? Number(req.query.page) : 1;
    const result = await listMedia(search, page);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function uploadMediaController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const files = (req.files as Express.Multer.File[]) || (req.file ? [req.file] : []);
    if (!files.length) {
      throw new ApiError(400, 'Please select at least one image file to upload.');
    }

    const folder = req.body.folder ? String(req.body.folder) : 'ranive/products';
    const altText = req.body.altText ? String(req.body.altText) : '';

    const uploaded = await Promise.all(
      files.map((file) => uploadMediaFile(file, folder, altText))
    );

    res.status(201).json({
      success: true,
      data: uploaded.length === 1 ? uploaded[0] : uploaded,
      items: uploaded,
    });
  } catch (err) {
    next(err);
  }
}

export async function addMediaUrlController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const media = await addMediaByUrl(req.body);
    res.status(201).json({ success: true, data: media });
  } catch (err) {
    next(err);
  }
}

export async function deleteMediaController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await deleteMediaById(String(req.params.id));
    res.status(200).json({ success: true, message: 'Media asset deleted.' });
  } catch (err) {
    next(err);
  }
}
