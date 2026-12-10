import React, { useState } from 'react';
import { api } from '../api';

export default function ServiceRequestsView({ requests, customers, plans, onReload, setCurrentView }) {
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    customerId: '',
    planId: '',
    requestType: 'NEW_SERVICE',
    notes: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!formData.customerId || !formData.planId) {
      setErrorMsg('Please select both a customer and a service plan');
      return;
    }
    setIsSubmitting(true);
    setErrorMsg('');
    try {
      await api.createServiceRequest({
        customerId: Number(formData.customerId),
        planId: Number(formData.planId),
        requestType: formData.requestType,
        notes: formData.notes
      });
      setShowModal(false);
      setFormData({ customerId: '', planId: '', requestType: 'NEW_SERVICE', notes: '' });
      onReload();
      // Jump to orchestration view so the user can watch the provisioning stages live!
      setCurrentView('orchestration');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to create service request');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
          Customer broadband service orders bridging commercial BSS contracts and OSS network provisioning.
        </p>
        <button
          onClick={() => setShowModal(true)}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#0284c7',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            fontSize: '0.85rem',
            fontWeight: '600',
            cursor: 'pointer'
          }}
        >
          + Submit New Service Order
        </button>
      </div>

      <div style={{ backgroundColor: '#141d2e', border: '1px solid #233149', borderRadius: '8px', overflow: 'hidden' }}>
        <table className="noc-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Broadband Plan</th>
              <th>Allocated Network Resources</th>
              <th>Order Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {(requests || []).length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                  No service orders found. Click "+ Submit New Service Order" to begin.
                </td>
              </tr>
            ) : (
              requests.map((r) => (
                <tr key={r.id}>
                  <td className="font-mono" style={{ color: '#38bdf8', fontWeight: '600' }}>{r.requestNumber}</td>
                  <td>
                    <div style={{ fontWeight: '600', color: '#f1f5f9' }}>
                      {r.customer ? `${r.customer.firstName} ${r.customer.lastName}` : 'N/A'}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{r.customer?.email}</div>
                  </td>
                  <td>
                    <div style={{ color: '#f1f5f9' }}>{r.plan?.name}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }} className="font-mono">{r.plan?.speedMbps} Mbps Down</div>
                  </td>
                  <td>
                    {r.allocatedIp ? (
                      <div>
                        <div className="font-mono" style={{ color: '#34d399', fontSize: '0.825rem' }}>IP: {r.allocatedIp}</div>
                        <div className="font-mono" style={{ color: '#64748b', fontSize: '0.75rem' }}>VLAN Tag: {r.vlanId}</div>
                      </div>
                    ) : (
                      <span style={{ color: '#64748b', fontSize: '0.8rem' }}>Waiting for ONAP Allocation</span>
                    )}
                  </td>
                  <td style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                    {r.requestedAt ? new Date(r.requestedAt).toLocaleString() : 'N/A'}
                  </td>
                  <td>
                    <span className={`badge ${r.status === 'ACTIVE' ? 'badge-active' : r.status === 'IN_ORCHESTRATION' ? 'badge-in-orch' : 'badge-pending'}`}>
                      {r.status}
                    </span>
                  </td>
                  <td>
                    <button
                      onClick={() => setCurrentView('orchestration')}
                      style={{
                        padding: '0.25rem 0.6rem',
                        backgroundColor: '#1e293b',
                        border: '1px solid #334155',
                        borderRadius: '4px',
                        color: '#38bdf8',
                        fontSize: '0.75rem',
                        cursor: 'pointer'
                      }}
                    >
                      Track ONAP &rarr;
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* New Service Order Modal */}
      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.75)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 50,
          padding: '1rem'
        }}>
          <div style={{
            backgroundColor: '#111827',
            border: '1px solid #1f2937',
            borderRadius: '8px',
            width: '100%',
            maxWidth: '500px',
            padding: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1f2937', paddingBottom: '0.75rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#f8fafc' }}>Create Broadband Service Request</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '1.25rem', cursor: 'pointer' }}>&times;</button>
            </div>

            {errorMsg && (
              <div style={{ padding: '0.625rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '6px', color: '#f87171', fontSize: '0.8rem' }}>
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.35rem' }}>Select Customer *</label>
                <select
                  required
                  value={formData.customerId}
                  onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                  style={{ width: '100%', padding: '0.5rem', backgroundColor: '#0f172a', border: '1px solid #233149', borderRadius: '4px', color: '#f8fafc', fontSize: '0.85rem' }}
                >
                  <option value="">-- Choose a registered customer --</option>
                  {(customers || []).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.customerCode}: {c.firstName} {c.lastName} ({c.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.35rem' }}>Select Broadband Plan *</label>
                <select
                  required
                  value={formData.planId}
                  onChange={(e) => setFormData({ ...formData, planId: e.target.value })}
                  style={{ width: '100%', padding: '0.5rem', backgroundColor: '#0f172a', border: '1px solid #233149', borderRadius: '4px', color: '#f8fafc', fontSize: '0.85rem' }}
                >
                  <option value="">-- Choose a speed tier --</option>
                  {(plans || []).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} - {p.speedMbps} Mbps (${p.price}/mo)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.35rem' }}>Provisioning Notes</label>
                <textarea
                  rows="3"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="e.g. Expedited installation requested for enterprise branch."
                  style={{ width: '100%', padding: '0.5rem', backgroundColor: '#0f172a', border: '1px solid #233149', borderRadius: '4px', color: '#f8fafc', fontSize: '0.85rem', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{ padding: '0.5rem 1rem', backgroundColor: 'transparent', border: '1px solid #334155', borderRadius: '4px', color: '#cbd5e1', fontSize: '0.85rem', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{ padding: '0.5rem 1.25rem', backgroundColor: '#0284c7', border: 'none', borderRadius: '4px', color: '#ffffff', fontSize: '0.85rem', fontWeight: '600', cursor: 'pointer' }}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit & Trigger ONAP'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}