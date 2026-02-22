export type NotificationType = 'video_success' | 'video_failed';

export interface Notification {
  id: string;
  userId: number;
  type: NotificationType;
  title: string;
  message: string;
  jobId: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface NotificationsResponseData {
  notifications: Notification[];
  meta: NotificationMeta;
}

export interface NotificationsResponse {
  statusCode: number;
  message: string;
  data: NotificationsResponseData;
}

export interface UnreadCountResponse {
  statusCode: number;
  message: string;
  data: { count: number };
}
