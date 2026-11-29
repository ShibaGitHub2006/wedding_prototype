import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api';

const STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

export default function VendorsTab() {
  const [vendors, setVendors] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [vendorName, setVendorName] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [contactDetails, setContactDetails] = useState('');
  const [charges, setCharges] = useState('');
  const [vendorStatus, setVendorStatus] = useState('Pending');
  const [status, setStatus] = useState(null);

  async function loadVendors() {
    try {
      const data = await apiRequest('/vendors');
      setVendors(data.vendors || []);
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    }
  }

  useEffect(() => {
    loadVendors();
  }, []);

  function resetForm() {
    setEditingId(null);
    setVendorName('');
    setServiceType('');
    setContactDetails('');
    setCharges('');
    setVendorStatus('Pending');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus(null);
    try {
      const payload = {
        vendorName,
        serviceType,
        contactDetails,
        charges: Number(charges),
        status: vendorStatus
      };
      if (editingId) {
        await apiRequest(`/vendors/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        setStatus({ type: 'success', text: 'Vendor updated successfully.' });
      } else {
        await apiRequest('/vendors', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        setStatus({ type: 'success', text: 'Vendor added successfully.' });
      }
      resetForm();
      await loadVendors();
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    }
  }

  function handleEdit(v) {
    setEditingId(v._id);
    setVendorName(v.vendorName);
    setServiceType(v.serviceType);
    setContactDetails(v.contactDetails);
    setCharges(String(v.charges));
    setVendorStatus(v.status);
    setStatus(null);
  }

  return (
    <div>
      <div className="panel">
        <h3 className="panel-title">{editingId ? 'Update Vendor' : 'Add Vendor'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="field-row">
              <label htmlFor="v-name">Vendor Name</label>
              <input
                id="v-name"
                type="text"
                value={vendorName}
                onChange={(e) => setVendorName(e.target.value)}
                required
              />
            </div>

            <div className="field-row">
              <label htmlFor="v-service">Service Type</label>
              <input
                id="v-service"
                type="text"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
                required
              />
            </div>

            <div className="field-row">
              <label htmlFor="v-contact">Contact Details (Email or Phone)</label>
              <input
                id="v-contact"
                type="text"
                value={contactDetails}
                onChange={(e) => setContactDetails(e.target.value)}
                required
              />
            </div>

            <div className="field-row">
              <label htmlFor="v-charges">Charges</label>
              <input
                id="v-charges"
                type="number"
                min="0"
                step="any"
                value={charges}
                onChange={(e) => setCharges(e.target.value)}
                required
              />
            </div>

            <div className="field-row">
              <label htmlFor="v-status">Status</label>
              <select
                id="v-status"
                value={vendorStatus}
                onChange={(e) => setVendorStatus(e.target.value)}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Update Vendor' : 'Add Vendor'}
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
              <th>Vendor Name</th>
              <th>Service Type</th>
              <th>Contact Details</th>
              <th>Charges</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {vendors.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty-cell">
                  No vendors found.
                </td>
              </tr>
            ) : (
              vendors.map((v) => (
                <tr key={v._id}>
                  <td>{v.vendorName}</td>
                  <td>{v.serviceType}</td>
                  <td>{v.contactDetails}</td>
                  <td>{Number(v.charges).toLocaleString()}</td>
                  <td>
                    <span
                      className={`status-pill ${
                        v.status === 'Confirmed' || v.status === 'Completed'
                          ? 'status-success'
                          : v.status === 'Cancelled'
                          ? 'status-error'
                          : 'status-warning'
                      }`}
                    >
                      {v.status}
                    </span>
                  </td>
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
