import { BadRequestException } from '@nestjs/common';
import { CreateCategoryDto } from './create-category.dto';

export class UpdateCategoryDto {
  name?: string;
}

type UpdateCategoryPayload = Partial<CreateCategoryDto> &
  Record<string, unknown>;

const UPDATE_CATEGORY_FIELDS = ['name'] as const;

export function validateUpdateCategoryDto(payload: unknown): UpdateCategoryDto {
  if (!isRecord(payload)) {
    throw new BadRequestException('Request body must be an object');
  }

  validateNoUnknownFields(payload, UPDATE_CATEGORY_FIELDS);

  const dto: UpdateCategoryDto = {};
  const updatePayload = payload as UpdateCategoryPayload;

  if ('name' in updatePayload) {
    if (typeof updatePayload.name !== 'string' || !updatePayload.name.trim()) {
      throw new BadRequestException('name must be a non-empty string');
    }
    dto.name = updatePayload.name.trim();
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
