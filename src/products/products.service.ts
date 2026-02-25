import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './entities/product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
  ) {}

  findAll(category?: string): Promise<Product[]> {
    if (category === undefined) {
      return this.productsRepository.find();
    }

    const trimmedCategory = category.trim();
    if (!trimmedCategory) {
      throw new BadRequestException('category query parameter cannot be empty');
    }

    return this.productsRepository.findBy({ category: trimmedCategory });
  }

  async findOne(id: number): Promise<Product> {
    const product = await this.productsRepository.findOneBy({ id });

    if (!product) {
      throw new NotFoundException(`Product #${id} not found`);
    }

    return product;
  }

  create(dto: CreateProductDto): Promise<Product> {
    const product = this.productsRepository.create({
      ...dto,
      category: dto.category.trim(),
    });
    return this.productsRepository.save(product);
  }

  async update(id: number, dto: UpdateProductDto): Promise<Product> {
    const product = await this.productsRepository.preload({
      id,
      ...dto,
      ...(dto.category && { category: dto.category.trim() }),
    });
    if (!product) {
      throw new NotFoundException(`Product #${id} not found`);
    }
    return this.productsRepository.save(product);
  }

  async remove(id: number): Promise<void> {
    const result = await this.productsRepository.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`Product #${id} not found`);
    }
  }
}
