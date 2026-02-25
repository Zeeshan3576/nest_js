import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  CreateCategoryDto,
  validateCreateCategoryDto,
} from './dto/create-category.dto';
import {
  UpdateCategoryDto,
  validateUpdateCategoryDto,
} from './dto/update-category.dto';
import { Category } from './entities/category.entity';
import { CategoriesService } from './categories.service';
import { Post as BlogPost } from '../posts/entities/post.entity';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  findAll(): Promise<Category[]> {
    return this.categoriesService.findAll();
  }

  @Get(':id/posts')
  findPosts(@Param('id', ParseIntPipe) id: number): Promise<BlogPost[]> {
    return this.categoriesService.findPosts(id);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Category> {
    return this.categoriesService.findOne(id);
  }

  @Post()
  create(@Body() body: unknown): Promise<Category> {
    const createCategoryDto: CreateCategoryDto =
      validateCreateCategoryDto(body);
    return this.categoriesService.create(createCategoryDto);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: unknown,
  ): Promise<Category> {
    const updateCategoryDto: UpdateCategoryDto =
      validateUpdateCategoryDto(body);
    return this.categoriesService.update(id, updateCategoryDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.categoriesService.remove(id);
  }
}
