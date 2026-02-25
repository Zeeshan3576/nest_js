import { BadRequestException } from '@nestjs/common';
import { CreatePostDto } from './create-post.dto';

export class UpdatePostDto {
  title?: string;
  content?: string;
  published?: boolean;
  categoryId?: number;
}

type UpdatePostPayload = Partial<CreatePostDto> & Record<string, unknown>;

const UPDATE_POST_FIELDS = [
  'title',
  'content',
  'published',
  'categoryId',
] as const;

export function validateUpdatePostDto(payload: unknown): UpdatePostDto {
  if (!isRecord(payload)) {
    throw new BadRequestException('Request body must be an object');
  }

  validateNoUnknownFields(payload, UPDATE_POST_FIELDS);

  const dto: UpdatePostDto = {};
  const updatePayload = payload as UpdatePostPayload;

  if ('title' in updatePayload) {
    if (
      typeof updatePayload.title !== 'string' ||
      !updatePayload.title.trim()
    ) {
      throw new BadRequestException('title must be a non-empty string');
    }
    dto.title = updatePayload.title.trim();
  }

  if ('content' in updatePayload) {
    if (
      typeof updatePayload.content !== 'string' ||
      !updatePayload.content.trim()
    ) {
      throw new BadRequestException('content must be a non-empty string');
    }
    dto.content = updatePayload.content.trim();
  }

  if ('published' in updatePayload) {
    if (typeof updatePayload.published !== 'boolean') {
      throw new BadRequestException('published must be a boolean');
    }
    dto.published = updatePayload.published;
  }

  if ('categoryId' in updatePayload) {
    if (
      typeof updatePayload.categoryId !== 'number' ||
      !Number.isInteger(updatePayload.categoryId) ||
      updatePayload.categoryId <= 0
    ) {
      throw new BadRequestException('categoryId must be a positive integer');
    }
    dto.categoryId = updatePayload.categoryId;
  }

  if (Object.keys(dto).length === 0) {
    throw new BadRequestException('At least one updatable field is required');
  }

  return dto;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validateNoUnknownFields(
  payload: Record<string, unknown>,
  allowedFields: readonly string[],
): void {
  const unknownFields = Object.keys(payload).filter(
    (field) => !allowedFields.includes(field),
  );

  if (unknownFields.length > 0) {
    throw new BadRequestException(
      `Unknown field(s): ${unknownFields.join(', ')}`,
    );
  }
}
