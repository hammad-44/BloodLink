// services/chatService.ts
import { rtdb, db } from "@/lib/firebase";
import { ref, push, set, update, remove, onValue, off } from "firebase/database";
import { 
  collection, 
  doc, 
  updateDoc, 
  increment, 
  setDoc, 
  deleteDoc,
  query,
  where,
  getDocs,
  limit,
  orderBy
} from "firebase/firestore";
import { useState } from "react";
export interface Message {
  id: string;
  sender: string;
  text: string;
  createdAt: number;
  readBy?: Record<string, number>;
  deleted?: boolean;
  deletedBy?: string[];
  type?: 'text' | 'system';
}

export interface ChatIndex {
  chatId: string;
  peerUid: string;
  peerName: string;
  lastMessage: string;
  lastMessageAt: number;
  unreadCount: number;
  lastSeen?: number;
}

export interface User {
  uid: string;
  name: string;
  role: 'donor' | 'recipient';
  bloodType?: string;
  location?: string;
  email?: string;
  phone?: string;
}

export class ChatService {
  static chatIdFor(uid1: string, uid2: string): string {
    return [uid1, uid2].sort().join("__");
  }

  // Initialize chat structure
  static async initializeChat(uid1: string, uid2: string): Promise<string> {
    if (!rtdb) throw new Error("Realtime database not initialized");
    
    const chatId = this.chatIdFor(uid1, uid2);
    const participantsRef = ref(rtdb, `chats/${chatId}/participants`);
    
    await update(participantsRef, {
      [uid1]: true,
      [uid2]: true
    });

    // Set metadata
    await update(ref(rtdb, `chats/${chatId}/metadata`), {
      createdAt: Date.now(),
      lastActivity: Date.now()
    });

    return chatId;
  }

  // Send message
  static async sendMessage(
    chatId: string, 
    senderId: string, 
    senderName: string,
    peerId: string,
    peerName: string,
    text: string
  ): Promise<void> {
    if (!rtdb || !db) throw new Error("Firebase not initialized");

    const now = Date.now();
    
    // Add message to Realtime DB
    const msgRef = push(ref(rtdb, `chats/${chatId}/messages`));
    await set(msgRef, {
      sender: senderId,
      text: text.trim(),
      createdAt: now,
      readBy: { [senderId]: now },
      type: 'text'
    });

    // Update chat indexes in Firestore
    const senderChatData = {
      userId: senderId,
      chatId,
      peerUid: peerId,
      peerName,
      lastMessage: text,
      lastMessageAt: now,
      lastSeen: now
    };

    const peerChatData = {
      userId: peerId,
      chatId,
      peerUid: senderId,
      peerName: senderName,
      lastMessage: text,
      lastMessageAt: now,
      unreadCount: increment(1)
    };

    await Promise.all([
      setDoc(doc(db, `userChats`, `${senderId}_${chatId}`), senderChatData, { merge: true }),
      setDoc(doc(db, `userChats`, `${peerId}_${chatId}`), peerChatData, { merge: true })
    ]);

    // Update chat activity
    await update(ref(rtdb, `chats/${chatId}/metadata`), {
      lastActivity: now
    });
  }

  // Mark messages as read
  static async markMessagesAsRead(
    chatId: string, 
    userId: string, 
    messages: Message[]
  ): Promise<void> {
    if (!rtdb || !db) return;

    const unreadMessages = messages.filter(m => 
      m.sender !== userId && (!m.readBy || !m.readBy[userId])
    );

    if (unreadMessages.length === 0) return;

    const now = Date.now();
    
    // Update read status in Realtime DB
    const updates: Record<string, any> = {};
    unreadMessages.forEach(msg => {
      updates[`chats/${chatId}/messages/${msg.id}/readBy/${userId}`] = now;
    });
    
    await update(ref(rtdb), updates);

    // Reset unread count in Firestore
    try {
      await updateDoc(doc(db, `userChats`, `${userId}_${chatId}`), {
        unreadCount: 0,
        lastSeen: now
      });
    } catch (error) {
      console.error("Error updating unread count:", error);
    }
  }

  // Delete message
  static async deleteMessage(
    chatId: string, 
    messageId: string, 
    userId: string,
    deleteForEveryone: boolean = false
  ): Promise<void> {
    if (!rtdb) throw new Error("Realtime database not initialized");

    const msgRef = ref(rtdb, `chats/${chatId}/messages/${messageId}`);
    
    if (deleteForEveryone) {
      // Mark as deleted for everyone
      await update(msgRef, {
        deleted: true,
        text: "This message was deleted",
        deletedAt: Date.now(),
        deletedBy: userId
      });
    } else {
      // Add user to deletedBy array (soft delete)
      const snapshot = await new Promise<any>((resolve) => {
        onValue(msgRef, resolve, { onlyOnce: true });
      });
      
      const currentData = snapshot.val() || {};
      const deletedBy = currentData.deletedBy || [];
      
      if (!deletedBy.includes(userId)) {
        await update(msgRef, {
          deletedBy: [...deletedBy, userId]
        });
      }
    }
  }

  // Clear chat history for user
  static async clearChatHistory(chatId: string, userId: string): Promise<void> {
    if (!rtdb) throw new Error("Realtime database not initialized");

    const messagesRef = ref(rtdb, `chats/${chatId}/messages`);
    
    // Get all messages
    const snapshot = await new Promise<any>((resolve) => {
      onValue(messagesRef, resolve, { onlyOnce: true });
    });
    
    const messages = snapshot.val() || {};
    const updates: Record<string, any> = {};
    
    // Mark all messages as deleted for this user
    Object.keys(messages).forEach(msgId => {
      const msg = messages[msgId];
      const deletedBy = msg.deletedBy || [];
      if (!deletedBy.includes(userId)) {
        updates[`chats/${chatId}/messages/${msgId}/deletedBy`] = [...deletedBy, userId];
      }
    });
    
    if (Object.keys(updates).length > 0) {
      await update(ref(rtdb), updates);
    }
  }

  // Listen to messages
  static listenToMessages(
    chatId: string, 
    userId: string,
    callback: (messages: Message[]) => void
  ): () => void {
    if (!rtdb) throw new Error("Realtime database not initialized");

    const messagesRef = ref(rtdb, `chats/${chatId}/messages`);
    
    const unsubscribe = onValue(messagesRef, (snapshot) => {
      const val = snapshot.val() || {};
      const messages: Message[] = Object.entries(val)
        .filter(([, v]: any) => {
          // Filter out messages deleted by this user
          return !v.deletedBy || !v.deletedBy.includes(userId);
        })
        .map(([id, v]: any) => ({ id, ...(v as any) }));
      
      messages.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      callback(messages);
    });

    return () => off(messagesRef, 'value', unsubscribe);
  }
}

export class UserDiscoveryService {
  // Find users by role
  static async findUsersByRole(
    currentUserRole: 'donor' | 'recipient',
    currentUserId: string,
    searchQuery?: string
  ): Promise<User[]> {
    if (!db) throw new Error("Firestore not initialized");

    const targetRole = currentUserRole === 'donor' ? 'recipient' : 'donor';
    const usersRef = collection(db, 'users');
    
    let q = query(
      usersRef,
      where('role', '==', targetRole),
      limit(100)
    );

    const snapshot = await getDocs(q);
    const users: User[] = [];
    
    snapshot.forEach((doc) => {
      if (doc.id !== currentUserId) {
        const userData = doc.data() as User;
        userData.uid = doc.id;
        
        // Apply search filter
        if (!searchQuery || 
            userData.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            userData.bloodType?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            userData.location?.toLowerCase().includes(searchQuery.toLowerCase())) {
          users.push(userData);
        }
      }
    });
    
    return users.sort((a, b) => a.name.localeCompare(b.name));
  }

  // Start new chat
  static async startChat(
    currentUser: { uid: string; name: string },
    targetUser: User
  ): Promise<string> {
    if (!db) throw new Error("Firestore not initialized");

    const chatId = ChatService.chatIdFor(currentUser.uid, targetUser.uid);
    
    // Initialize chat structure
    await ChatService.initializeChat(currentUser.uid, targetUser.uid);
    
    const now = Date.now();
    
    // Create chat indexes
    await Promise.all([
      setDoc(doc(db, `userChats`, `${currentUser.uid}_${chatId}`), {
        userId: currentUser.uid,
        chatId,
        peerUid: targetUser.uid,
        peerName: targetUser.name,
        lastMessage: "",
        lastMessageAt: now,
        unreadCount: 0,
        lastSeen: now
      }),
      setDoc(doc(db, `userChats`, `${targetUser.uid}_${chatId}`), {
        userId: targetUser.uid,
        chatId,
        peerUid: currentUser.uid,
        peerName: currentUser.name,
        lastMessage: "",
        lastMessageAt: now,
        unreadCount: 0
      })
    ]);

    return chatId;
  }
}

export class PresenceService {
  // Set user online
  static async setUserOnline(userId: string): Promise<void> {
    if (!rtdb) return;

    const presenceRef = ref(rtdb, `userPresence/${userId}`);
    await set(presenceRef, {
      online: true,
      lastSeen: Date.now()
    });

    // Set offline on disconnect
    const offlineRef = ref(rtdb, `userPresence/${userId}/online`);
    // Note: onDisconnect would be implemented here in a real app
  }

  // Set user offline
  static async setUserOffline(userId: string): Promise<void> {
    if (!rtdb) return;

    await update(ref(rtdb, `userPresence/${userId}`), {
      online: false,
      lastSeen: Date.now()
    });
  }

  // Set typing status
  static async setTyping(userId: string, chatId: string, isTyping: boolean): Promise<void> {
    if (!rtdb) return;

    const typingRef = ref(rtdb, `userPresence/${userId}/typing/${chatId}`);
    
    if (isTyping) {
      await set(typingRef, Date.now());
    } else {
      await remove(typingRef);
    }
  }

  // Listen to user's online status
  static listenToUserPresence(
    userId: string, 
    callback: (isOnline: boolean, lastSeen?: number) => void
  ): () => void {
    if (!rtdb) throw new Error("Realtime database not initialized");

    const presenceRef = ref(rtdb, `userPresence/${userId}`);
    
    const unsubscribe = onValue(presenceRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        callback(data.online === true, data.lastSeen);
      } else {
        callback(false);
      }
    });

    return () => off(presenceRef, 'value', unsubscribe);
  }

  // Listen to typing status
  static listenToTyping(
    userId: string, 
    chatId: string,
    callback: (isTyping: boolean) => void
  ): () => void {
    if (!rtdb) throw new Error("Realtime database not initialized");

    const typingRef = ref(rtdb, `userPresence/${userId}/typing/${chatId}`);
    
    const unsubscribe = onValue(typingRef, (snapshot) => {
      const timestamp = snapshot.val();
      const isTyping = timestamp && (Date.now() - timestamp < 5000); // 5 second timeout
      callback(!!isTyping);
    });

    return () => off(typingRef, 'value', unsubscribe);
  }
}

// Utility functions
export const formatTime = (timestamp?: number): string => {
  if (!timestamp) return '';
  return new Date(timestamp).toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
};

export const formatDate = (timestamp?: number): string => {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  const now = new Date();
  const diffTime = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return 'Today';
  } else if (diffDays === 1) {
    return 'Yesterday';
  } else if (diffDays < 7) {
    return date.toLocaleDateString([], { weekday: 'long' });
  } else {
    return date.toLocaleDateString([], { 
      month: 'short', 
      day: 'numeric' 
    });
  }
};

export const shouldShowTimeStamp = (
  currentMessage: Message, 
  previousMessage?: Message
): boolean => {
  if (!previousMessage) return true;
  
  const timeDiff = (currentMessage.createdAt || 0) - (previousMessage.createdAt || 0);
  return timeDiff > 300000; // 5 minutes
};

export const isMessageRead = (message: Message, peerId: string): boolean => {
  return !!(message.readBy && message.readBy[peerId]);
};

// Hook for managing chat state
export const useChatState = () => {
  const [selectedMessage, setSelectedMessage] = useState<string | null>(null);
  const [showMessageActions, setShowMessageActions] = useState<boolean>(false);

  const selectMessage = (messageId: string) => {
    setSelectedMessage(selectedMessage === messageId ? null : messageId);
    setShowMessageActions(selectedMessage !== messageId);
  };

  const clearSelection = () => {
    setSelectedMessage(null);
    setShowMessageActions(false);
  };

  return {
    selectedMessage,
    showMessageActions,
    selectMessage,
    clearSelection
  };
};

// Validation utilities
export const validateMessage = (text: string): boolean => {
  const trimmed = text.trim();
  return trimmed.length > 0 && trimmed.length <= 1000; // Max 1000 characters
};

export const sanitizeMessage = (text: string): string => {
  return text.trim().replace(/\s+/g, ' '); // Replace multiple spaces with single space
};

// Error handling utilities
export class ChatError extends Error {
  constructor(
    message: string,
    public code: string,
    public retryable: boolean = false
  ) {
    super(message);
    this.name = 'ChatError';
  }
}

export const handleChatError = (error: any): ChatError => {
  console.error('Chat error:', error);
  
  if (error.code === 'permission-denied') {
    return new ChatError(
      'You do not have permission to perform this action',
      'PERMISSION_DENIED',
      false
    );
  } else if (error.code === 'network-request-failed') {
    return new ChatError(
      'Network error. Please check your connection and try again',
      'NETWORK_ERROR',
      true
    );
  } else if (error.code === 'unavailable') {
    return new ChatError(
      'Service temporarily unavailable. Please try again later',
      'SERVICE_UNAVAILABLE',
      true
    );
  } else {
    return new ChatError(
      'An unexpected error occurred. Please try again',
      'UNKNOWN_ERROR',
      true
    );
  }
};

// Security utilities
export const canUserAccessChat = (
  currentUserRole: string,
  peerUserRole: string
): boolean => {
  if (!currentUserRole || !peerUserRole) return false;
  
  // Users can only chat with opposite roles
  return (
    (currentUserRole === 'donor' && peerUserRole === 'recipient') ||
    (currentUserRole === 'recipient' && peerUserRole === 'donor')
  );
};

export const canDeleteMessage = (
  message: Message,
  currentUserId: string
): { canDeleteForSelf: boolean; canDeleteForEveryone: boolean } => {
  const isSender = message.sender === currentUserId;
  const messageAge = Date.now() - (message.createdAt || 0);
  const isRecent = messageAge < 60 * 60 * 1000; // 1 hour

  return {
    canDeleteForSelf: true, // Users can always delete messages for themselves
    canDeleteForEveryone: isSender && isRecent // Senders can delete for everyone within 1 hour
  };
};

// Performance optimization utilities
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let timeoutId: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};