import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api';

export default function WeddingsTab() {
  const [weddings, setWeddings] = useState([]);
  const [venues, setVenues] = useState([]);
  const [weddingName, setWeddingName] = useState('');
  const [weddingDate, setWeddingDate] = useState('');
  const [venue, setVenue] = useState('');
  const [totalBudget, setTotalBudget] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState(null);

  async function loadData() {
    try {
      const [wData, vData] = await Promise.all([
        apiRequest('/weddings'),
        apiRequest('/venues')
      ]);
      setWeddings(wData);
      setVenues(vData);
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
      await apiRequest('/weddings', {
        method: 'POST',
        body: JSON.stringify({
          weddingName,
          weddingDate,
          venue,
          totalBudget: Number(totalBudget),
          description
        })
      });
      setWeddingName('');
      setWeddingDate('');
      setVenue('');
      setTotalBudget('');
      setDescription('');
      setStatus({ type: 'success', text: 'Wedding event created successfully.' });
      await loadData();
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    }
  }

  return (
    <div>
      <div className="panel">
        <h3 className="panel-title">Create Wedding Event</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="field-row">
              <label htmlFor="w-name">Wedding Name</label>
              <input
                id="w-name"
                type="text"
                value={weddingName}
                onChange={(e) => setWeddingName(e.target.value)}
                required
              />
            </div>

            <div className="field-row">
              <label htmlFor="w-date">Wedding Date</label>
              <input
                id="w-date"
                type="date"
                value={weddingDate}
                onChange={(e) => setWeddingDate(e.target.value)}
                required
              />
            </div>

            <div className="field-row">
              <label htmlFor="w-venue">Venue</label>
              <input
                id="w-venue"
                list="venue-options"
                type="text"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="Select or enter venue"
                required
              />
              <datalist id="venue-options">
                {venues.map((v) => (
                  <option key={v._id} value={v.venueName}>
                    {v.venueName} ({v.availability})
                  </option>
                ))}
              </datalist>
            </div>

            <div className="field-row">
              <label htmlFor="w-budget">Total Budget</label>
              <input
                id="w-budget"
                type="number"
                min="1"
                step="any"
                value={totalBudget}
                onChange={(e) => setTotalBudget(e.target.value)}
                required
              />
            </div>

            <div className="field-row full-width">
              <label htmlFor="w-desc">Description</label>
              <input
                id="w-desc"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              Create Wedding
            </button>
          </div>
        </form>
      </div>

      {status && <div className={`status-banner ${status.type}`}>{status.text}</div>}

      <div className="table-wrap">
        <table className="jtable">
          <thead>
            <tr>
              <th>Wedding Name</th>
              <th>Date</th>
              <th>Venue</th>
              <th>Total Budget</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            {weddings.length === 0 ? (
              <tr>
                <td colSpan="5" className="empty-cell">
                  No wedding events found.
                </td>
              </tr>
            ) : (
              weddings.map((w) => (
                <tr key={w._id}>
                  <td>{w.weddingName}</td>
                  <td>{w.weddingDate}</td>
                  <td>{w.venue}</td>
                  <td>{Number(w.totalBudget).toLocaleString()}</td>
                  <td>{w.description || '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
