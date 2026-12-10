import React, { useState } from 'react';
import { api } from '../api';

export default function NetworkDevicesView({ devices, onReload, setCurrentView }) {
  const [filterType, setFilterType] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [loadingDeviceId, setLoadingDeviceId] = useState(null);

  const filtered = (devices || []).filter(d => {
    const matchType = filterType === 'ALL' || d.deviceType === filterType;
    const matchStatus = filterStatus === 'ALL' || d.status === filterStatus;
    return matchType && matchStatus;
  });

  const handleSimulateFailure = async (id, name) => {
    setLoadingDeviceId(id);
    try {
      await api.simulateDeviceFailure(id);
      onReload();
    } catch (err) {
      alert(`Error simulating failure on ${name}: ` + err.message);
    } finally {
      setLoadingDeviceId(null);
    }
  };

  const handleSimulateRecovery = async (id, name) => {
    setLoadingDeviceId(id);
    try {
      await api.simulateDeviceRecovery(id);
      onReload();
    } catch (err) {
      alert(`Error recovering ${name}: ` + err.message);
    } finally {
      setLoadingDeviceId(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Intro & Telemetry Status */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
            Physical and virtual network elements monitored via OpenNMS polling engine. Simulate outages to trigger Kafka telemetry and automated alarm workflows.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            style={{ padding: '0.4rem 0.75rem', backgroundColor: '#141d2e', border: '1px solid #233149', borderRadius: '4px', color: '#f8fafc', fontSize: '0.8rem' }}
          >
            <option value="ALL">All Device Types</option>
            <option value="ROUTER">Routers</option>
            <option value="SWITCH">Switches</option>
            <option value="BRAS">BRAS Gateways</option>
            <option value="OLT">Fiber OLTs</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ padding: '0.4rem 0.75rem', backgroundColor: '#141d2e', border: '1px solid #233149', borderRadius: '4px', color: '#f8fafc', fontSize: '0.8rem' }}
          >
            <option value="ALL">All Statuses</option>
            <option value="ONLINE">Online Only</option>
            <option value="OFFLINE">Offline Only</option>
          </select>
        </div>
      </div>

      {/* Network Device Topology Table */}
      <div style={{ backgroundColor: '#141d2e', border: '1px solid #233149', borderRadius: '8px', overflow: 'hidden' }}>
        <table className="noc-table">
          <thead>
            <tr>
              <th>Device Code</th>
              <th>Element Name</th>
              <th>IP Address</th>
              <th>Type / Vendor</th>
              <th>Physical POP Location</th>
              <th>ICMP Latency</th>
              <th>Status</th>
              <th>Fault Injection Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                  No network elements match the selected filter.
                </td>
              </tr>
            ) : (
              filtered.map((dev) => {
                const isOnline = dev.status === 'ONLINE';
                const isLoading = loadingDeviceId === dev.id;

                return (
                  <tr key={dev.id} style={{ backgroundColor: !isOnline ? 'rgba(239, 68, 68, 0.05)' : 'transparent' }}>
                    <td className="font-mono" style={{ color: '#38bdf8', fontWeight: '600' }}>{dev.deviceCode}</td>
                    <td>
                      <div style={{ fontWeight: '600', color: '#f1f5f9' }}>{dev.deviceName}</div>
                      <div style={{ fontSize: '0.7rem', color: '#64748b' }} className="font-mono">{dev.opennmsNodeId || 'NMS-Polled'}</div>
                    </td>
                    <td className="font-mono" style={{ color: '#f8fafc', fontSize: '0.85rem' }}>{dev.ipAddress}</td>
                    <td>
                      <div style={{ color: '#f1f5f9', fontSize: '0.825rem' }}>{dev.deviceType}</div>
                      <div style={{ fontSize: '0.725rem', color: '#64748b' }}>{dev.vendor} {dev.model}</div>
                    </td>
                    <td style={{ fontSize: '0.825rem', color: '#cbd5e1' }}>{dev.location}</td>
                    <td className="font-mono">
                      {isOnline ? (
                        <span style={{ color: dev.responseTimeMs < 10 ? '#34d399' : '#fbbf24', fontWeight: '600', fontSize: '0.825rem' }}>
                          {dev.responseTimeMs} ms
                        </span>
                      ) : (
                        <span style={{ color: '#ef4444', fontWeight: '700', fontSize: '0.825rem' }}>UNREACHABLE</span>
                      )}
                    </td>
                    <td>
                      <span className={isOnline ? 'badge badge-online' : 'badge badge-offline pulse-critical'}>
                        {dev.status}
                      </span>
                    </td>
                    <td>
                      {isOnline ? (
                        <button
                          onClick={() => handleSimulateFailure(dev.id, dev.deviceName)}
                          disabled={isLoading}
                          style={{
                            padding: '0.3rem 0.65rem',
                            backgroundColor: 'rgba(239, 68, 68, 0.15)',
                            color: '#f87171',
                            border: '1px solid rgba(239, 68, 68, 0.35)',
                            borderRadius: '4px',
                            fontSize: '0.75rem',
                            fontWeight: '600',
                            cursor: 'pointer'
                          }}
                        >
                          {isLoading ? 'Injecting...' : '⚡ Simulate Cut / Outage'}
                        </button>
                      ) : (
                        <button
                          onClick={() => handleSimulateRecovery(dev.id, dev.deviceName)}
                          disabled={isLoading}
                          style={{
                            padding: '0.3rem 0.65rem',
                            backgroundColor: 'rgba(16, 185, 129, 0.15)',
                            color: '#34d399',
                            border: '1px solid rgba(16, 185, 129, 0.35)',
                            borderRadius: '4px',
                            fontSize: '0.75rem',
                            fontWeight: '600',
                            cursor: 'pointer'
                          }}
                        >
                          {isLoading ? 'Restoring...' : '✓ Restore Device Online'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}