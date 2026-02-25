import { BadRequestException } from '@nestjs/common';

export class CreateCategoryDto {
  name: string;
}

type CreateCategoryPayload = Partial<CreateCategoryDto> &
  Record<string, unknown>;

const CREATE_CATEGORY_FIELDS = ['name'] as const;

export function validateCreateCategoryDto(payload: unknown): CreateCategoryDto {
  if (!isRecord(payload)) {
    throw new BadRequestException('Request body must be an object');
  }

  validateNoUnknownFields(payload, CREATE_CATEGORY_FIELDS);

  const { name } = payload as CreateCategoryPayload;

  if (typeof name !== 'string' || !name.trim()) {
    throw new BadRequestException('name must be a non-empty string');
  }

  return { name: name.trim() };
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
