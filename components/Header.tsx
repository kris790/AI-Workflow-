import React from 'react';
import { QuestionMarkCircleIcon, UserCircleIcon, LogoutIcon, BellIcon, ChartPieIcon, UsersIcon } from './icons';
import { User, Notification } from '../types';

interface HeaderProps {
    user: User | null;
    notifications: Notification[];
    activeView: 'workflow' | 'team' | 'dashboard';
    onHelpClick: () => void;
    onLogout: () => void;
    onSetView: (view: 'workflow' | 'team' | 'dashboard') => void;
    onShowNotifications: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, notifications, activeView, onHelpClick, onLogout, onSetView, onShowNotifications }) => {
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const navLinkClasses = (view: 'workflow' | 'team' | 'dashboard') => 
    `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
        activeView === view
        ? 'bg-primary/10 text-primary'
        : 'text-on-surface-secondary hover:bg-gray-100 hover:text-on-surface'
    }`;

  return (
    <header className="bg-surface shadow-md sticky top-0 z-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <div className="bg-primary p-2 rounded-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
            </div>
            <h1 className="text-xl font-bold text-on-surface">AI Workflow</h1>
          </div>
           <nav className="hidden md:flex items-center space-x-2 bg-gray-50 p-1 rounded-lg">
                <button onClick={() => onSetView('workflow')} className={navLinkClasses('workflow')}>
                    Workflow
                </button>
                 <button onClick={() => onSetView('team')} className={navLinkClasses('team')}>
                    <UsersIcon className="w-5 h-5 inline-block mr-1.5" />
                    Team
                </button>
                <button onClick={() => onSetView('dashboard')} className={navLinkClasses('dashboard')}>
                    <ChartPieIcon className="w-5 h-5 inline-block mr-1.5" />
                    Dashboard
                </button>
            </nav>
          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-2 text-sm">
                 <button onClick={onShowNotifications} className="relative p-2 text-on-surface-secondary hover:text-primary transition-colors" aria-label="Notifications">
                    <BellIcon className="w-6 h-6" />
                    {unreadCount > 0 && <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">{unreadCount}</span>}
                 </button>
                <UserCircleIcon className="w-5 h-5 text-on-surface-secondary" />
                <span className="font-medium text-on-surface hidden sm:inline">{user.email}</span>
                <button onClick={onLogout} className="p-2 text-on-surface-secondary hover:text-primary transition-colors" aria-label="Logout">
                  <LogoutIcon className="w-5 h-5" />
                </button>
              </div>
            ) : null}
             <button onClick={onHelpClick} className="p-2 text-on-surface-secondary hover:text-primary transition-colors" aria-label="Help">
              <QuestionMarkCircleIcon className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
