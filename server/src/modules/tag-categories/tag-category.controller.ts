
import { Request, Response } from 'express';
import { TagCategoryService } from './tag-category.service';
import { uploadToCloudinary } from '../upload/services/upload.service';
import { catchAsync } from '../core/utils/catchAsync';
import { ApiResponse } from '../core/utils/response.util';

const tagService = new TagCategoryService();

export const createTag = catchAsync(async (req: Request, res: Response) => {
  let iconUrl = req.body.icon;

  if (req.file) {
    const result = await uploadToCloudinary(req.file.buffer, 'tags');
    iconUrl = result.secure_url;
  }

  const tagData = { ...req.body, icon: iconUrl };
  const tag = await tagService.createTag(tagData);

  res.status(201).json(ApiResponse.success('Tag created successfully', {
    success: true,
    tag
  }));
});

export const listTags = catchAsync(async (req: Request, res: Response) => {
  const isActive = (req.query.query as string) === 'true' ? true : (req.query.query as string) === 'false' ? false : undefined;
  const all = (req.query.query as string) === 'true' ? true : undefined;

  const tags = await tagService.getAllTags(isActive, all);

  res.status(200).json(ApiResponse.success('Tags fetched successfully', {
    success: true,
    tags
  }));
});

export const getTag = catchAsync(async (req: Request, res: Response) => {
  const tag = await tagService.getTagBySlug(req.params.slug as string);

  res.status(200).json(ApiResponse.success('Tag fetched successfully', {
    success: true,
    tag
  }));
});

export const updateTag = catchAsync(async (req: Request, res: Response) => {
  let iconUrl = req.body.icon;

  if (req.file) {
    const result = await uploadToCloudinary(req.file.buffer, 'tags');
    iconUrl = result.secure_url;
  }

  const tag = await tagService.updateTag(req.params.id as string, { ...req.body, icon: iconUrl });

  res.status(200).json(ApiResponse.success('Tag updated successfully', {
    success: true,
    tag
  }));
});

export const deleteTag = catchAsync(async (req: Request, res: Response) => {
  await tagService.deleteTag(req.params.id as string);
  res.status(204).send();
});