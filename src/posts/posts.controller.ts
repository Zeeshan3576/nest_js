import {
  BadRequestException,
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
  Query,
} from '@nestjs/common';
import { CreatePostDto, validateCreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto, validateUpdatePostDto } from './dto/update-post.dto';
import { Post as BlogPost } from './entities/post.entity';
import { PostsService } from './posts.service';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  findAll(
    @Query('published') published?: string | string[],
    @Query('categoryId') categoryId?: string | string[],
  ): Promise<BlogPost[]> {
    return this.postsService.findAll(
      parsePublishedQuery(published),
      parseCategoryIdQuery(categoryId),
    );
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<BlogPost> {
    return this.postsService.findOne(id);
  }

  @Post()
  create(@Body() body: unknown): Promise<BlogPost> {
    const createPostDto: CreatePostDto = validateCreatePostDto(body);
    return this.postsService.create(createPostDto);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: unknown,
  ): Promise<BlogPost> {
    const updatePostDto: UpdatePostDto = validateUpdatePostDto(body);
    return this.postsService.update(id, updatePostDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.postsService.remove(id);
  }
}

function parsePublishedQuery(value?: string | string[]): boolean | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (Array.isArray(value)) {
    throw new BadRequestException('published query must be a single value');
  }

  if (value === 'true') {
    return true;
  }

  if (value === 'false') {
    return false;
  }

  throw new BadRequestException("published must be either 'true' or 'false'");
}

function parseCategoryIdQuery(value?: string | string[]): number | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (Array.isArray(value)) {
    throw new BadRequestException('categoryId query must be a single value');
  }

  const parsed = Number.parseInt(value, 10);

  if (Number.isNaN(parsed) || parsed <= 0) {
    throw new BadRequestException('categoryId must be a positive integer');
  }

  return parsed;
}
