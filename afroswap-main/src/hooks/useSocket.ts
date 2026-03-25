import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

interface Message {
  id: string;
  orderId: string;
  senderId: string;
  message: string;
  type: 'text' | 'image' | 'system';
  timestamp: number;
  read?: boolean;
}

interface NotificationData {
  id: string;
  type: 'order_update' | 'new_message' | 'dispute_update' | 'payment_received';
  title: string;
  message: string;
  orderId?: string;
  timestamp: number;
}

export function useSocket(userId?: string) {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);

  useEffect(() => {
    if (!userId) return;

    // Initialize socket connection
    const socket = io(process.env.VITE_SOCKET_URL || 'ws://localhost:8000', {
      auth: {
        userId,
        token: localStorage.getItem('authToken'),
      },
    });

    socketRef.current = socket;

    // Connection events
    socket.on('connect', () => {
      setIsConnected(true);
      console.log('Connected to socket server');
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      console.log('Disconnected from socket server');
    });

    // Join user-specific room
    socket.emit('join_user_room', userId);

    // Message events
    socket.on('new_message', (message: Message) => {
      setMessages(prev => [...prev, message]);
    });

    socket.on('message_read', (messageId: string) => {
      setMessages(prev => 
        prev.map(msg => 
          msg.id === messageId ? { ...msg, read: true } : msg
        )
      );
    });

    // Notification events
    socket.on('notification', (notification: NotificationData) => {
      setNotifications(prev => [notification, ...prev]);
      
      // Show browser notification if permission granted
      if (Notification.permission === 'granted') {
        new Notification(notification.title, {
          body: notification.message,
          icon: '/favicon.ico',
        });
      }
    });

    // Online users tracking
    socket.on('users_online', (users: string[]) => {
      setOnlineUsers(users);
    });

    socket.on('user_online', (userId: string) => {
      setOnlineUsers(prev => [...prev, userId]);
    });

    socket.on('user_offline', (userId: string) => {
      setOnlineUsers(prev => prev.filter(id => id !== userId));
    });

    // Order/trade events
    socket.on('order_status_update', (data: { orderId: string; status: string; updatedAt: number }) => {
      // This would trigger UI updates for order tracking
      console.log('Order status updated:', data);
    });

    // Cleanup on unmount
    return () => {
      socket.disconnect();
      setIsConnected(false);
      setMessages([]);
      setNotifications([]);
      setOnlineUsers([]);
    };
  }, [userId]);

  const sendMessage = (orderId: string, message: string, type: 'text' | 'image' = 'text') => {
    if (!socketRef.current || !isConnected) return;

    socketRef.current.emit('send_message', {
      orderId,
      message,
      type,
      timestamp: Date.now(),
    });
  };

  const joinOrderRoom = (orderId: string) => {
    if (!socketRef.current || !isConnected) return;
    socketRef.current.emit('join_order_room', orderId);
  };

  const leaveOrderRoom = (orderId: string) => {
    if (!socketRef.current || !isConnected) return;
    socketRef.current.emit('leave_order_room', orderId);
  };

  const markMessageRead = (messageId: string) => {
    if (!socketRef.current || !isConnected) return;
    socketRef.current.emit('mark_message_read', messageId);
  };

  const isUserOnline = (userId: string) => {
    return onlineUsers.includes(userId);
  };

  const requestNotificationPermission = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return {
    isConnected,
    messages,
    notifications,
    onlineUsers,
    sendMessage,
    joinOrderRoom,
    leaveOrderRoom,
    markMessageRead,
    isUserOnline,
    requestNotificationPermission,
    clearNotifications,
    dismissNotification,
  };
}