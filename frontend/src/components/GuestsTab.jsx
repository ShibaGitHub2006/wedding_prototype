import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api';

export default function GuestsTab() {
  const [guests, setGuests] = useState([]);
  const [weddings, setWeddings] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [guestName, setGuestName] = useState('');
  const [contactDetails, setContactDetails] = useState('');
  const [weddingId, setWeddingId] = useState('');
  const [numberOfGuests, setNumberOfGuests] = useState('1');
  const [status, setStatus] = useState(null);

  async function loadData() {
    try {
      const [gData, wData] = await Promise.all([
        apiRequest('/guests'),
        apiRequest('/weddings')
      ]);
      setGuests(gData);
      setWeddings(wData);
      if (!weddingId && wData.length > 0) {
        setWeddingId(wData[0]._id);
      }
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function resetForm() {
    setEditingId(null);
    setGuestName('');
    setContactDetails('');
    setNumberOfGuests('1');
    if (weddings.length > 0) {
      setWeddingId(weddings[0]._id);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus(null);
    try {
      const payload = {
        guestName,
        contactDetails,
        weddingId,
        numberOfGuests: Number(numberOfGuests)
      };
      if (editingId) {
        await apiRequest(`/guests/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        setStatus({ type: 'success', text: 'Guest updated successfully.' });
      } else {
        await apiRequest('/guests', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        setStatus({ type: 'success', text: 'Guest added successfully.' });
      }
      resetForm();
      await loadData();
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    }
  }

  function handleEdit(g) {
    setEditingId(g._id);
    setGuestName(g.guestName);
    setContactDetails(g.contactDetails);
    setWeddingId(g.weddingId?._id || g.weddingId);
    setNumberOfGuests(String(g.numberOfGuests));
    setStatus(null);
  }

  async function handleDelete(id) {
    setStatus(null);
    try {
      await apiRequest(`/guests/${id}`, { method: 'DELETE' });
      setStatus({ type: 'success', text: 'Guest deleted successfully.' });
      await loadData();
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    }
  }

  return (
    <div>
      <div className="panel">
        <h3 className="panel-title">{editingId ? 'Update Guest' : 'Add Guest'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="field-row">
              <label htmlFor="g-name">Guest Name</label>
              <input
                id="g-name"
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                required
              />
            </div>

            <div className="field-row">
              <label htmlFor="g-contact">Contact Details (Email or Phone)</label>
              <input
                id="g-contact"
                type="text"
                value={contactDetails}
                onChange={(e) => setContactDetails(e.target.value)}
                required
              />
            </div>

            <div className="field-row">
              <label htmlFor="g-wedding">Wedding</label>
              <select
                id="g-wedding"
                value={weddingId}
                onChange={(e) => setWeddingId(e.target.value)}
                required
              >
                <option value="">-- Select Wedding --</option>
                {weddings.map((w) => (
                  <option key={w._id} value={w._id}>
                    {w.weddingName}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-row">
              <label htmlFor="g-count">Number of Guests</label>
              <input
                id="g-count"
                type="number"
                min="1"
                value={numberOfGuests}
                onChange={(e) => setNumberOfGuests(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Update Guest' : 'Add Guest'}
            </button>
            {editingId && (
              <button type="button" className="btn" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {status && <div className={`status-banner ${status.type}`}>{status.text}</div>}

      <div className="table-wrap">
        <table className="jtable">
          <thead>
            <tr>
              <th>Guest Name</th>
              <th>Contact Details</th>
              <th>Wedding</th>
              <th>Guests Count</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {guests.length === 0 ? (
              <tr>
                <td colSpan="5" className="empty-cell">
                  No guests found.
                </td>
              </tr>
            ) : (
              guests.map((g) => (
                <tr key={g._id}>
                  <td>{g.guestName}</td>
                  <td>{g.contactDetails}</td>
                  <td>{g.weddingId?.weddingName || '-'}</td>
                  <td>{g.numberOfGuests}</td>
                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => handleEdit(g)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(g._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
