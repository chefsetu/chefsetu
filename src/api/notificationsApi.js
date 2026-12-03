import apiClient from './axiosConfig';

const unwrap = (response) => response.data?.data;

export const notificationsApi = {
  // GET /api/v1/notifications/my/unread-count -> ApiResponseUnreadCountResponse
  getUnreadCount: async () => {
    const res = await apiClient.get('/api/v1/notifications/my/unread-count');
    return unwrap(res)?.unreadCount ?? 0;
  },

  // GET /api/v1/notifications/my -> ApiResponseNotificationPageResponse
  getMyNotifications: async ({ unreadOnly = false, page = 0, size = 15 } = {}) => {
    const res = await apiClient.get('/api/v1/notifications/my', {
      params: { unreadOnly, page, size },
    });
    return unwrap(res);
  },

  // PATCH /api/v1/notifications/{notificationId}/read -> ApiResponseNotificationResponse
  markAsRead: async (notificationId) => {
    const res = await apiClient.patch(`/api/v1/notifications/${notificationId}/read`);
    return unwrap(res);
  },

  // PATCH /api/v1/notifications/my/read-all -> ApiResponse
  markAllAsRead: async () => {
    const res = await apiClient.patch('/api/v1/notifications/my/read-all');
    return res.data;
  },

  // DELETE /api/v1/notifications/{notificationId} -> ApiResponseVoid
  deleteNotification: async (notificationId) => {
    const res = await apiClient.delete(`/api/v1/notifications/${notificationId}`);
    return res.data;
  },

  // GET /api/v1/notifications/preferences -> ApiResponseNotificationPreferenceResponse
  getPreferences: async () => {
    const res = await apiClient.get('/api/v1/notifications/preferences');
    return unwrap(res);
  },

  // PUT /api/v1/notifications/preferences -> UpdateNotificationPreferencesRequest (all 5 booleans required)
  updatePreferences: async (prefs) => {
    const res = await apiClient.put('/api/v1/notifications/preferences', {
      emailEnabled: Boolean(prefs.emailEnabled),
      inAppEnabled: Boolean(prefs.inAppEnabled),
      applicationUpdatesEnabled: Boolean(prefs.applicationUpdatesEnabled),
      interviewUpdatesEnabled: Boolean(prefs.interviewUpdatesEnabled),
      systemAnnouncementsEnabled: Boolean(prefs.systemAnnouncementsEnabled),
    });
    return unwrap(res);
  },
};