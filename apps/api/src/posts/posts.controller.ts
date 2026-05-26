import { Controller, Get, Post, Body, Param, Delete, Headers } from '@nestjs/common';
import { PostsService } from './posts.service';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  async findAll(@Headers('x-tenant-id') tenantId: string) {
    if (!tenantId) return [];
    return this.postsService.findAll(tenantId);
  }

  @Post()
  async create(
    @Headers('x-tenant-id') tenantId: string,
    @Headers('x-user-id') userId: string,
    @Body() body: { content: string; mediaUrls?: string[] }
  ) {
    return this.postsService.create(tenantId, userId, body.content, body.mediaUrls);
  }

  @Post(':id/comments')
  async addComment(
    @Param('id') postId: string,
    @Headers('x-user-id') userId: string,
    @Body() body: { content: string }
  ) {
    return this.postsService.addComment(postId, userId, body.content);
  }

  @Post(':id/reactions')
  async addReaction(
    @Param('id') postId: string,
    @Headers('x-user-id') userId: string,
    @Body() body: { type: string }
  ) {
    return this.postsService.addReaction(postId, userId, body.type);
  }

  @Delete(':id')
  async delete(
    @Param('id') id: string,
    @Headers('x-tenant-id') tenantId: string
  ) {
    return this.postsService.deletePost(id, tenantId);
  }
}
