import React, { useState, useEffect } from 'react';

export default function MonitoringView({ summary, devices, alarms }) {
  const [prometheusSample, setPrometheusSample] = useState('');
  const [loadingMetrics, setLoadingMetrics] = useState(false);

  const fetchPrometheusMetrics = async () => {
    setLoadingMetrics(true);
    try {
      const res = await fetch('/actuator/prometheus');
      if (res.ok) {
        const text = await res.text();
        // Show first 20 lines of prometheus metrics
        setPrometheusSample(text.split('\n').slice(0, 25).join('\n'));
      } else {
        setPrometheusSample('# Spring Boot Prometheus endpoint (/actuator/prometheus) ready on port 8080.');
      }
    } catch {
      setPrometheusSample('# Start backend to stream live Prometheus metrics from /actuator/prometheus');
    } finally {
      setLoadingMetrics(false);
    }
  };

  useEffect(() => {
    fetchPrometheusMetrics();
  }, []);

  const critCount = (alarms || []).filter(a => a.severity === 'CRITICAL' && a.status !== 'RESOLVED').length;
  const majCount = (alarms || []).filter(a => a.severity === 'MAJOR' && a.status !== 'RESOLVED').length;
  const minCount = (alarms || []).filter(a => a.severity === 'MINOR' && a.status !== 'RESOLVED').length;
  const warnCount = (alarms || []).filter(a => a.severity === 'WARNING' && a.status !== 'RESOLVED').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
          Centralized observability stack combining Spring Boot Actuator, Micrometer Prometheus metrics, and Grafana telemetry dashboards.
        </p>
      </div>

      {/* Observability Telemetry Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
        {/* Availability Meter */}
        <div style={{ backgroundColor: '#141d2e', border: '1px solid #233149', borderRadius: '8px', padding: '1.25rem' }}>
          <h4 style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '0.75rem' }}>Network Element Uptime Ratio</h4>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '2.25rem', fontWeight: '700', color: (summary?.networkAvailabilityPercent ?? 100) < 100 ? '#ef4444' : '#10b981' }} className="font-mono">
              {summary?.networkAvailabilityPercent ?? 100}%
            </span>
            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Availability SLA</span>
          </div>
          <div style={{ height: '6px', backgroundColor: '#0f172a', borderRadius: '9999px', overflow: 'hidden' }}>
            <div style={{
              width: `${summary?.networkAvailabilityPercent ?? 100}%`,
              height: '100%',
              backgroundColor: (summary?.networkAvailabilityPercent ?? 100) < 100 ? '#ef4444' : '#10b981',
              borderRadius: '9999px'
            }}></div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.75rem', color: '#64748b' }}>
            <span>{summary?.onlineDevices ?? 0} Elements Online</span>
            <span>{summary?.offlineDevices ?? 0} Elements Down</span>
          </div>
        </div>

        {/* Alarm Severity Distribution */}
        <div style={{ backgroundColor: '#141d2e', border: '1px solid #233149', borderRadius: '8px', padding: '1.25rem' }}>
          <h4 style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '0.75rem' }}>Active Alarms by Severity</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem' }}>
            <div style={{ padding: '0.5rem', backgroundColor: '#0f172a', borderRadius: '6px', textAlign: 'center', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
              <div style={{ fontSize: '0.7rem', color: '#f87171', fontWeight: '600' }}>CRITICAL</div>
              <div style={{ fontSize: '1.25rem', fontWeight: '700', color: '#ef4444' }} className="font-mono">{critCount}</div>
            </div>
            <div style={{ padding: '0.5rem', backgroundColor: '#0f172a', borderRadius: '6px', textAlign: 'center', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
              <div style={{ fontSize: '0.7rem', color: '#fbbf24', fontWeight: '600' }}>MAJOR</div>
              <div style={{ fontSize: '1.25rem', fontWeight: '700', color: '#f59e0b' }} className="font-mono">{majCount}</div>
            </div>
            <div style={{ padding: '0.5rem', backgroundColor: '#0f172a', borderRadius: '6px', textAlign: 'center', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
              <div style={{ fontSize: '0.7rem', color: '#60a5fa', fontWeight: '600' }}>MINOR</div>
              <div style={{ fontSize: '1.25rem', fontWeight: '700', color: '#3b82f6' }} className="font-mono">{minCount}</div>
            </div>
            <div style={{ padding: '0.5rem', backgroundColor: '#0f172a', borderRadius: '6px', textAlign: 'center', border: '1px solid rgba(234, 179, 8, 0.3)' }}>
              <div style={{ fontSize: '0.7rem', color: '#fde047', fontWeight: '600' }}>WARNING</div>
              <div style={{ fontSize: '1.25rem', fontWeight: '700', color: '#eab308' }} className="font-mono">{warnCount}</div>
            </div>
          </div>
        </div>

        {/* Integration Endpoints */}
        <div style={{ backgroundColor: '#141d2e', border: '1px solid #233149', borderRadius: '8px', padding: '1.25rem' }}>
          <h4 style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '0.75rem' }}>Telemetry Metrics Ports</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.75rem' }} className="font-mono">
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.3rem 0', borderBottom: '1px solid #1e293b' }}>
              <span style={{ color: '#94a3b8' }}>Prometheus Scrape:</span>
              <a href="http://localhost:8080/actuator/prometheus" target="_blank" rel="noreferrer" style={{ color: '#38bdf8', textDecoration: 'none' }}>:8080/actuator/prometheus ↗</a>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.3rem 0', borderBottom: '1px solid #1e293b' }}>
              <span style={{ color: '#94a3b8' }}>Grafana Dashboard:</span>
              <span style={{ color: '#a78bfa' }}>localhost:3001</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.3rem 0' }}>
              <span style={{ color: '#94a3b8' }}>Kafka Broker:</span>
              <span style={{ color: '#34d399' }}>localhost:9092</span>
            </div>
          </div>
        </div>
      </div>

      {/* Prometheus Telemetry Stream Inspector */}
      <div style={{ backgroundColor: '#141d2e', border: '1px solid #233149', borderRadius: '8px', padding: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <h4 style={{ fontSize: '0.9rem', fontWeight: '700', color: '#f8fafc' }}>
              Prometheus Metrics Output Preview (/actuator/prometheus)
            </h4>
            <span style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem', backgroundColor: 'rgba(16, 185, 129, 0.15)', color: '#34d399', borderRadius: '4px' }}>
              LIVE SCRAPE
            </span>
          </div>
          <button
            onClick={fetchPrometheusMetrics}
            disabled={loadingMetrics}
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
            {loadingMetrics ? 'Scraping...' : '↻ Scrape Metrics'}
          </button>
        </div>
        <pre style={{
          backgroundColor: '#090d16',
          border: '1px solid #1e293b',
          borderRadius: '6px',
          padding: '1rem',
          fontSize: '0.75rem',
          color: '#38bdf8',
          maxHeight: '220px',
          overflowY: 'auto',
          lineHeight: '1.4'
        }} className="font-mono">
          {prometheusSample || '# Awaiting backend actuator metrics...'}
        </pre>
      </div>

      {/* Docker Compose Quick-Launch Guide */}
      <div style={{ backgroundColor: '#141d2e', border: '1px solid #233149', borderRadius: '8px', padding: '1.25rem' }}>
        <h4 style={{ fontSize: '0.9rem', fontWeight: '700', color: '#f8fafc', marginBottom: '0.5rem' }}>
          Observability Stack (Docker Compose)
        </h4>
        <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.75rem' }}>
          The project includes pre-configured Docker Compose manifests in <code className="font-mono" style={{ color: '#38bdf8' }}>docker/docker-compose.yml</code> for Grafana, Prometheus, Kafka, and OpenNMS.
        </p>
        <div style={{ backgroundColor: '#090d16', padding: '0.75rem', borderRadius: '6px', border: '1px solid #1e293b' }}>
          <div style={{ fontSize: '0.7rem', color: '#64748b', marginBottom: '0.25rem' }}># Start Grafana & Prometheus monitoring containers:</div>
          <code className="font-mono" style={{ fontSize: '0.8rem', color: '#34d399' }}>
            cd docker && docker compose up -d prometheus grafana
          </code>
        </div>
      </div>
    </div>
  );
}