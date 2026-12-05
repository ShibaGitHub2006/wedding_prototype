import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api';

const STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

export default function VendorsTab() {
  const [vendors, setVendors] = useState([]);
  const [weddings, setWeddings] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [weddingId, setWeddingId] = useState('');
  const [vendorName, setVendorName] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [contactDetails, setContactDetails] = useState('');
  const [charges, setCharges] = useState('');
  const [vendorStatus, setVendorStatus] = useState('Pending');
  const [status, setStatus] = useState(null);

  async function loadData() {
    try {
      const [vData, wData] = await Promise.all([
        apiRequest('/vendors'),
        apiRequest('/weddings')
      ]);
      setVendors(vData.vendors || []);
      setWeddings(wData || []);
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
    setVendorName('');
    setServiceType('');
    setContactDetails('');
    setCharges('');
    setVendorStatus('Pending');
    if (weddings.length > 0) {
      setWeddingId(weddings[0]._id);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus(null);
    try {
      const payload = {
        weddingId,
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
      await loadData();
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    }
  }

  function handleEdit(v) {
    setEditingId(v._id);
    setWeddingId(v.weddingId?._id || v.weddingId || '');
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
              <label htmlFor="v-wedding">Wedding</label>
              <select
                id="v-wedding"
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
              <th>Wedding</th>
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
                <td colSpan="7" className="empty-cell">
                  No vendors found.
                </td>
              </tr>
            ) : (
              vendors.map((v) => (
                <tr key={v._id}>
                  <td>{v.weddingId?.weddingName || '-'}</td>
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
