import React from 'react';

export default function ServicePlansView({ plans, onSelectPlan }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
          Select and provision broadband internet offerings across residential and enterprise tiers with distinct bandwidth, upload rates, and service level agreements (SLAs).
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
        {(plans || []).map((plan) => {
          const isTopTier = plan.speedMbps >= 200;
          return (
            <div
              key={plan.id}
              style={{
                backgroundColor: '#141d2e',
                border: isTopTier ? '2px solid #06b6d4' : '1px solid #233149',
                borderRadius: '8px',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                position: 'relative'
              }}
            >
              {isTopTier && (
                <div style={{
                  position: 'absolute',
                  top: '-12px',
                  right: '16px',
                  backgroundColor: '#06b6d4',
                  color: '#090d16',
                  fontSize: '0.65rem',
                  fontWeight: '700',
                  padding: '0.2rem 0.6rem',
                  borderRadius: '9999px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>
                  Top Tier
                </div>
              )}

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.5rem' }}>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: '#f8fafc' }}>{plan.name}</h3>
                  <span className="font-mono" style={{ fontSize: '0.75rem', color: '#64748b' }}>{plan.planCode}</span>
                </div>

                <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '1.25rem', minHeight: '38px' }}>
                  {plan.description}
                </p>

                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem', marginBottom: '1.25rem' }}>
                  <span style={{ fontSize: '2rem', fontWeight: '700', color: '#f8fafc' }} className="font-mono">${plan.price}</span>
                  <span style={{ fontSize: '0.8rem', color: '#64748b' }}>/ {plan.billingCycle.toLowerCase()}</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', padding: '1rem 0', borderTop: '1px solid #1e293b', borderBottom: '1px solid #1e293b', marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem' }}>
                    <span style={{ color: '#94a3b8' }}>Download Speed:</span>
                    <span style={{ color: '#38bdf8', fontWeight: '600' }} className="font-mono">{plan.speedMbps} Mbps</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem' }}>
                    <span style={{ color: '#94a3b8' }}>Upload Speed:</span>
                    <span style={{ color: '#38bdf8', fontWeight: '600' }} className="font-mono">{plan.uploadSpeedMbps} Mbps</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem' }}>
                    <span style={{ color: '#94a3b8' }}>SLA Uptime:</span>
                    <span style={{ color: '#10b981', fontWeight: '600' }}>99.9% Fiber Guarantee</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => onSelectPlan(plan)}
                style={{
                  width: '100%',
                  padding: '0.625rem',
                  backgroundColor: isTopTier ? '#06b6d4' : '#1e293b',
                  color: isTopTier ? '#090d16' : '#38bdf8',
                  border: isTopTier ? 'none' : '1px solid #334155',
                  borderRadius: '6px',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'background-color 0.15s'
                }}
              >
                + Order This Plan
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}