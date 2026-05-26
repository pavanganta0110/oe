import { Injectable } from '@nestjs/common';
import { prisma } from '@repo/database';

@Injectable()
export class PostsService {
  private prisma = prisma;

  async findAll(tenantId: string) {
    return this.prisma.post.findMany({
      where: { tenantId },
      include: {
        author: {
          select: { id: true, firstName: true, lastName: true, avatarUrl: true },
        },
        comments: {
          include: {
            author: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
          },
          orderBy: { createdAt: 'asc' },
        },
        reactions: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(tenantId: string, authorId: string, content: string, mediaUrls: string[] = []) {
    return this.prisma.post.create({
      data: {
        tenantId,
        authorId,
        content,
        mediaUrls,
      },
      include: {
        author: {
          select: { id: true, firstName: true, lastName: true, avatarUrl: true },
        },
        comments: true,
        reactions: true,
      },
    });
  }

  async addComment(postId: string, authorId: string, content: string) {
    return this.prisma.comment.create({
      data: {
        postId,
        authorId,
        content,
      },
      include: {
        author: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
      },
    });
  }

  async addReaction(postId: string, userId: string, type: string) {
    // Upsert to handle toggle or change of reaction type
    // If it already exists with the same type, we could remove it (toggle off), 
    // but for simplicity let's handle the toggle logic here.
    const existing = await this.prisma.reaction.findUnique({
      where: {
        postId_userId: { postId, userId }
      }
    });

    if (existing && existing.type === type) {
      // Toggle off
      await this.prisma.reaction.delete({
        where: { id: existing.id }
      });
      return { status: 'removed', type };
    } else if (existing) {
      // Change type
      const updated = await this.prisma.reaction.update({
        where: { id: existing.id },
        data: { type }
      });
      return { status: 'updated', reaction: updated };
    } else {
      // Create new
      const created = await this.prisma.reaction.create({
        data: {
          postId,
          userId,
          type
        }
      });
      return { status: 'added', reaction: created };
    }
  }

  async deletePost(id: string, tenantId: string) {
    // Delete comments and reactions first
    await this.prisma.comment.deleteMany({ where: { postId: id } });
    await this.prisma.reaction.deleteMany({ where: { postId: id } });
    return this.prisma.post.delete({
      where: { id, tenantId },
    });
  }
}
