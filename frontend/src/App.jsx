import React, { useEffect, useState } from 'react';
import { apiRequest } from './api';
import AuthForm from './components/AuthForm';
import UsersTab from './components/UsersTab';
import WeddingsTab from './components/WeddingsTab';
import GuestsTab from './components/GuestsTab';
import VendorsTab from './components/VendorsTab';
import VenuesTab from './components/VenuesTab';
import ScheduleTab from './components/ScheduleTab';
import PaymentsTab from './components/PaymentsTab';
import NotificationsTab from './components/NotificationsTab';
import GuestNotificationsTab from './components/GuestNotificationsTab';
import VendorStatusTab from './components/VendorStatusTab';

const ROLE_TABS = {
  Admin: ['Users', 'Weddings'],
  'Event Organizer': [
    'Weddings',
    'Guests',
    'Vendors',
    'Venues',
    'Schedule',
    'Budget & Payments',
    'Notifications'
  ],
  Guest: ['My Invitations & Notifications'],
  Vendor: ['My Vendor & Payment Status']
};

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setCheckingAuth(false);
      return;
    }

    apiRequest('/auth/me')
      .then((userData) => {
        setUser(userData);
        const tabs = ROLE_TABS[userData.role] || [];
        setActiveTab(tabs[0] || '');
      })
      .catch(() => {
        localStorage.removeItem('token');
      })
      .finally(() => {
        setCheckingAuth(false);
      });
  }, []);

  function handleAuthSuccess(userData, token) {
    localStorage.setItem('token', token);
    setUser(userData);
    const tabs = ROLE_TABS[userData.role] || [];
    setActiveTab(tabs[0] || '');
  }

  function handleLogout() {
    localStorage.removeItem('token');
    setUser(null);
    setActiveTab('');
  }

  if (checkingAuth) {
    return (
      <div className="auth-wrapper">
        <div className="auth-box">
          <div className="window-titlebar">Online Wedding Event Management System</div>
          <div className="auth-body">Loading session...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthForm onAuthSuccess={handleAuthSuccess} />;
  }

  const tabs = ROLE_TABS[user.role] || [];

  return (
    <div className="app-shell">
      <div className="top-header">
        <div className="app-title">Wedding Event Management</div>
        <div className="user-info">
          <span>
            <strong>{user.name}</strong>
          </span>
          <span className="role-pill">{user.role}</span>
          <button type="button" className="btn btn-outline" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      <div className="tab-strip" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="tab-content">
        {activeTab === 'Users' && <UsersTab />}
        {activeTab === 'Weddings' && <WeddingsTab />}
        {activeTab === 'Guests' && <GuestsTab />}
        {activeTab === 'Vendors' && <VendorsTab />}
        {activeTab === 'Venues' && <VenuesTab />}
        {activeTab === 'Schedule' && <ScheduleTab />}
        {activeTab === 'Budget & Payments' && <PaymentsTab />}
        {activeTab === 'Notifications' && <NotificationsTab />}
        {activeTab === 'My Invitations & Notifications' && <GuestNotificationsTab />}
        {activeTab === 'My Vendor & Payment Status' && <VendorStatusTab />}
      </div>
    </div>
  );
}
