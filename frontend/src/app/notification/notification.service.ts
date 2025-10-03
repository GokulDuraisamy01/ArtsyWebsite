import { Injectable, signal } from "@angular/core";
import { Notification } from "../models/notification.model";

@Injectable({
    providedIn: 'root'
})
export class NotificationService {
    private notificationIdCounter = 0;
    notifications = signal<Notification[]>([]);
    
    add(message: string, style: 'success' | 'danger') {
        const id = ++this.notificationIdCounter;
        const newNotification = { id, message, style };
        this.notifications.update((prev) => [...prev, newNotification]);
        setTimeout(() => this.remove(id), 3000);
    }

    remove(id: number) {
        this.notifications.update((prev) => prev.filter(notif => notif.id !== id));
    }
}