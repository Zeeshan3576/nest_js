import { BadRequestException } from '@nestjs/common';

export class CreateProductDto {
  name: string;
  price: number;
  category: string;
  inStock: boolean;
}

type CreateProductPayload = Partial<CreateProductDto> & Record<string, unknown>;

const CREATE_PRODUCT_FIELDS = ['name', 'price', 'category', 'inStock'] as const;

export function validateCreateProductDto(payload: unknown): CreateProductDto {
  if (!isRecord(payload)) {
    throw new BadRequestException('Request body must be an object');
  }

  validateNoUnknownFields(payload, CREATE_PRODUCT_FIELDS);

  const { name, price, category, inStock } = payload as CreateProductPayload;

  if (typeof name !== 'string' || !name.trim()) {
    throw new BadRequestException('name must be a non-empty string');
  }

  if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
    throw new BadRequestException('price must be a non-negative number');
  }

  if (typeof category !== 'string' || !category.trim()) {
    throw new BadRequestException('category must be a non-empty string');
  }

  if (typeof inStock !== 'boolean') {
    throw new BadRequestException('inStock must be a boolean');
  }

  return {
    name: name.trim(),
    price,
    category: category.trim(),
    inStock,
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
