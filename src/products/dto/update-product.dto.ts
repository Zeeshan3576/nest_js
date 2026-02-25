import { BadRequestException } from '@nestjs/common';
import { CreateProductDto } from './create-product.dto';

export class UpdateProductDto {
  name?: string;
  price?: number;
  category?: string;
  inStock?: boolean;
}

type UpdateProductPayload = Partial<CreateProductDto> & Record<string, unknown>;

const UPDATE_PRODUCT_FIELDS = ['name', 'price', 'category', 'inStock'] as const;

export function validateUpdateProductDto(payload: unknown): UpdateProductDto {
  if (!isRecord(payload)) {
    throw new BadRequestException('Request body must be an object');
  }

  validateNoUnknownFields(payload, UPDATE_PRODUCT_FIELDS);

  const dto: UpdateProductDto = {};
  const updatePayload = payload as UpdateProductPayload;

  if ('name' in updatePayload) {
    if (typeof updatePayload.name !== 'string' || !updatePayload.name.trim()) {
      throw new BadRequestException('name must be a non-empty string');
    }

    dto.name = updatePayload.name.trim();
  }

  if ('price' in updatePayload) {
    if (
      typeof updatePayload.price !== 'number' ||
      !Number.isFinite(updatePayload.price) ||
      updatePayload.price < 0
    ) {
      throw new BadRequestException('price must be a non-negative number');
    }

    dto.price = updatePayload.price;
  }

  if ('category' in updatePayload) {
    if (
      typeof updatePayload.category !== 'string' ||
      !updatePayload.category.trim()
    ) {
      throw new BadRequestException('category must be a non-empty string');
    }

    dto.category = updatePayload.category.trim();
  }

  if ('inStock' in updatePayload) {
    if (typeof updatePayload.inStock !== 'boolean') {
      throw new BadRequestException('inStock must be a boolean');
    }

    dto.inStock = updatePayload.inStock;
  }

  if (Object.keys(dto).length === 0) {
    throw new BadRequestException(
      'At least one of name, price, category, or inStock must be provided',
    );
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
