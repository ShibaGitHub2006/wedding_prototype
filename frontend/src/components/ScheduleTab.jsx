import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api';

export default function ScheduleTab() {
  const [schedules, setSchedules] = useState([]);
  const [weddings, setWeddings] = useState([]);
  const [venues, setVenues] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [weddingId, setWeddingId] = useState('');
  const [eventName, setEventName] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [venue, setVenue] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState(null);

  async function loadData() {
    try {
      const [sData, wData, vData] = await Promise.all([
        apiRequest('/schedules'),
        apiRequest('/weddings'),
        apiRequest('/venues')
      ]);
      setSchedules(sData);
      setWeddings(wData);
      setVenues(vData);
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
    setEventName('');
    setDate('');
    setTime('');
    setVenue('');
    setDescription('');
    if (weddings.length > 0) {
      setWeddingId(weddings[0]._id);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus(null);
    try {
      const payload = { weddingId, eventName, date, time, venue, description };
      if (editingId) {
        await apiRequest(`/schedules/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        setStatus({ type: 'success', text: 'Schedule item updated successfully.' });
      } else {
        await apiRequest('/schedules', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        setStatus({ type: 'success', text: 'Schedule item added successfully.' });
      }
      resetForm();
      await loadData();
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    }
  }

  function handleEdit(s) {
    setEditingId(s._id);
    setWeddingId(s.weddingId?._id || s.weddingId);
    setEventName(s.eventName);
    setDate(s.date);
    setTime(s.time);
    setVenue(s.venue);
    setDescription(s.description || '');
    setStatus(null);
  }

  return (
    <div>
      <div className="panel">
        <h3 className="panel-title">
          {editingId ? 'Update Ceremony / Activity' : 'Add Ceremony / Activity'}
        </h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="field-row">
              <label htmlFor="sc-wedding">Wedding</label>
              <select
                id="sc-wedding"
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
              <label htmlFor="sc-event">Event / Ceremony Name</label>
              <input
                id="sc-event"
                type="text"
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                required
              />
            </div>

            <div className="field-row">
              <label htmlFor="sc-date">Date</label>
              <input
                id="sc-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="field-row">
              <label htmlFor="sc-time">Time</label>
              <input
                id="sc-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
              />
            </div>

            <div className="field-row">
              <label htmlFor="sc-venue">Venue</label>
              <input
                id="sc-venue"
                list="schedule-venue-options"
                type="text"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="Select or enter venue"
                required
              />
              <datalist id="schedule-venue-options">
                {venues.map((v) => (
                  <option key={v._id} value={v.venueName}>
                    {v.venueName} ({v.availability})
                  </option>
                ))}
              </datalist>
            </div>

            <div className="field-row">
              <label htmlFor="sc-desc">Description</label>
              <input
                id="sc-desc"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Update Schedule' : 'Add Schedule'}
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
              <th>Wedding</th>
              <th>Event Name</th>
              <th>Date</th>
              <th>Time</th>
              <th>Venue</th>
              <th>Description</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {schedules.length === 0 ? (
              <tr>
                <td colSpan="7" className="empty-cell">
                  No schedule entries found.
                </td>
              </tr>
            ) : (
              schedules.map((s) => (
                <tr key={s._id}>
                  <td>{s.weddingId?.weddingName || '-'}</td>
                  <td>{s.eventName}</td>
                  <td>{s.date}</td>
                  <td>{s.time}</td>
                  <td>{s.venue}</td>
                  <td>{s.description || '-'}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => handleEdit(s)}
                    >
                      Edit
                    </button>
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
