import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api';

export default function NotificationsTab() {
  const [notifications, setNotifications] = useState([]);
  const [guests, setGuests] = useState([]);
  const [guestId, setGuestId] = useState('');
  const [notificationType, setNotificationType] = useState('Invitation');
  const [message, setMessage] = useState('');
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [status, setStatus] = useState(null);

  async function loadData() {
    try {
      const [nData, gData] = await Promise.all([
        apiRequest('/notifications'),
        apiRequest('/guests')
      ]);
      setNotifications(nData);
      setGuests(gData);
      if (!guestId && gData.length > 0) {
        setGuestId(gData[0]._id);
      }
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus(null);
    try {
      const res = await apiRequest('/notifications', {
        method: 'POST',
        body: JSON.stringify({
          guestId,
          notificationType,
          message,
          simulateFailure
        })
      });
      setMessage('');
      setSimulateFailure(false);
      setStatus({ type: 'success', text: res.message });
      await loadData();
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
      await loadData();
    }
  }

  return (
    <div>
      <div className="panel">
        <h3 className="panel-title">Send Invitation / Notification</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="field-row">
              <label htmlFor="n-guest">Guest</label>
              <select
                id="n-guest"
                value={guestId}
                onChange={(e) => setGuestId(e.target.value)}
                required
              >
                <option value="">-- Select Guest --</option>
                {guests.map((g) => (
                  <option key={g._id} value={g._id}>
                    {g.guestName} ({g.contactDetails})
                  </option>
                ))}
              </select>
            </div>

            <div className="field-row">
              <label htmlFor="n-type">Notification Type</label>
              <select
                id="n-type"
                value={notificationType}
                onChange={(e) => setNotificationType(e.target.value)}
              >
                <option value="Invitation">Invitation</option>
                <option value="Event Update">Event Update</option>
              </select>
            </div>

            <div className="field-row full-width">
              <label htmlFor="n-msg">Message</label>
              <textarea
                id="n-msg"
                rows="2"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
            </div>

            <div className="field-row full-width">
              <label className="checkbox-row" htmlFor="n-fail">
                <input
                  id="n-fail"
                  type="checkbox"
                  checked={simulateFailure}
                  onChange={(e) => setSimulateFailure(e.target.checked)}
                />
                <span>Simulate Delivery Failure (demo error 3.2.9.4)</span>
              </label>
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              Send Notification
            </button>
          </div>
        </form>
      </div>

      {status && <div className={`status-banner ${status.type}`}>{status.text}</div>}

      <div className="table-wrap">
        <table className="jtable">
          <thead>
            <tr>
              <th>Guest</th>
              <th>Contact</th>
              <th>Type</th>
              <th>Message</th>
              <th>Status</th>
              <th>Sent At</th>
            </tr>
          </thead>
          <tbody>
            {notifications.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty-cell">
                  No notifications sent yet.
                </td>
              </tr>
            ) : (
              notifications.map((n) => (
                <tr key={n._id}>
                  <td>{n.guestId?.guestName || '-'}</td>
                  <td>{n.guestId?.contactDetails || '-'}</td>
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
  );
}
