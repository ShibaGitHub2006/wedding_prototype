import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api';

export default function GuestNotificationsTab() {
  const [notifications, setNotifications] = useState([]);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    apiRequest('/notifications')
      .then((data) => setNotifications(data))
      .catch((err) => setStatus({ type: 'error', text: err.message }));
  }, []);

  return (
    <div>
      <div className="panel">
        <h3 className="panel-title">My Invitations &amp; Notifications</h3>
        {status && <div className={`status-banner ${status.type}`}>{status.text}</div>}
        <div className="table-wrap">
          <table className="jtable">
            <thead>
              <tr>
                <th>Wedding</th>
                <th>Type</th>
                <th>Message</th>
                <th>Status</th>
                <th>Received At</th>
              </tr>
            </thead>
            <tbody>
              {notifications.length === 0 ? (
                <tr>
                  <td colSpan="5" className="empty-cell">
                    No invitations or notifications found for your account.
                  </td>
                </tr>
              ) : (
                notifications.map((n) => (
                  <tr key={n._id}>
                    <td>{n.guestId?.weddingId?.weddingName || '-'}</td>
                    <td>
                      <span
                        className={`status-pill ${
                          n.notificationType === 'Event Update' ? 'status-warning' : 'status-blush'
                        }`}
                      >
                        {n.notificationType}
                      </span>
                    </td>
                    <td>{n.message}</td>
                    <td>
                      <span
                        className={`status-pill ${
                          n.status === 'Delivered' ? 'status-success' : 'status-error'
                        }`}
                      >
                        {n.status}
                      </span>
                    </td>
                    <td>{new Date(n.sentAt).toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
