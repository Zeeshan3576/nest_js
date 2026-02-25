import { BadRequestException } from '@nestjs/common';

export class CreatePostDto {
  title: string;
  content: string;
  published?: boolean;
  categoryId: number;
}

type CreatePostPayload = Partial<CreatePostDto> & Record<string, unknown>;

const CREATE_POST_FIELDS = [
  'title',
  'content',
  'published',
  'categoryId',
] as const;

export function validateCreatePostDto(payload: unknown): CreatePostDto {
  if (!isRecord(payload)) {
    throw new BadRequestException('Request body must be an object');
  }

  validateNoUnknownFields(payload, CREATE_POST_FIELDS);

  const { title, content, published, categoryId } =
    payload as CreatePostPayload;

  if (typeof title !== 'string' || !title.trim()) {
    throw new BadRequestException('title must be a non-empty string');
  }

  if (typeof content !== 'string' || !content.trim()) {
    throw new BadRequestException('content must be a non-empty string');
  }

  if (published !== undefined && typeof published !== 'boolean') {
    throw new BadRequestException('published must be a boolean');
  }

  if (
    typeof categoryId !== 'number' ||
    !Number.isInteger(categoryId) ||
    categoryId <= 0
  ) {
    throw new BadRequestException('categoryId must be a positive integer');
  }

  return {
    title: title.trim(),
    content: content.trim(),
    published: published ?? false,
    categoryId,
  };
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
