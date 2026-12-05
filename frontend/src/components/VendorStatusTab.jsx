import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api';

export default function VendorStatusTab() {
  const [vendors, setVendors] = useState([]);
  const [payments, setPayments] = useState([]);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    apiRequest('/vendors')
      .then((data) => {
        setVendors(data.vendors || []);
        setPayments(data.payments || []);
      })
      .catch((err) => setStatus({ type: 'error', text: err.message }));
  }, []);

  return (
    <div>
      <div className="panel">
        <h3 className="panel-title">My Vendor Assignments</h3>
        {status && <div className={`status-banner ${status.type}`}>{status.text}</div>}
        <div className="table-wrap">
          <table className="jtable">
            <thead>
              <tr>
                <th>Wedding</th>
                <th>Vendor Name</th>
                <th>Service Type</th>
                <th>Total Charges</th>
                <th>Amount Received</th>
                <th>Due Amount</th>
                <th>Vendor Status</th>
              </tr>
            </thead>
            <tbody>
              {vendors.length === 0 ? (
                <tr>
                  <td colSpan="7" className="empty-cell">
                    No vendor records matched your email or phone.
                  </td>
                </tr>
              ) : (
                vendors.map((v) => {
                  const totalCharges = Number(v.charges || 0);
                  const amountReceived = Number(v.amountReceived || 0);
                  const dueAmount =
                    v.dueAmount !== undefined
                      ? Number(v.dueAmount)
                      : Math.max(0, totalCharges - amountReceived);
                  const dueClass =
                    dueAmount === 0
                      ? 'status-success'
                      : amountReceived > 0
                      ? 'status-warning'
                      : 'status-error';

                  return (
                    <tr key={v._id}>
                      <td>{v.weddingId?.weddingName || '-'}</td>
                      <td>{v.vendorName}</td>
                      <td>{v.serviceType}</td>
                      <td>{totalCharges.toLocaleString()}</td>
                      <td>{amountReceived.toLocaleString()}</td>
                      <td>
                        <span className={`status-pill ${dueClass}`}>
                          {dueAmount === 0 ? '0 (Paid)' : dueAmount.toLocaleString()}
                        </span>
                      </td>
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
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <h3 className="panel-title">My Payment Status</h3>
        <div className="table-wrap">
          <table className="jtable">
            <thead>
              <tr>
                <th>Wedding</th>
                <th>Vendor</th>
                <th>Expense Type</th>
                <th>Amount Paid</th>
                <th>Payment Details</th>
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 ? (
                <tr>
                  <td colSpan="5" className="empty-cell">
                    No payments recorded for your vendor profile yet.
                  </td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p._id}>
                    <td>{p.weddingId?.weddingName || '-'}</td>
                    <td>{p.vendorId?.vendorName || '-'}</td>
                    <td>{p.expenseType}</td>
                    <td>{Number(p.amount).toLocaleString()}</td>
                    <td>{p.paymentDetails}</td>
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
