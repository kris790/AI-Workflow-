import React from 'react';
import { Notification } from '../types';
import { BellIcon } from './icons';

interface NotificationsPanelProps {
    notifications: Notification[];
    onClose: () => void;
}

const NotificationsPanel: React.FC<NotificationsPanelProps> = ({ notifications, onClose }) => {
    return (
        <div className="absolute top-16 right-4 sm:right-6 lg:right-8 w-80 bg-surface rounded-lg shadow-2xl border z-30">
            <div className="p-4 border-b">
                <h3 className="font-bold text-lg">Notifications</h3>
            </div>
            <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                    <div className="text-center py-8 text-on-surface-secondary">
                        <BellIcon className="mx-auto h-8 w-8 text-gray-400" />
                        <p className="mt-2 text-sm">You have no new notifications.</p>
                    </div>
                ) : (
                    <ul>
                        {notifications.map(n => (
                            <li key={n.id} className={`p-4 border-b ${n.isRead ? 'opacity-70' : 'bg-primary/5'}`}>
                                <p className="text-sm text-on-surface">{n.message}</p>
                                <p className="text-xs text-on-surface-secondary mt-1">{new Date(n.timestamp).toLocaleString()}</p>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default NotificationsPanel;
