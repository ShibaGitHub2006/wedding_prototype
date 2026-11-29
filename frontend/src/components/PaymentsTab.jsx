import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api';

export default function PaymentsTab() {
  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState({
    totalBudget: 0,
    totalSpent: 0,
    remainingBudget: 0
  });
  const [weddings, setWeddings] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [selectedWeddingFilter, setSelectedWeddingFilter] = useState('');
  const [weddingId, setWeddingId] = useState('');
  const [expenseType, setExpenseType] = useState('');
  const [vendorId, setVendorId] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentDetails, setPaymentDetails] = useState('');
  const [status, setStatus] = useState(null);

  async function loadPayments(filterId) {
    const query = filterId ? `?weddingId=${filterId}` : '';
    const pData = await apiRequest(`/payments${query}`);
    setPayments(pData.payments || []);
    setSummary(
      pData.summary || { totalBudget: 0, totalSpent: 0, remainingBudget: 0 }
    );
  }

  async function loadInitial() {
    try {
      const [wData, vData] = await Promise.all([
        apiRequest('/weddings'),
        apiRequest('/vendors')
      ]);
      setWeddings(wData);
      setVendors(vData.vendors || []);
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
    }
    try {
      await loadPayments(nextId);
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus(null);
    try {
      await apiRequest('/payments', {
        method: 'POST',
        body: JSON.stringify({
          weddingId,
          expenseType,
          vendorId: vendorId || null,
          amount: Number(amount),
          paymentDetails
        })
      });
      setExpenseType('');
      setVendorId('');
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
              <label htmlFor="p-vendor">Vendor (Optional)</label>
              <select
                id="p-vendor"
                value={vendorId}
                onChange={(e) => setVendorId(e.target.value)}
              >
                <option value="">-- None / General Expense --</option>
                {vendors.map((v) => (
                  <option key={v._id} value={v._id}>
                    {v.vendorName} ({v.serviceType})
                  </option>
                ))}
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
              <th>Vendor</th>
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
                  <td>{p.vendorId?.vendorName || '-'}</td>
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
