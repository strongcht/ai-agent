import { PrismaClient } from '../generated/prisma/client.js';

const prisma = new PrismaClient({} as ConstructorParameters<typeof PrismaClient>[0]);

export interface CreateConversationInput {
  title?: string;
}

export interface AddMessageInput {
  role: 'user' | 'assistant';
  content: string;
}

export const conversationService = {
  list() {
    return prisma.conversation.findMany({
      orderBy: { updatedAt: 'desc' },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });
  },

  getById(id: string) {
    return prisma.conversation.findUnique({
      where: { id },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });
  },

  create(input: CreateConversationInput) {
    return prisma.conversation.create({
      data: { title: input.title ?? '新对话' },
      include: { messages: true },
    });
  },

  updateTitle(id: string, title: string) {
    return prisma.conversation.update({
      where: { id },
      data: { title },
    });
  },

  delete(id: string) {
    return prisma.conversation.delete({ where: { id } });
  },

  addMessage(conversationId: string, input: AddMessageInput) {
    return prisma.message.create({
      data: {
        role: input.role,
        content: input.content,
        conversationId,
      },
    });
  },

  // Bulk import messages for a conversation
  addMessages(conversationId: string, messages: AddMessageInput[]) {
    return prisma.message.createMany({
      data: messages.map((m) => ({
        role: m.role,
        content: m.content,
        conversationId,
      })),
    });
  },
};
