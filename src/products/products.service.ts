import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './entities/product.entity';

@Injectable()
export class ProductsService {
  private products: Product[] = [];
  private nextId = 1;

  findAll(category?: string): Product[] {
    if (category === undefined) {
      return this.products;
    }

    const normalizedCategory = category.trim().toLowerCase();
    if (!normalizedCategory) {
      throw new BadRequestException('category query parameter cannot be empty');
    }

    return this.products.filter(
      (product) => product.category.trim().toLowerCase() === normalizedCategory,
    );
  }

  findOne(id: number): Product {
    const product = this.products.find((item) => item.id === id);

    if (!product) {
      throw new NotFoundException(`Product with id ${id} not found`);
    }

    return product;
  }

  create(dto: CreateProductDto): Product {
    const product: Product = {
      id: this.nextId++,
      name: dto.name,
      price: dto.price,
      category: dto.category,
      inStock: dto.inStock,
    };

    this.products.push(product);
    return product;
  }

  update(id: number, dto: UpdateProductDto): Product {
    const product = this.findOne(id);
    Object.assign(product, dto);
    return product;
  }

  remove(id: number): void {
    const index = this.products.findIndex((item) => item.id === id);

    if (index === -1) {
      throw new NotFoundException(`Product with id ${id} not found`);
    }

    this.products.splice(index, 1);
  }
}
