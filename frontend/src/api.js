const API_BASE = '/api/v1';

async function handleResponse(response) {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData.message || errorData.error || `HTTP error ${response.status}`;
    throw new Error(message);
  }
  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  // Dashboard & Metrics
  getDashboardSummary: () => fetch(`${API_BASE}/dashboard/summary`).then(handleResponse),

  // Customers (BSS)
  getCustomers: () => fetch(`${API_BASE}/customers`).then(handleResponse),
  getCustomerById: (id) => fetch(`${API_BASE}/customers/${id}`).then(handleResponse),
  createCustomer: (data) => fetch(`${API_BASE}/customers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse),
  updateCustomer: (id, data) => fetch(`${API_BASE}/customers/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse),
  deleteCustomer: (id) => fetch(`${API_BASE}/customers/${id}`, { method: 'DELETE' }).then(handleResponse),

  // Service Plans (BSS)
  getServicePlans: () => fetch(`${API_BASE}/service-plans`).then(handleResponse),
  createServicePlan: (data) => fetch(`${API_BASE}/service-plans`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse),

  // Service Requests (BSS/OSS)
  getServiceRequests: () => fetch(`${API_BASE}/service-requests`).then(handleResponse),
  getServiceRequestById: (id) => fetch(`${API_BASE}/service-requests/${id}`).then(handleResponse),
  createServiceRequest: (data) => fetch(`${API_BASE}/service-requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse),

  // Service Orchestration (OSS / ONAP)
  getOrchestrationTasks: () => fetch(`${API_BASE}/orchestration/tasks`).then(handleResponse),
  getOrchestrationTaskByRequestId: (requestId) => fetch(`${API_BASE}/orchestration/tasks/${requestId}`).then(handleResponse),
  triggerOrchestration: (requestId) => fetch(`${API_BASE}/orchestration/trigger/${requestId}`, {
    method: 'POST'
  }).then(handleResponse),

  // Network Devices (OSS / Inventory / Monitoring)
  getNetworkDevices: () => fetch(`${API_BASE}/devices`).then(handleResponse),
  getNetworkDeviceById: (id) => fetch(`${API_BASE}/devices/${id}`).then(handleResponse),
  simulateDeviceFailure: (id) => fetch(`${API_BASE}/devices/${id}/simulate-failure`, {
    method: 'POST'
  }).then(handleResponse),
  simulateDeviceRecovery: (id) => fetch(`${API_BASE}/devices/${id}/simulate-recovery`, {
    method: 'POST'
  }).then(handleResponse),

  // Alarms (OSS / Fault Management)
  getAlarms: (status) => {
    const url = status ? `${API_BASE}/alarms?status=${encodeURIComponent(status)}` : `${API_BASE}/alarms`;
    return fetch(url).then(handleResponse);
  },
  getAlarmHistory: (alarmId) => fetch(`${API_BASE}/alarms/${alarmId}/history`).then(handleResponse),
  acknowledgeAlarm: (id, notes, operatorName = 'admin.noc') => fetch(`${API_BASE}/alarms/${id}/acknowledge`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ operatorName, notes })
  }).then(handleResponse),
  inProgressAlarm: (id, notes, operatorName = 'admin.noc') => fetch(`${API_BASE}/alarms/${id}/in-progress`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ operatorName, notes })
  }).then(handleResponse),
  resolveAlarm: (id, notes, operatorName = 'admin.noc') => fetch(`${API_BASE}/alarms/${id}/resolve`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ operatorName, notes })
  }).then(handleResponse)
};