import React, { useState } from 'react';
import { api } from '../api';

export default function OrchestrationView({ tasks, requests, onReload }) {
  const [selectedTaskId, setSelectedTaskId] = useState(tasks?.[0]?.id || null);
  const [isTriggering, setIsTriggering] = useState(false);

  const selectedTask = (tasks || []).find(t => t.id === selectedTaskId) || tasks?.[0];

  const stages = [
    { key: 'FEASIBILITY_CHECK', label: '1. Feasibility Check', desc: 'Validates subscriber profile and port capacity' },
    { key: 'RESOURCE_ALLOCATION', label: '2. Resource Allocation', desc: 'Assigns static IPv4 and 802.1Q VLAN tag' },
    { key: 'VNF_CONFIGURATION', label: '3. VNF Provisioning', desc: 'Deploys bandwidth profile to BRAS / Gateway' },
    { key: 'ACTIVATION', label: '4. Service Activation', desc: 'Executes loopback circuit test and enables traffic' }
  ];

  const getStageIndex = (stage) => {
    switch (stage) {
      case 'INITIALIZING': return 0;
      case 'FEASIBILITY_CHECK': return 1;
      case 'RESOURCE_ALLOCATION': return 2;
      case 'VNF_CONFIGURATION': return 3;
      case 'ACTIVATION':
      case 'COMPLETED': return 4;
      default: return 0;
    }
  };

  const handleRetrigger = async (requestId) => {
    setIsTriggering(true);
    try {
      await api.triggerOrchestration(requestId);
      setTimeout(() => {
        onReload();
        setIsTriggering(false);
      }, 500);
    } catch (err) {
      alert('Error triggering orchestration: ' + err.message);
      setIsTriggering(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
          Open Network Automation Platform (ONAP) Service Orchestrator (SO) pipeline coordinating multi-step network resource provisioning across virtual and physical network functions.
        </p>
      </div>

      {/* Main Orchestration Inspection Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1.5rem' }}>
        {/* Left: Active Task Pipeline Detail */}
        <div style={{ backgroundColor: '#141d2e', border: '1px solid #233149', borderRadius: '8px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {selectedTask ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#f8fafc' }}>
                      Order #{selectedTask.serviceRequest?.requestNumber}
                    </h3>
                    <span className={`badge ${selectedTask.status === 'COMPLETED' ? 'badge-active' : selectedTask.status === 'IN_PROGRESS' ? 'badge-in-orch' : 'badge-pending'}`}>
                      {selectedTask.status}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.2rem' }} className="font-mono">
                    Engine: {selectedTask.engineType} | ONAP Request ID: {selectedTask.onapRequestId || 'Generating...'}
                  </p>
                </div>
                <button
                  onClick={() => handleRetrigger(selectedTask.serviceRequest?.id)}
                  disabled={isTriggering}
                  style={{
                    padding: '0.4rem 0.8rem',
                    backgroundColor: '#1e293b',
                    color: '#38bdf8',
                    border: '1px solid #334155',
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    cursor: 'pointer'
                  }}
                >
                  {isTriggering ? 'Running...' : '↺ Re-Run Workflow'}
                </button>
              </div>

              {/* Animated Progress Bar */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.4rem' }}>
                  <span style={{ color: '#94a3b8' }}>Current Stage: <strong style={{ color: '#38bdf8' }}>{selectedTask.currentStage}</strong></span>
                  <span style={{ color: '#38bdf8', fontWeight: '700' }} className="font-mono">{selectedTask.progressPercent}%</span>
                </div>
                <div style={{ height: '8px', backgroundColor: '#0f172a', borderRadius: '9999px', overflow: 'hidden' }}>
                  <div style={{
                    width: `${selectedTask.progressPercent}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #0284c7, #22d3ee)',
                    borderRadius: '9999px',
                    transition: 'width 0.4s ease-in-out'
                  }}></div>
                </div>
              </div>

              {/* Visual Pipeline Stages */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
                {stages.map((stg, idx) => {
                  const currentIdx = getStageIndex(selectedTask.currentStage);
                  const isDone = currentIdx > idx || selectedTask.status === 'COMPLETED';
                  const isCurrent = currentIdx === idx + 1 && selectedTask.status !== 'COMPLETED';

                  return (
                    <div
                      key={stg.key}
                      style={{
                        padding: '0.85rem',
                        backgroundColor: '#0f172a',
                        border: isCurrent ? '1px solid #06b6d4' : isDone ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid #1e293b',
                        borderRadius: '6px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.35rem'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: '700', color: isDone ? '#34d399' : isCurrent ? '#38bdf8' : '#64748b' }}>
                          {stg.label}
                        </span>
                        <span>{isDone ? '✓' : isCurrent ? '⏳' : '○'}</span>
                      </div>
                      <p style={{ fontSize: '0.65rem', color: '#94a3b8' }}>{stg.desc}</p>
                    </div>
                  );
                })}
              </div>

              {/* Execution Log */}
              <div>
                <h4 style={{ fontSize: '0.85rem', fontWeight: '600', color: '#cbd5e1', marginBottom: '0.5rem' }}>
                  ONAP Provisioning Audit Trail
                </h4>
                <div style={{
                  backgroundColor: '#090d16',
                  border: '1px solid #1e293b',
                  borderRadius: '6px',
                  padding: '0.875rem',
                  maxHeight: '180px',
                  overflowY: 'auto',
                  fontSize: '0.75rem',
                  lineHeight: '1.5',
                  color: '#94a3b8'
                }} className="font-mono">
                  {selectedTask.statusLog ? (
                    selectedTask.statusLog.split('\n').map((line, idx) => (
                      <div key={idx} style={{ color: line.includes('ERROR') ? '#f87171' : line.includes('activated') ? '#34d399' : '#cbd5e1' }}>
                        {line}
                      </div>
                    ))
                  ) : (
                    <div>No log entries recorded yet.</div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
              No orchestration tasks available. Create a service order to initiate ONAP orchestration.
            </div>
          )}
        </div>

        {/* Right: Task Selector List */}
        <div style={{ backgroundColor: '#141d2e', border: '1px solid #233149', borderRadius: '8px', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#f8fafc', marginBottom: '0.25rem' }}>
            All Provisioning Tasks ({tasks?.length || 0})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '520px', overflowY: 'auto' }}>
            {(tasks || []).map((t) => {
              const isSelected = t.id === selectedTask?.id;
              return (
                <div
                  key={t.id}
                  onClick={() => setSelectedTaskId(t.id)}
                  style={{
                    padding: '0.75rem',
                    backgroundColor: isSelected ? '#1e293b' : '#0f172a',
                    border: isSelected ? '1px solid #38bdf8' : '1px solid #1e293b',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.35rem',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#f1f5f9' }} className="font-mono">
                      {t.serviceRequest?.requestNumber}
                    </span>
                    <span className={`badge ${t.status === 'COMPLETED' ? 'badge-active' : 'badge-in-orch'}`}>
                      {t.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                    {t.serviceRequest?.customer?.firstName} {t.serviceRequest?.customer?.lastName} - {t.serviceRequest?.plan?.name}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                    Stage: {t.currentStage} ({t.progressPercent}%)
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}