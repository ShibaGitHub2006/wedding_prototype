import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api';

export default function UsersTab() {
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    apiRequest('/users')
      .then((data) => setUsers(data))
      .catch((err) => setStatus({ type: 'error', text: err.message }));
  }, []);

  return (
    <div>
      <div className="panel">
        <h3 className="panel-title">Registered Users</h3>
        {status && <div className={`status-banner ${status.type}`}>{status.text}</div>}
        <div className="table-wrap">
          <table className="jtable">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="4" className="empty-cell">
                    No registered users found.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u._id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.phone}</td>
                    <td>
                      <span className="status-pill status-blush">{u.role}</span>
                    </td>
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
