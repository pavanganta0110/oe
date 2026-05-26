import { 
  WebSocketGateway, 
  SubscribeMessage, 
  MessageBody, 
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketServer 
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';

@WebSocketGateway({
  cors: {
    origin: '*', // For development. Should be restricted in production
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  // In-memory presence map: userId -> socketId[]
  private activeUsers = new Map<string, Set<string>>();

  constructor(private readonly chatService: ChatService) {}

  handleConnection(client: Socket) {
    const userId = client.handshake.headers['x-user-id'] as string;
    if (userId) {
      if (!this.activeUsers.has(userId)) {
        this.activeUsers.set(userId, new Set());
        // Broadcast user online
        this.server.emit('presenceUpdate', { userId, status: 'online' });
      }
      this.activeUsers.get(userId)!.add(client.id);
    }
    console.log(`Client connected: ${client.id} (User: ${userId})`);
  }

  handleDisconnect(client: Socket) {
    const userId = client.handshake.headers['x-user-id'] as string;
    if (userId && this.activeUsers.has(userId)) {
      const userSockets = this.activeUsers.get(userId)!;
      userSockets.delete(client.id);
      
      if (userSockets.size === 0) {
        this.activeUsers.delete(userId);
        // Broadcast user offline
        this.server.emit('presenceUpdate', { userId, status: 'offline' });
      }
    }
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('sendMessage')
  async handleMessage(
    @MessageBody() payload: { channelId: string; content: string; tenantId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const authorId = client.handshake.headers['x-user-id'] as string || "system";
    
    // Save to DB
    const message = await this.chatService.createMessage(
      payload.tenantId, 
      payload.channelId, 
      authorId, 
      payload.content
    );

    // Broadcast to channel
    this.server.to(payload.channelId).emit('newMessage', message);
    return { status: 'success' };
  }

  @SubscribeMessage('joinChannel')
  handleJoinChannel(
    @MessageBody() channelId: string,
    @ConnectedSocket() client: Socket,
  ) {
    client.join(channelId);
    return { status: 'success' };
  }

  @SubscribeMessage('leaveChannel')
  handleLeaveChannel(
    @MessageBody() channelId: string,
    @ConnectedSocket() client: Socket,
  ) {
    client.leave(channelId);
    return { status: 'success' };
  }

  @SubscribeMessage('typing')
  handleTyping(
    @MessageBody() payload: { channelId: string; isTyping: boolean },
    @ConnectedSocket() client: Socket,
  ) {
    const userId = client.handshake.headers['x-user-id'] as string;
    // Broadcast typing indicator to everyone else in the channel
    client.to(payload.channelId).emit('userTyping', { 
      userId, 
      isTyping: payload.isTyping 
    });
  }
}

