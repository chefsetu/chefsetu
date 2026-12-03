import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiBell,
  FiCheck,
  FiCheckCircle,
  FiTrash2,
  FiSettings,
  FiX,
} from 'react-icons/fi';
import { notificationsApi } from '../api/notificationsApi';
import { extractApiError } from '../utils/errorHandler';

const NotificationBell = () => {
  const navigate = useNavigate();
  const containerRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [prefs, setPrefs] = useState({
    emailEnabled: true,
    inAppEnabled: true,
    applicationUpdatesEnabled: true,
    interviewUpdatesEnabled: true,
    systemAnnouncementsEnabled: true,
  });

  const fetchUnreadCount = useCallback(async () => {
    try {
      const count = await notificationsApi.getUnreadCount();
      setUnreadCount(Number(count) || 0);
    } catch {
      // Silent fail on background badge poll
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const pageData = await notificationsApi.getMyNotifications({
        unreadOnly: false,
        page: 0,
        size: 12,
      });
      setNotifications(pageData?.content || []);
      if (typeof pageData?.unreadCount === 'number') {
        setUnreadCount(pageData.unreadCount);
      }
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Unable to load notifications.'));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPreferences = useCallback(async () => {
    try {
      const data = await notificationsApi.getPreferences();
      if (data) {
        setPrefs({
          emailEnabled: Boolean(data.emailEnabled),
          inAppEnabled: Boolean(data.inAppEnabled),
          applicationUpdatesEnabled: Boolean(data.applicationUpdatesEnabled),
          interviewUpdatesEnabled: Boolean(data.interviewUpdatesEnabled),
          systemAnnouncementsEnabled: Boolean(data.systemAnnouncementsEnabled),
        });
      }
    } catch {
      // Keep default flags if preferences not yet initialized
    }
  }, []);

  // Poll unread badge count on mount and every 60s
  useEffect(() => {
    fetchUnreadCount();
    const timer = setInterval(fetchUnreadCount, 60000);
    return () => clearInterval(timer);
  }, [fetchUnreadCount]);

  // Close popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setShowPrefs(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggleOpen = () => {
    const next = !open;
    setOpen(next);
    setShowPrefs(false);
    if (next) {
      fetchNotifications();
    }
  };

  const handleOpenPreferences = () => {
    const next = !showPrefs;
    setShowPrefs(next);
    if (next) {
      fetchPreferences();
    }
  };

  const handleTogglePrefKey = async (key) => {
    const updated = { ...prefs, [key]: !prefs[key] };
    setPrefs(updated);
    try {
      await notificationsApi.updatePreferences(updated);
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Failed to update notification preferences.'));
    }
  };

  const handleNotificationClick = async (item) => {
    if (!item.read) {
      try {
        await notificationsApi.markAsRead(item.id);
        setNotifications((prev) =>
          prev.map((n) => (n.id === item.id ? { ...n, read: true } : n))
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch {
        // Continue navigation even if mark-read fails
      }
    }

    if (item.actionUrl) {
      setOpen(false);
      if (item.actionUrl.startsWith('http')) {
        window.open(item.actionUrl, '_blank', 'noopener,noreferrer');
      } else {
        navigate(item.actionUrl);
      }
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsApi.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Failed to mark all as read.'));
    }
  };

  const handleDelete = async (e, id, wasUnread) => {
    e.stopPropagation();
    try {
      await notificationsApi.deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      if (wasUnread) setUnreadCount((c) => Math.max(0, c - 1));
    } catch {
      // Ignore delete error
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleToggleOpen}
        aria-label="Notifications"
        className="relative p-2.5 rounded-lg border border-slate-200 hover:border-orange-500 text-slate-700 hover:text-orange-600 bg-slate-50 transition-colors"
      >
        <FiBell size={18} />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-orange-500 text-white text-[10px] font-extrabold flex items-center justify-center shadow-sm">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between">
            <span className="text-sm font-bold">
              Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
            </span>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && !showPrefs && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="text-[11px] font-semibold text-orange-300 hover:text-orange-200 flex items-center gap-1"
                >
                  <FiCheckCircle size={12} /> Read all
                </button>
              )}
              <button
                type="button"
                onClick={handleOpenPreferences}
                title="Notification Preferences"
                className="p-1 text-slate-300 hover:text-white rounded"
              >
                <FiSettings size={15} />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 text-slate-300 hover:text-white rounded"
              >
                <FiX size={16} />
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="px-4 py-2 bg-red-50 text-red-600 text-xs">{errorMsg}</div>
          )}

          {/* Preferences Panel */}
          {showPrefs ? (
            <div className="p-4 space-y-3 text-xs">
              <p className="font-bold text-slate-900 text-sm">Alert Preferences</p>
              {[
                { key: 'inAppEnabled', label: 'In-App Notifications' },
                { key: 'emailEnabled', label: 'Email Alerts (Gmail SMTP)' },
                { key: 'applicationUpdatesEnabled', label: 'Application Status Updates' },
                { key: 'interviewUpdatesEnabled', label: 'Interview & Trial Alerts' },
                { key: 'systemAnnouncementsEnabled', label: 'Platform Announcements' },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex items-center justify-between py-1.5 border-b border-slate-100 cursor-pointer"
                >
                  <span className="text-slate-700 font-medium">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={prefs[item.key]}
                    onChange={() => handleTogglePrefKey(item.key)}
                    className="rounded text-orange-500"
                  />
                </label>
              ))}
            </div>
          ) : (
            /* Notification Feed */
            <div className="max-h-80 overflow-y-auto divide-y divide-gray-100">
              {loading ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  Loading notifications...
                </div>
              ) : notifications.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  No notifications yet.
                </div>
              ) : (
                notifications.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleNotificationClick(item)}
                    className={`p-3.5 text-left transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                      item.read ? 'bg-white hover:bg-slate-50' : 'bg-orange-50/50 hover:bg-orange-50'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        {!item.read && (
                          <span className="w-2 h-2 rounded-full bg-orange-500 shrink-0" />
                        )}
                        <p className="text-xs font-bold text-slate-900 truncate">{item.title}</p>
                      </div>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2">{item.message}</p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        {new Date(item.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {!item.read && (
                        <span
                          title="Unread"
                          className="p-1 text-orange-500"
                        >
                          <FiCheck size={13} />
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={(e) => handleDelete(e, item.id, !item.read)}
                        title="Delete notification"
                        className="p-1 text-slate-400 hover:text-red-500 rounded"
                      >
                        <FiTrash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;