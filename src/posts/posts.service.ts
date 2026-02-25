import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Category } from '../categories/entities/category.entity';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { Post } from './entities/post.entity';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post)
    private readonly postsRepository: Repository<Post>,
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,
  ) {}

  async findAll(published?: boolean, categoryId?: number): Promise<Post[]> {
    let query: SelectQueryBuilder<Post> = this.postsRepository
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.category', 'category');

    if (published !== undefined) {
      query = query.andWhere('post.published = :published', { published });
    }

    if (categoryId !== undefined) {
      query = query.andWhere('category.id = :categoryId', { categoryId });
    }

    return query.orderBy('post.id', 'ASC').getMany();
  }

  async findOne(id: number): Promise<Post> {
    const post = await this.postsRepository.findOneBy({ id });
    if (!post) {
      throw new NotFoundException(`Post #${id} not found`);
    }
    return post;
  }

  async create(dto: CreatePostDto): Promise<Post> {
    const category = await this.categoriesRepository.findOneBy({
      id: dto.categoryId,
    });
    if (!category) {
      throw new NotFoundException(`Category #${dto.categoryId} not found`);
    }

    const post = this.postsRepository.create({
      title: dto.title,
      content: dto.content,
      published: dto.published ?? false,
      category,
    });

    return this.postsRepository.save(post);
  }

  async update(id: number, dto: UpdatePostDto): Promise<Post> {
    const post = await this.findOne(id);

    if (dto.categoryId !== undefined) {
      const category = await this.categoriesRepository.findOneBy({
        id: dto.categoryId,
      });
      if (!category) {
        throw new NotFoundException(`Category #${dto.categoryId} not found`);
      }
      post.category = category;
    }

    if (dto.title !== undefined) {
      post.title = dto.title;
    }

    if (dto.content !== undefined) {
      post.content = dto.content;
    }

    if (dto.published !== undefined) {
      post.published = dto.published;
    }

    return this.postsRepository.save(post);
  }

  async remove(id: number): Promise<void> {
    const result = await this.postsRepository.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`Post #${id} not found`);
    }
  }
}
