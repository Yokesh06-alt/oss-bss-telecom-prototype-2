import React from 'react';

export default function DashboardView({ summary, devices, alarms, requests, setCurrentView, onSimulateOutage }) {
  const cards = [
    { label: 'Total Customers', val: summary?.totalCustomers ?? 0, sub: `${summary?.activeCustomers ?? 0} Active`, color: '#38bdf8', icon: '👤' },
    { label: 'Active Services', val: summary?.activeServices ?? 0, sub: `${summary?.pendingActivations ?? 0} In Provisioning`, color: '#34d399', icon: '🌐' },
    { label: 'Network Availability', val: `${summary?.networkAvailabilityPercent ?? 100}%`, sub: `${summary?.onlineDevices ?? 0} / ${summary?.totalNetworkDevices ?? 0} Online`, color: (summary?.networkAvailabilityPercent ?? 100) < 100 ? '#ef4444' : '#10b981', icon: '📡' },
    { label: 'Active Alarms', val: summary?.activeAlarms ?? 0, sub: `${summary?.criticalAlarms ?? 0} Critical Outages`, color: (summary?.criticalAlarms ?? 0) > 0 ? '#ef4444' : '#10b981', icon: '🚨' }
  ];

  const recentAlarms = (alarms || []).filter(a => a.status !== 'RESOLVED').slice(0, 4);
  const recentRequests = (requests || []).slice(0, 4);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Quick Action Banner */}
      <div style={{
        backgroundColor: '#141d2e',
        border: '1px solid #233149',
        borderRadius: '8px',
        padding: '1.25rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'linear-gradient(90deg, #141d2e 0%, #1e293b 100%)'
      }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#f8fafc', marginBottom: '0.25rem' }}>
            Telecom End-to-End OSS/BSS Simulation Environment
          </h3>
          <p style={{ fontSize: '0.825rem', color: '#94a3b8' }}>
            Simulate customer service ordering (BSS), automated ONAP service orchestration (OSS), real-time network fault detection (OpenNMS), and Kafka-driven alarm management.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexShrink: 0 }}>
          <button
            onClick={() => setCurrentView('requests')}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#0284c7',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              fontSize: '0.825rem',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            + Order Broadband
          </button>
          <button
            onClick={() => setCurrentView('devices')}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#dc2626',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              fontSize: '0.825rem',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            ⚡ Simulate Network Outage
          </button>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
        {cards.map((c, i) => (
          <div key={i} style={{
            backgroundColor: '#141d2e',
            border: '1px solid #233149',
            borderRadius: '8px',
            padding: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: '500' }}>{c.label}</span>
              <span style={{ fontSize: '1.25rem' }}>{c.icon}</span>
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: '700', color: c.color }} className="font-mono">
              {c.val}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{c.sub}</div>
          </div>
        ))}
      </div>

      {/* Dual Column: Network Inventory Status & Active Alarms */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem' }}>
        {/* Network Element Topology Health */}
        <div style={{ backgroundColor: '#141d2e', border: '1px solid #233149', borderRadius: '8px', padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#f8fafc' }}>Core & Metro Network Elements</h3>
            <button
              onClick={() => setCurrentView('devices')}
              style={{ background: 'none', border: 'none', color: '#38bdf8', fontSize: '0.75rem', cursor: 'pointer', fontWeight: '600' }}
            >
              View All Topology &rarr;
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.75rem' }}>
            {(devices || []).slice(0, 6).map((d) => {
              const isOnline = d.status === 'ONLINE';
              return (
                <div key={d.id} style={{
                  padding: '0.75rem',
                  backgroundColor: '#0f172a',
                  border: isOnline ? '1px solid #1e293b' : '1px solid rgba(239, 68, 68, 0.4)',
                  borderRadius: '6px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.35rem'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: '600', color: '#f1f5f9' }}>{d.deviceName}</span>
                    <span className={isOnline ? 'badge badge-online' : 'badge badge-offline pulse-critical'}>
                      {d.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#64748b' }} className="font-mono">{d.ipAddress}</div>
                  <div style={{ fontSize: '0.7rem', color: '#94a3b8', display: 'flex', justifyContent: 'space-between' }}>
                    <span>{d.deviceType}</span>
                    <span className="font-mono">{isOnline ? `${d.responseTimeMs}ms` : 'FAIL'}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Alarms Console */}
        <div style={{ backgroundColor: '#141d2e', border: '1px solid #233149', borderRadius: '8px', padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#f8fafc' }}>Active Network Alarms</h3>
            <button
              onClick={() => setCurrentView('alarms')}
              style={{ background: 'none', border: 'none', color: '#38bdf8', fontSize: '0.75rem', cursor: 'pointer', fontWeight: '600' }}
            >
              Full Alarm Manager &rarr;
            </button>
          </div>

          {recentAlarms.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>
              ✓ No active alarms. All monitored network elements operational.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {recentAlarms.map((a) => (
                <div key={a.id} style={{
                  padding: '0.75rem',
                  backgroundColor: '#0f172a',
                  borderLeft: `4px solid ${a.severity === 'CRITICAL' ? '#ef4444' : a.severity === 'MAJOR' ? '#f59e0b' : '#3b82f6'}`,
                  borderRadius: '0 6px 6px 0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                      <span className={`badge badge-${a.severity.toLowerCase()}`}>{a.severity}</span>
                      <span style={{ fontSize: '0.825rem', fontWeight: '600', color: '#f1f5f9' }}>{a.title}</span>
                    </div>
                    <p style={{ fontSize: '0.725rem', color: '#94a3b8' }}>{a.device?.deviceName} ({a.device?.ipAddress})</p>
                  </div>
                  <span className={`badge badge-${a.status === 'NEW' ? 'pending' : 'in-progress'}`}>{a.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Service Requests / Fulfillment */}
      <div style={{ backgroundColor: '#141d2e', border: '1px solid #233149', borderRadius: '8px', padding: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#f8fafc' }}>Recent Service Provisioning Pipeline</h3>
          <button
            onClick={() => setCurrentView('requests')}
            style={{ background: 'none', border: 'none', color: '#38bdf8', fontSize: '0.75rem', cursor: 'pointer', fontWeight: '600' }}
          >
            View All Requests &rarr;
          </button>
        </div>
        <table className="noc-table">
          <thead>
            <tr>
              <th>Order #</th>
              <th>Customer</th>
              <th>Broadband Plan</th>
              <th>Assigned IP & VLAN</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {recentRequests.map((req) => (
              <tr key={req.id}>
                <td className="font-mono" style={{ color: '#38bdf8', fontWeight: '600' }}>{req.requestNumber}</td>
                <td>{req.customer ? `${req.customer.firstName} ${req.customer.lastName}` : 'N/A'}</td>
                <td>{req.plan ? req.plan.name : 'Standard Plan'}</td>
                <td className="font-mono">
                  {req.allocatedIp ? `${req.allocatedIp} (VLAN ${req.vlanId})` : '<span style="color: #64748b;">Pending Orchestration</span>'}
                </td>
                <td>
                  <span className={`badge ${req.status === 'ACTIVE' ? 'badge-active' : req.status === 'IN_ORCHESTRATION' ? 'badge-in-orch' : 'badge-pending'}`}>
                    {req.status}
                  </span>
                </td>
                <td>
                  <button
                    onClick={() => setCurrentView('orchestration')}
                    style={{ background: 'none', border: '1px solid #334155', borderRadius: '4px', color: '#cbd5e1', padding: '0.2rem 0.5rem', fontSize: '0.75rem', cursor: 'pointer' }}
                  >
                    Track ONAP
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}