import { Component, inject } from '@angular/core';
import { NotificationService } from './notification.service';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [NgClass],
  templateUrl: './notification.component.html',
  styleUrl: './notification.component.css'
})
export class NotificationComponent {
  private notificationService = inject(NotificationService);
  notifications = this.notificationService.notifications;

  removeNotification(id: number) {
    this.notificationService.remove(id)
  }
}
