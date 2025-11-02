import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from '../../services/message.service';
import { AuthService } from '../../services/auth.service';
import { Subscription } from 'rxjs';

import { Message, MessageResponse } from '../../services/message.service';

interface MessageViewModel {
  _id: string;
  sender: string;
  content: string;
  timestamp: Date;
  isOwn: boolean;
}

interface User {
  _id: string;
  name: string;
  email: string;
}

@Component({
  selector: 'app-message',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './message.component.html',
  styleUrl: './message.component.css'
})
export class MessageComponent implements OnInit, OnDestroy {
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;

  currentUser?: User;
  messages: MessageViewModel[] = [];
  newMessage: string = '';
  searchQuery: string = '';
  isTyping: boolean = false;
  private typingTimeout: any;
  private subscriptions: Subscription[] = [];

  constructor(
    private messageService: MessageService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    console.log('MessageComponent: ngOnInit called');
    this.currentUser = this.authService.getCurrentUser();
    console.log('MessageComponent: currentUser =', this.currentUser);
    console.log('MessageComponent: token =', localStorage.getItem('token'));
    if (this.currentUser) {
      this.loadMessages();
      this.setupSocketListeners();
    } else {
      console.warn('MessageComponent: No current user found');
    }
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
    if (this.typingTimeout) {
      clearTimeout(this.typingTimeout);
    }
  }

  private loadMessages() {
    const sub = this.messageService.getMyMessages().subscribe({
      next: (response) => {
        if (response.success) {
          this.messages = this.transformMessages(response.data);
          this.scrollToBottom();
        }
      },
      error: (error) => console.error('Error loading messages:', error)
    });
    this.subscriptions.push(sub);
  }

  private setupSocketListeners() {
    // New message received
    const messageSub = this.messageService.onNewMessage().subscribe(message => {
      const viewModel = this.transformMessage(message);
      this.messages.push(viewModel);
      this.scrollToBottom();
      
      if (!message.is_read && message.sender_id !== this.currentUser?._id) {
        this.messageService.markMessageAsRead(message._id).subscribe();
      }
    });

    // Typing indicator
    const typingSub = this.messageService.onTypingStatus().subscribe(({ userId, isTyping }) => {
      this.isTyping = isTyping;
    });

    this.subscriptions.push(messageSub, typingSub);
  }

  sendMessage() {
    if (!this.newMessage.trim() || !this.currentUser) return;

    this.messageService.sendMessage(this.currentUser._id, this.newMessage.trim()).subscribe({
      next: (response) => {
        if (response.success && response.data[0]) {
          const viewModel = this.transformMessage(response.data[0]);
          this.messages.push(viewModel);
          this.scrollToBottom();
        }
      },
      error: (error) => console.error('Error sending message:', error)
    });

    this.newMessage = '';
  }

  handleTyping() {
    this.messageService.sendTypingStatus(true);
    
    if (this.typingTimeout) {
      clearTimeout(this.typingTimeout);
    }

    this.typingTimeout = setTimeout(() => {
      this.messageService.sendTypingStatus(false);
    }, 2000);
  }

  private transformMessages(messages: Message[]): MessageViewModel[] {
    return messages.map(msg => this.transformMessage(msg));
  }

  private transformMessage(msg: Message): MessageViewModel {
    const isOwn = msg.sender_id === this.currentUser?._id;
    return {
      _id: msg._id,
      sender: isOwn ? 'You' : 'Other',
      content: msg.content,
      timestamp: new Date(msg.createdAt),
      isOwn
    };
  }

  private scrollToBottom() {
    setTimeout(() => {
      const element = this.messagesContainer.nativeElement;
      element.scrollTop = element.scrollHeight;
    });
  }
}
