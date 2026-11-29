import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api';

export default function VenuesTab() {
  const [venues, setVenues] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [venueName, setVenueName] = useState('');
  const [location, setLocation] = useState('');
  const [capacity, setCapacity] = useState('');
  const [availability, setAvailability] = useState('Available');
  const [price, setPrice] = useState('');
  const [status, setStatus] = useState(null);

  async function loadVenues() {
    try {
      const data = await apiRequest('/venues');
      setVenues(data);
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    }
  }

  useEffect(() => {
    loadVenues();
  }, []);

  function resetForm() {
    setEditingId(null);
    setVenueName('');
    setLocation('');
    setCapacity('');
    setAvailability('Available');
    setPrice('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus(null);
    try {
      const payload = {
        venueName,
        location,
        capacity: Number(capacity),
        availability,
        price: Number(price)
      };
      if (editingId) {
        await apiRequest(`/venues/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        setStatus({ type: 'success', text: 'Venue updated successfully.' });
      } else {
        await apiRequest('/venues', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        setStatus({ type: 'success', text: 'Venue added successfully.' });
      }
      resetForm();
      await loadVenues();
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    }
  }

  function handleEdit(v) {
    setEditingId(v._id);
    setVenueName(v.venueName);
    setLocation(v.location);
    setCapacity(String(v.capacity));
    setAvailability(v.availability);
    setPrice(String(v.price));
    setStatus(null);
  }

  return (
    <div>
      <div className="panel">
        <h3 className="panel-title">{editingId ? 'Update Venue' : 'Add Venue'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="field-row">
              <label htmlFor="vn-name">Venue Name</label>
              <input
                id="vn-name"
                type="text"
                value={venueName}
                onChange={(e) => setVenueName(e.target.value)}
                required
              />
            </div>

            <div className="field-row">
              <label htmlFor="vn-loc">Location</label>
              <input
                id="vn-loc"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
            </div>

            <div className="field-row">
              <label htmlFor="vn-cap">Capacity</label>
              <input
                id="vn-cap"
                type="number"
                min="1"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                required
              />
            </div>

            <div className="field-row">
              <label htmlFor="vn-avail">Availability</label>
              <select
                id="vn-avail"
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
              >
                <option value="Available">Available</option>
                <option value="Unavailable">Unavailable</option>
              </select>
            </div>

            <div className="field-row">
              <label htmlFor="vn-price">Price</label>
              <input
                id="vn-price"
                type="number"
                min="0"
                step="any"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Update Venue' : 'Add Venue'}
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
              <th>Venue Name</th>
              <th>Location</th>
              <th>Capacity</th>
              <th>Availability</th>
              <th>Price</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {venues.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty-cell">
                  No venues found.
                </td>
              </tr>
            ) : (
              venues.map((v) => (
                <tr key={v._id}>
                  <td>{v.venueName}</td>
                  <td>{v.location}</td>
                  <td>{v.capacity}</td>
                  <td>
                    <span
                      className={`status-pill ${
                        v.availability === 'Available' ? 'status-success' : 'status-error'
                      }`}
                    >
                      {v.availability}
                    </span>
                  </td>
                  <td>{Number(v.price).toLocaleString()}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => handleEdit(v)}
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
