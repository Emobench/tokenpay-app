import { api } from './api';

export interface NotificationPayload {
  title: string;
  body: string;
  productId?: string;
  discountBadge?: string;
  actionUrl?: string;
}

class NotificationService {
  private hasPermission: boolean = false;
  private pushToken: string | null = null;

  constructor() {
    this.checkPermission();
  }

  private checkPermission() {
    if ('Notification' in window) {
      this.hasPermission = Notification.permission === 'granted';
    }
  }

  // Request browser permission for notifications
  public async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('[NotificationService] Browser does not support Notifications.');
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      this.hasPermission = permission === 'granted';
      if (this.hasPermission) {
        console.log('[NotificationService] Permission granted!');
        this.generateSimulatedPushToken();
      }
      return this.hasPermission;
    } catch (err) {
      console.error('[NotificationService] Error requesting notification permission:', err);
      return false;
    }
  }

  // Generate or fetch simulated/real push tokens and persist
  private generateSimulatedPushToken() {
    let token = localStorage.getItem('tokenpay_notification_token');
    if (!token) {
      token = 'fcm_token_' + Math.random().toString(36).substring(2, 15) + '_' + Date.now();
      localStorage.setItem('tokenpay_notification_token', token);
    }
    this.pushToken = token;
    
    // Save token list into database of notification tokens under localStorage
    const savedTokensStr = localStorage.getItem('tokenpay_notification_tokens_db') || '[]';
    try {
      const savedTokens = JSON.parse(savedTokensStr);
      if (!savedTokens.includes(token)) {
        savedTokens.push(token);
        localStorage.setItem('tokenpay_notification_tokens_db', JSON.stringify(savedTokens));
      }
    } catch {
      localStorage.setItem('tokenpay_notification_tokens_db', JSON.stringify([token]));
    }

    console.log('[NotificationService] Push Token Registered:', this.pushToken);
  }

  public getRegisteredToken(): string | null {
    if (!this.pushToken) {
      this.generateSimulatedPushToken();
    }
    return this.pushToken;
  }

  // Send a real-time notification to the user
  public async sendNotification(payload: NotificationPayload): Promise<boolean> {
    try {
      // 1. Post to local store so standard home screen notifications tab lights up
      const notificationsStr = localStorage.getItem('tokenpay_notifications') || '[]';
      let list = [];
      try {
        list = JSON.parse(notificationsStr);
        if (!Array.isArray(list)) list = [];
      } catch {
        list = [];
      }

      const localItem = {
        id: 'notif_' + Math.floor(Math.random() * 900000 + 100000),
        title: payload.title,
        message: payload.body,
        time: 'Just now',
        read: false,
        type: 'deal',
        productId: payload.productId
      };

      list.unshift(localItem);
      localStorage.setItem('tokenpay_notifications', JSON.stringify(list));

      // 2. Dispatch a custom window event for instant, live updates in-app without a page reload
      const event = new CustomEvent('tokenpay-new-discount-item', {
        detail: {
          id: payload.productId,
          title: payload.title,
          body: payload.body,
          discountBadge: payload.discountBadge
        }
      });
      window.dispatchEvent(event);

      // 3. Trigger raw browser notification context (if permitted)
      if (this.hasPermission && 'Notification' in window) {
        new Notification(payload.title, {
          body: payload.body,
          tag: payload.productId || 'tokenpay_discount',
          icon: '/favicon.ico',
        });
      }

      // 4. Optionally run real HTTP webhook to the background notification service trigger
      try {
        await fetch('/api/send-product-notification', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token: this.getRegisteredToken(),
            title: payload.title,
            body: payload.body,
            productId: payload.productId
          })
        });
      } catch (e) {
        // Safe to ignore in development standalone context
        console.log('[NotificationService] Endpoint /api/send-product-notification was optional/offline:', e);
      }

      return true;
    } catch (err) {
      console.error('[NotificationService] Failed to deliver notification:', err);
      return false;
    }
  }
}

export const notificationService = new NotificationService();
