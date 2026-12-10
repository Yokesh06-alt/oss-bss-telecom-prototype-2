import React from 'react';

export default function SettingsView() {
  const integrations = [
    {
      name: 'ONAP (Open Network Automation Platform)',
      role: 'OSS Service Orchestration',
      currentMode: 'Simulated Adapter (Active)',
      status: 'OPERATIONAL',
      desc: 'Simulates multi-stage provisioning (Feasibility -> IP/VLAN Allocation -> VNF Configuration -> Activation). Real ONAP REST client available in RealOnapAdapter.java.'
    },
    {
      name: 'OpenNMS (Network Management System)',
      role: 'OSS Fault & Performance Monitoring',
      currentMode: 'Simulated Poller (Active)',
      status: 'OPERATIONAL',
      desc: 'Performs ICMP ping reachability checks and telemetry monitoring. Real OpenNMS REST client implemented in RealOpenNmsAdapter.java.'
    },
    {
      name: 'Apache Kafka Broker',
      role: 'Event Bus Communication',
      currentMode: 'Dual Mode (In-Memory Fallback Active)',
      status: 'CONNECTED',
      desc: 'Dispatches device outage events and alarm updates. Operates via KafkaTemplate on port 9092 when Docker is up, or Spring EventBus when offline.'
    },
    {
      name: 'Relational Database',
      role: 'BSS & OSS State Persistence',
      currentMode: 'Dual Mode: H2 (Dev) / MySQL (Production)',
      status: 'READY',
      desc: 'Contains schemas for customers, service plans, service requests, orchestration tasks, network devices, and alarms. Toggle profile in application.yml.'
    }
  ];

  const vivaPoints = [
    { q: 'What is BSS (Business Support Systems)?', a: 'BSS manages customer-facing processes: subscriber registration, broadband product catalog (50/100/200 Mbps), order capture, and billing.' },
    { q: 'What is OSS (Operations Support Systems)?', a: 'OSS manages network infrastructure and services: service orchestration, device inventory, IP/VLAN allocation, network monitoring, and alarm lifecycle management.' },
    { q: 'What is the role of ONAP in this project?', a: 'ONAP coordinates the service provisioning pipeline: checking port feasibility, assigning network resources, and activating customer broadband across network functions.' },
    { q: 'How does Kafka communicate device failures?', a: 'When OpenNMS detects an outage on a core router or switch, it emits a DeviceDownEvent to the Kafka topic telecom-device-events. The Alarm Engine consumes this event to create an alarm without blocking the monitoring poller.' },
    { q: 'What is the Alarm Lifecycle?', a: 'NEW (unacknowledged fault) -> ACKNOWLEDGED (NOC operator investigating) -> IN PROGRESS (field technician dispatched) -> RESOLVED (fault cleared, device restored online).' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
          Telecom system integration settings, architectural topology, and project defense viva reference.
        </p>
      </div>

      {/* Integration Adapter Architecture */}
      <div style={{ backgroundColor: '#141d2e', border: '1px solid #233149', borderRadius: '8px', padding: '1.25rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#f8fafc', marginBottom: '1rem' }}>
          Pluggable Integration Architecture & Current Status
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
          {integrations.map((item, idx) => (
            <div key={idx} style={{ padding: '1rem', backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '6px', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#f1f5f9' }}>{item.name}</span>
                <span className="badge badge-online">{item.status}</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: '#38bdf8', fontWeight: '600' }}>{item.role}</div>
              <div style={{ fontSize: '0.725rem', color: '#a78bfa' }}>Mode: {item.currentMode}</div>
              <p style={{ fontSize: '0.725rem', color: '#94a3b8', marginTop: '0.35rem', lineHeight: '1.4' }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* College Project Viva Defense Reference */}
      <div style={{ backgroundColor: '#141d2e', border: '1px solid #233149', borderRadius: '8px', padding: '1.25rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#f8fafc', marginBottom: '1rem' }}>
          Telecom OSS/BSS Capstone Viva Reference & Architecture Concepts
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {vivaPoints.map((vp, i) => (
            <div key={i} style={{ padding: '0.875rem', backgroundColor: '#0f172a', borderLeft: '3px solid #06b6d4', borderRadius: '0 6px 6px 0' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: '600', color: '#f8fafc', marginBottom: '0.25rem' }}>
                Q{i + 1}: {vp.q}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#cbd5e1', lineHeight: '1.5' }}>
                {vp.a}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}