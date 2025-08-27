import React, { useState, useEffect } from 'react';
import { Partner } from '../types';
import { Bell, X, AlertTriangle, CheckCircle, Info } from 'lucide-react';

interface Notification {
  id: string;
  type: 'info' | 'warning' | 'success' | 'error';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  action?: () => void;
}

interface NotificationCenterProps {
  partners: Partner[];
}

const NotificationCenter: React.FC<NotificationCenterProps> = ({ partners }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Generate notifications based on partner data
  useEffect(() => {
    const newNotifications: Notification[] = [];
    const today = new Date();

    // Check for overdue follow-ups
    partners.forEach(partner => {
      if (partner.nextFollowUp) {
        const followUpDate = new Date(partner.nextFollowUp);
        if (followUpDate < today) {
          newNotifications.push({
            id: `overdue-${partner.id}`,
            type: 'error',
            title: 'Follow-up Overdue',
            message: `${partner.partnerName} - Follow-up was due on ${followUpDate.toLocaleDateString()}`,
            timestamp: new Date(),
            read: false,
            action: () => {
              // Could open edit modal or mark as contacted
              console.log('Open partner:', partner.id);
            }
          });
        } else if (followUpDate.getTime() - today.getTime() <= 24 * 60 * 60 * 1000) {
          // Due within 24 hours
          newNotifications.push({
            id: `due-soon-${partner.id}`,
            type: 'warning',
            title: 'Follow-up Due Soon',
            message: `${partner.partnerName} - Follow-up due tomorrow`,
            timestamp: new Date(),
            read: false,
            action: () => {
              console.log('Open partner:', partner.id);
            }
          });
        }
      }
    });

    // Check for high-value opportunities
    const highValuePartners = partners.filter(p => p.probability >= 80 && p.status === 'Prospecting');
    if (highValuePartners.length > 0) {
      newNotifications.push({
        id: 'high-value',
        type: 'success',
        title: 'High-Value Opportunities',
        message: `${highValuePartners.length} partners with 80%+ probability need attention`,
        timestamp: new Date(),
        read: false,
        action: () => {
          console.log('Show high-value partners');
        }
      });
    }

    // Check for risk alerts
    const highRiskPartners = partners.filter(p => p.status === 'High Risk');
    if (highRiskPartners.length > 0) {
      newNotifications.push({
        id: 'risk-alert',
        type: 'warning',
        title: 'Risk Alerts',
        message: `${highRiskPartners.length} partners marked as high risk`,
        timestamp: new Date(),
        read: false,
        action: () => {
          console.log('Show high-risk partners');
        }
      });
    }

    // Check for new partners added today
    // const todayPartners = partners.filter(p => {
    //   // This would need to be implemented with actual creation date tracking
    //   return false; // Placeholder
    // });

    setNotifications(prev => {
      const existingIds = new Set(prev.map(n => n.id));
      const newOnes = newNotifications.filter(n => !existingIds.has(n.id));
      return [...prev, ...newOnes];
    });
  }, [partners]);

  useEffect(() => {
    setUnreadCount(notifications.filter(n => !n.read).length);
  }, [notifications]);

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(n => ({ ...n, read: true }))
    );
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'info':
        return <Info className="h-5 w-5 text-blue-500" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <AlertTriangle className="h-5 w-5 text-red-500" />;
      default:
        return <Info className="h-5 w-5 text-gray-500" />;
    }
  };

  // const getNotificationColor = (type: Notification['type']) => {
  //   switch (type) {
  //     case 'info':
  //       return 'border-l-blue-500 bg-blue-50';
  //     case 'warning':
  //       return 'border-l-yellow-500 bg-yellow-50';
  //     case 'success':
  //       return 'border-l-green-500 bg-green-50';
  //     case 'error':
  //       return 'border-l-red-500 bg-red-50';
  //     default:
  //       return 'border-l-gray-500 bg-gray-50';
  //   }
  // };

  return (
    <div className="relative">
      {/* Notification Bell */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
      >
        <Bell className="h-6 w-6" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Panel */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Notifications</h3>
              <div className="flex items-center space-x-2">
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    Mark all read
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                <Bell className="h-12 w-12 mx-auto text-gray-300 mb-2" />
                <p>No notifications</p>
                <p className="text-sm">You're all caught up!</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer ${
                      notification.read ? 'opacity-75' : ''
                    }`}
                    onClick={() => {
                      if (notification.action) {
                        notification.action();
                      }
                      markAsRead(notification.id);
                    }}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 mt-1">
                        {getNotificationIcon(notification.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className={`text-sm font-medium ${
                            notification.read ? 'text-gray-600' : 'text-gray-900'
                          }`}>
                            {notification.title}
                          </p>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeNotification(notification.id);
                            }}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <p className={`text-sm ${
                          notification.read ? 'text-gray-500' : 'text-gray-700'
                        }`}>
                          {notification.message}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {notification.timestamp.toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {notifications.length > 0 && (
            <div className="p-4 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>{notifications.length} notification{notifications.length !== 1 ? 's' : ''}</span>
                <span>{unreadCount} unread</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationCenter;
