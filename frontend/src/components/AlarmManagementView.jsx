import React, { useState } from 'react';
import { api } from '../api';

export default function AlarmManagementView({ alarms, onReload }) {
  const [filterSeverity, setFilterSeverity] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [selectedAlarmHistory, setSelectedAlarmHistory] = useState(null);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const filtered = (alarms || []).filter(a => {
    const matchSev = filterSeverity === 'ALL' || a.severity === filterSeverity;
    const matchStat = filterStatus === 'ALL' || a.status === filterStatus;
    return matchSev && matchStat;
  });

  const handleAcknowledge = async (alarm) => {
    setActionLoadingId(alarm.id);
    try {
      await api.acknowledgeAlarm(alarm.id, 'NOC operator acknowledged fault.');
      onReload();
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleInProgress = async (alarm) => {
    setActionLoadingId(alarm.id);
    try {
      await api.inProgressAlarm(alarm.id, 'Dispatching field technician / rerouting traffic.');
      onReload();
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleResolve = async (alarm) => {
    const notes = prompt('Enter resolution notes / root cause analysis:', 'Hardware replaced and fiber port link restored.');
    if (!notes) return;
    setActionLoadingId(alarm.id);
    try {
      await api.resolveAlarm(alarm.id, notes);
      onReload();
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleViewHistory = async (alarm) => {
    try {
      const history = await api.getAlarmHistory(alarm.id);
      setSelectedAlarmHistory({ alarm, history });
      setHistoryModalOpen(true);
    } catch (err) {
      alert('Error loading history: ' + err.message);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Filters and Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
            Fault management lifecycle: <code className="font-mono" style={{ color: '#38bdf8' }}>NEW → ACKNOWLEDGED → IN PROGRESS → RESOLVED</code>. Resolving an outage restores network device status.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value)}
            style={{ padding: '0.4rem 0.75rem', backgroundColor: '#141d2e', border: '1px solid #233149', borderRadius: '4px', color: '#f8fafc', fontSize: '0.8rem' }}
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="MAJOR">Major</option>
            <option value="MINOR">Minor</option>
            <option value="WARNING">Warning</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ padding: '0.4rem 0.75rem', backgroundColor: '#141d2e', border: '1px solid #233149', borderRadius: '4px', color: '#f8fafc', fontSize: '0.8rem' }}
          >
            <option value="ALL">All Statuses</option>
            <option value="NEW">New (Unacknowledged)</option>
            <option value="ACKNOWLEDGED">Acknowledged</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>
      </div>

      {/* Alarms Table */}
      <div style={{ backgroundColor: '#141d2e', border: '1px solid #233149', borderRadius: '8px', overflow: 'hidden' }}>
        <table className="noc-table">
          <thead>
            <tr>
              <th>Alarm Code</th>
              <th>Severity</th>
              <th>Incident Title & Description</th>
              <th>Affected Element</th>
              <th>Logged At</th>
              <th>Lifecycle Status</th>
              <th>Operator Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                  No alarms match the selected filter.
                </td>
              </tr>
            ) : (
              filtered.map((a) => {
                const isLoading = actionLoadingId === a.id;
                const isResolved = a.status === 'RESOLVED';

                return (
                  <tr key={a.id} style={{ opacity: isResolved ? 0.65 : 1 }}>
                    <td className="font-mono" style={{ color: '#38bdf8', fontWeight: '600' }}>{a.alarmCode}</td>
                    <td>
                      <span className={`badge badge-${a.severity.toLowerCase()} ${a.severity === 'CRITICAL' && !isResolved ? 'pulse-critical' : ''}`}>
                        {a.severity}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: '600', color: '#f1f5f9' }}>{a.title}</div>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8', maxWidth: '340px' }}>{a.description}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: '600', color: '#f1f5f9' }}>{a.device?.deviceName}</div>
                      <div style={{ fontSize: '0.7rem', color: '#64748b' }} className="font-mono">{a.device?.ipAddress}</div>
                    </td>
                    <td style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                      {a.createdAt ? new Date(a.createdAt).toLocaleTimeString() : 'N/A'}
                    </td>
                    <td>
                      <span className={`badge ${a.status === 'NEW' ? 'badge-pending' : a.status === 'ACKNOWLEDGED' ? 'badge-warning' : a.status === 'IN_PROGRESS' ? 'badge-in-progress' : 'badge-active'}`}>
                        {a.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                        {a.status === 'NEW' && (
                          <button
                            onClick={() => handleAcknowledge(a)}
                            disabled={isLoading}
                            style={{ padding: '0.25rem 0.5rem', backgroundColor: '#eab308', color: '#0f172a', border: 'none', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '600', cursor: 'pointer' }}
                          >
                            Acknowledge
                          </button>
                        )}

                        {(a.status === 'NEW' || a.status === 'ACKNOWLEDGED') && (
                          <button
                            onClick={() => handleInProgress(a)}
                            disabled={isLoading}
                            style={{ padding: '0.25rem 0.5rem', backgroundColor: '#0284c7', color: '#ffffff', border: 'none', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '600', cursor: 'pointer' }}
                          >
                            Investigate
                          </button>
                        )}

                        {a.status !== 'RESOLVED' && (
                          <button
                            onClick={() => handleResolve(a)}
                            disabled={isLoading}
                            style={{ padding: '0.25rem 0.5rem', backgroundColor: '#059669', color: '#ffffff', border: 'none', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '600', cursor: 'pointer' }}
                          >
                            Resolve
                          </button>
                        )}

                        <button
                          onClick={() => handleViewHistory(a)}
                          style={{ padding: '0.25rem 0.5rem', backgroundColor: '#1e293b', border: '1px solid #334155', color: '#cbd5e1', borderRadius: '4px', fontSize: '0.75rem', cursor: 'pointer' }}
                        >
                          Audit History
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Alarm Audit History Modal */}
      {historyModalOpen && selectedAlarmHistory && (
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
            maxWidth: '560px',
            padding: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1f2937', paddingBottom: '0.75rem' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#f8fafc' }}>
                  Alarm Lifecycle Audit Trail: {selectedAlarmHistory.alarm.alarmCode}
                </h3>
                <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{selectedAlarmHistory.alarm.title}</p>
              </div>
              <button onClick={() => setHistoryModalOpen(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '1.25rem', cursor: 'pointer' }}>&times;</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '320px', overflowY: 'auto' }}>
              {selectedAlarmHistory.history.length === 0 ? (
                <div style={{ color: '#64748b', fontSize: '0.8rem' }}>No history entries logged.</div>
              ) : (
                selectedAlarmHistory.history.map((h, i) => (
                  <div key={h.id || i} style={{
                    padding: '0.75rem',
                    backgroundColor: '#0f172a',
                    border: '1px solid #1e293b',
                    borderRadius: '6px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.25rem'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                      <span style={{ fontWeight: '600', color: '#38bdf8' }}>
                        {h.previousStatus} &rarr; {h.newStatus}
                      </span>
                      <span style={{ color: '#64748b' }} className="font-mono">
                        {h.changedAt ? new Date(h.changedAt).toLocaleString() : ''}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                      Operator: <strong style={{ color: '#f8fafc' }}>{h.changedBy}</strong>
                    </div>
                    {h.comment && (
                      <div style={{ fontSize: '0.75rem', color: '#cbd5e1', fontStyle: 'italic', marginTop: '0.2rem' }}>
                        "{h.comment}"
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #1f2937', paddingTop: '0.75rem' }}>
              <button
                onClick={() => setHistoryModalOpen(false)}
                style={{ padding: '0.4rem 1rem', backgroundColor: '#1e293b', border: '1px solid #334155', color: '#f8fafc', borderRadius: '4px', fontSize: '0.8rem', cursor: 'pointer' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}