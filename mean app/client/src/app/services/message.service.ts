import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, Subject, from } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { io, Socket } from 'socket.io-client';
import { AuthService } from './auth.service';

export interface Message {
  _id: string;
  sender_id: string;
  recipient_id: string;
  content: string;
  is_read: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
}

export interface MessageResponse {
  success: boolean;
  message: string;
  data: Message[];
}

export interface UnreadCountResponse {
  success: boolean;
  count: number;
}

@Injectable({ providedIn: 'root' })
export class MessageService {
  private apiUrl = '/api/messages';
  private socket: Socket | null = null;
  private newMessageSubject = new Subject<Message>();
  private typingStatusSubject = new Subject<{ userId: string; isTyping: boolean }>();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {
    this.initializeSocket();
  }

  private initializeSocket(): void {
    try {
      // Connect without authentication
      this.socket = io('http://localhost:5000', { 
        path: '/socket.io',
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 5,
        transports: ['websocket', 'polling']
      });

      this.socket.on('connect_error', (error: Error) => {
        console.error('Socket connection error:', error);
      });

      this.setupSocketListeners();
    } catch (error) {
      console.error('Error initializing socket connection:', error);
      this.socket = null;
    }
  }

  private setupSocketListeners() {
    if (!this.socket) return;
    
    const socket = this.socket; // Store reference to avoid null checks

    socket.on('connect', () => {
      const currentUser = this.authService.getCurrentUser();
      if (currentUser && socket) {
        socket.emit('authenticate', currentUser._id);
      }
    });

    socket.on('message', (message: Message) => {
      this.newMessageSubject.next(message);
    });

    socket.on('typing', ({ userId, isTyping }: { userId: string; isTyping: boolean }) => {
      this.typingStatusSubject.next({ userId, isTyping });
    });
  }

  // Get all messages
  getMyMessages(): Observable<MessageResponse> {
    console.log('Fetching messages from:', this.apiUrl);
    return this.http.get<MessageResponse>(`${this.apiUrl}`, {
      headers: { 'Skip-Auth': 'true' }
    }).pipe(
      tap(response => console.log('Messages response:', response)),
      catchError(error => {
        console.error('Error fetching messages:', error);
        throw error;
      })
    );
  }

  // Get unread message count
  getUnreadCount(): Observable<UnreadCountResponse> {
    return this.http.get<UnreadCountResponse>(`${this.apiUrl}/unread/count`, {
      headers: { 'Skip-Auth': 'true' }
    });
  }

  // Send a new message
  sendMessage(recipientId: string, content: string): Observable<MessageResponse> {
    return from(
      new Promise<MessageResponse>((resolve, reject) => {
        this.http.post<MessageResponse>(`${this.apiUrl}`, {
          recipient_id: recipientId,
          content: content
        }).subscribe({
          next: (response) => {
            if (response.success && response.data) {
              if (this.socket) {
                this.socket.emit('message', response.data[0]);
              }
              resolve(response);
            } else {
              reject(new Error(response.message));
            }
          },
          error: reject
        });
      })
    );
  }

  // Mark a message as read
  markMessageAsRead(messageId: string): Observable<MessageResponse> {
    return this.http.put<MessageResponse>(`${this.apiUrl}/${messageId}/read`, {});
  }

  // Listen for new messages
  onNewMessage(): Observable<Message> {
    return this.newMessageSubject.asObservable();
  }

  // Listen for typing status changes
  onTypingStatus(): Observable<{ userId: string; isTyping: boolean }> {
    return this.typingStatusSubject.asObservable();
  }

  // Send typing status
  sendTypingStatus(isTyping: boolean): void {
    const currentUser = this.authService.getCurrentUser();
    if (currentUser && this.socket) {
      this.socket.emit('typing', {
        userId: currentUser._id,
        isTyping
      });
    }
  }
}
