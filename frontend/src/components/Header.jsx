import React, { useState, useEffect } from 'react';

export default function Header({ currentView, onRefresh, isRefreshing }) {
  const [time, setTime] = useState(new Date().toUTCString());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date().toUTCString()), 1000);
    return () => clearInterval(timer);
  }, []);

  const viewTitles = {
    dashboard: { title: 'Network Operations Center Overview', domain: 'CENTRAL OBSERVABILITY' },
    customers: { title: 'Customer Management Console', domain: 'BSS - COMMERCIAL DOMAIN' },
    plans: { title: 'Broadband Product Catalog', domain: 'BSS - SERVICE CATALOG' },
    requests: { title: 'Service Orders & Fulfillment', domain: 'BSS/OSS BOUNDARY' },
    orchestration: { title: 'ONAP Service Orchestration Pipeline', domain: 'OSS - ORCHESTRATION' },
    devices: { title: 'Network Topology & Element Inventory', domain: 'OSS - NETWORK MANAGEMENT' },
    alarms: { title: 'Fault Management & Alarm Lifecycle', domain: 'OSS - SERVICE ASSURANCE' },
    monitoring: { title: 'Grafana & Prometheus Observability', domain: 'OSS - TELEMETRY & METRICS' },
    settings: { title: 'System Configuration & Integration Architecture', domain: 'SYSTEM ARCHITECTURE' }
  };

  const currentInfo = viewTitles[currentView] || { title: 'Telecom Management', domain: 'OSS/BSS' };

  return (
    <header style={{
      height: '65px',
      backgroundColor: '#0f172a',
      borderBottom: '1px solid #1e293b',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 1.5rem',
      flexShrink: 0
    }}>
      {/* View Title */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#f8fafc' }}>{currentInfo.title}</h2>
          <span style={{ fontSize: '0.65rem', padding: '0.15rem 0.5rem', borderRadius: '4px', backgroundColor: 'rgba(6, 182, 212, 0.1)', color: '#22d3ee', border: '1px solid rgba(6, 182, 212, 0.25)', fontWeight: '600' }}>
            {currentInfo.domain}
          </span>
        </div>
      </div>

      {/* Status Bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {/* UTC Clock */}
        <div style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '0.35rem' }} className="font-mono">
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block' }}></span>
          <span>{time}</span>
        </div>

        {/* Integration Status Badges */}
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <div style={{ padding: '0.2rem 0.5rem', backgroundColor: '#141d2e', border: '1px solid #233149', borderRadius: '4px', fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ color: '#64748b' }}>ONAP:</span>
            <span style={{ color: '#38bdf8', fontWeight: '600' }}>SIMULATED</span>
          </div>
          <div style={{ padding: '0.2rem 0.5rem', backgroundColor: '#141d2e', border: '1px solid #233149', borderRadius: '4px', fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ color: '#64748b' }}>OpenNMS:</span>
            <span style={{ color: '#34d399', fontWeight: '600' }}>ACTIVE</span>
          </div>
          <div style={{ padding: '0.2rem 0.5rem', backgroundColor: '#141d2e', border: '1px solid #233149', borderRadius: '4px', fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ color: '#64748b' }}>Kafka:</span>
            <span style={{ color: '#a78bfa', fontWeight: '600' }}>EVENT-BUS</span>
          </div>
        </div>

        {/* Refresh Button */}
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          style={{
            padding: '0.35rem 0.75rem',
            backgroundColor: '#1e293b',
            color: '#f8fafc',
            border: '1px solid #334155',
            borderRadius: '6px',
            fontSize: '0.75rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem',
            transition: 'background-color 0.15s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#334155'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1e293b'}
        >
          <svg style={{ width: '14px', height: '14px', fill: 'currentColor', animation: isRefreshing ? 'spin 1s linear infinite' : 'none' }} viewBox="0 0 24 24">
            <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
          </svg>
          <span>Refresh</span>
        </button>
      </div>
    </header>
  );
}