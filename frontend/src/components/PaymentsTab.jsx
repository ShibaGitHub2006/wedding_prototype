import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api';

export default function PaymentsTab() {
  const [payments, setPayments] = useState([]);
  const [allPayments, setAllPayments] = useState([]);
  const [summary, setSummary] = useState({
    totalBudget: 0,
    totalSpent: 0,
    remainingBudget: 0
  });
  const [weddings, setWeddings] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [venues, setVenues] = useState([]);
  const [selectedWeddingFilter, setSelectedWeddingFilter] = useState('');
  const [weddingId, setWeddingId] = useState('');
  const [expenseType, setExpenseType] = useState('');
  const [payee, setPayee] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentDetails, setPaymentDetails] = useState('');
  const [status, setStatus] = useState(null);

  async function loadPayments(filterId) {
    const query = filterId ? `?weddingId=${filterId}` : '';
    const [filteredData, fullData] = await Promise.all([
      apiRequest(`/payments${query}`),
      filterId ? apiRequest('/payments') : Promise.resolve(null)
    ]);
    setPayments(filteredData.payments || []);
    setAllPayments((fullData || filteredData).payments || []);
    setSummary(
      filteredData.summary || { totalBudget: 0, totalSpent: 0, remainingBudget: 0 }
    );
  }

  async function loadInitial() {
    try {
      const [wData, vData, vnData] = await Promise.all([
        apiRequest('/weddings'),
        apiRequest('/vendors'),
        apiRequest('/venues')
      ]);
      setWeddings(wData);
      setVendors(vData.vendors || []);
      setVenues(vnData || []);
      const defaultWeddingId = wData.length > 0 ? wData[0]._id : '';
      setWeddingId(defaultWeddingId);
      setSelectedWeddingFilter(defaultWeddingId);
      await loadPayments(defaultWeddingId);
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    }
  }

  useEffect(() => {
    loadInitial();
  }, []);

  async function handleFilterChange(nextId) {
    setSelectedWeddingFilter(nextId);
    if (nextId) {
      setWeddingId(nextId);
      setPayee('');
    }
    try {
      await loadPayments(nextId);
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    }
  }

  function handleFormWeddingChange(nextId) {
    setWeddingId(nextId);
    setPayee('');
  }

  // Build unpaid Vendor & Venue options for the currently selected weddingId
  const selectedWedding = weddings.find((w) => w._id === weddingId);
  const weddingPayments = allPayments.filter(
    (p) => (p.weddingId?._id || p.weddingId) === weddingId
  );

  const payeeOptions = [];
  if (selectedWedding) {
    const matchingVenue = venues.find(
      (vn) =>
        vn.venueName.trim().toLowerCase() ===
        (selectedWedding.venue || '').trim().toLowerCase()
    );
    if (matchingVenue) {
      const paidToVenue = weddingPayments
        .filter((p) => (p.venueId?._id || p.venueId) === matchingVenue._id)
        .reduce((sum, p) => sum + Number(p.amount || 0), 0);
      const venueDue = Number(matchingVenue.price) - paidToVenue;
      if (venueDue > 0) {
        payeeOptions.push({
          value: `venue:${matchingVenue._id}`,
          label: `Venue: ${matchingVenue.venueName} — Remaining: ${venueDue.toLocaleString()}`
        });
      }
    }

    vendors
      .filter(
        (v) =>
          v.status !== 'Cancelled' &&
          (v.weddingId?._id || v.weddingId) === weddingId
      )
      .forEach((v) => {
        const paidToVendor = weddingPayments
          .filter((p) => (p.vendorId?._id || p.vendorId) === v._id)
          .reduce((sum, p) => sum + Number(p.amount || 0), 0);
        const vendorDue = Number(v.charges) - paidToVendor;
        if (vendorDue > 0) {
          payeeOptions.push({
            value: `vendor:${v._id}`,
            label: `${v.vendorName} (${v.serviceType}) — Remaining: ${vendorDue.toLocaleString()}`
          });
        }
      });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus(null);

    let vendorId = null;
    let venueId = null;
    if (payee.startsWith('vendor:')) {
      vendorId = payee.slice(7);
    } else if (payee.startsWith('venue:')) {
      venueId = payee.slice(6);
    } else {
      setStatus({ type: 'error', text: 'Please select an unpaid vendor or venue.' });
      return;
    }

    try {
      await apiRequest('/payments', {
        method: 'POST',
        body: JSON.stringify({
          weddingId,
          expenseType,
          vendorId,
          venueId,
          amount: Number(amount),
          paymentDetails
        })
      });
      setExpenseType('');
      setPayee('');
      setAmount('');
      setPaymentDetails('');
      setStatus({ type: 'success', text: 'Payment recorded successfully.' });
      await loadPayments(selectedWeddingFilter);
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    }
  }

  return (
    <div>
      <div className="panel">
        <h3 className="panel-title">Record Expense / Payment</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="field-row">
              <label htmlFor="p-wedding">Wedding</label>
              <select
                id="p-wedding"
                value={weddingId}
                onChange={(e) => handleFormWeddingChange(e.target.value)}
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
              <label htmlFor="p-type">Expense Type</label>
              <input
                id="p-type"
                type="text"
                value={expenseType}
                onChange={(e) => setExpenseType(e.target.value)}
                required
              />
            </div>

            <div className="field-row">
              <label htmlFor="p-payee">Payee (Unpaid Vendor / Venue)</label>
              <select
                id="p-payee"
                value={payee}
                onChange={(e) => setPayee(e.target.value)}
                required
              >
                {payeeOptions.length === 0 ? (
                  <option value="" disabled>
                    All vendors and venue are fully paid
                  </option>
                ) : (
                  <>
                    <option value="">-- Select Unpaid Vendor / Venue --</option>
                    {payeeOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </>
                )}
              </select>
            </div>

            <div className="field-row">
              <label htmlFor="p-amount">Amount</label>
              <input
                id="p-amount"
                type="number"
                min="1"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>

            <div className="field-row full-width">
              <label htmlFor="p-details">Payment Details</label>
              <input
                id="p-details"
                type="text"
                value={paymentDetails}
                onChange={(e) => setPaymentDetails(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              Record Payment
            </button>
          </div>
        </form>
      </div>

      {status && <div className={`status-banner ${status.type}`}>{status.text}</div>}

      <div className="panel">
        <div className="field-row" style={{ maxWidth: '320px', marginBottom: '10px' }}>
          <label htmlFor="p-filter">Budget Summary Filter (Wedding)</label>
          <select
            id="p-filter"
            value={selectedWeddingFilter}
            onChange={(e) => handleFilterChange(e.target.value)}
          >
            <option value="">All Weddings</option>
            {weddings.map((w) => (
              <option key={w._id} value={w._id}>
                {w.weddingName}
              </option>
            ))}
          </select>
        </div>

        <div className="summary-strip">
          <div className="summary-box">
            <div className="summary-label">Total Budget</div>
            <div className="summary-value">
              {Number(summary.totalBudget).toLocaleString()}
            </div>
          </div>
          <div className="summary-box">
            <div className="summary-label">Total Spent</div>
            <div className="summary-value">
              {Number(summary.totalSpent).toLocaleString()}
            </div>
          </div>
          <div className="summary-box">
            <div className="summary-label">Remaining Budget</div>
            <div className="summary-value">
              {Number(summary.remainingBudget).toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      <div className="table-wrap">
        <table className="jtable">
          <thead>
            <tr>
              <th>Wedding</th>
              <th>Expense Type</th>
              <th>Vendor / Payee</th>
              <th>Amount</th>
              <th>Payment Details</th>
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 ? (
              <tr>
                <td colSpan="5" className="empty-cell">
                  No payments recorded.
                </td>
              </tr>
            ) : (
              payments.map((p) => (
                <tr key={p._id}>
                  <td>{p.weddingId?.weddingName || '-'}</td>
                  <td>{p.expenseType}</td>
                  <td>
                    {p.vendorId
                      ? `${p.vendorId.vendorName} (${p.vendorId.serviceType})`
                      : p.venueId
                      ? `Venue: ${p.venueId.venueName}`
                      : '-'}
                  </td>
                  <td>{Number(p.amount).toLocaleString()}</td>
                  <td>{p.paymentDetails}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
