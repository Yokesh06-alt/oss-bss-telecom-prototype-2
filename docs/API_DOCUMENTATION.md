# REST API Documentation: Telecom OSS/BSS Prototype

Base URL: `http://localhost:8080/api/v1`

---

## 1. Customer Management (BSS)

### 1.1 List All Customers
- **Endpoint:** `GET /customers`
- **Response:** `200 OK`
```json
[
  {
    "id": 1,
    "customerCode": "CUST-1001",
    "firstName": "Sarah",
    "lastName": "Jenkins",
    "email": "sarah.jenkins@example.com",
    "phone": "+1-555-019-2831",
    "address": "42 Skyline Towers, Tech Park",
    "city": "Metropolis",
    "postalCode": "94016",
    "customerType": "RESIDENTIAL",
    "status": "ACTIVE"
  }
]
```

### 1.2 Register Customer
- **Endpoint:** `POST /customers`
- **Request Body:**
```json
{
  "firstName": "Alex",
  "lastName": "Mercer",
  "email": "alex.mercer@telecom.demo",
  "phone": "+1-555-888-9999",
  "address": "77 Innovation Parkway",
  "city": "Neo City",
  "postalCode": "94085",
  "customerType": "ENTERPRISE"
}
```
- **Response:** `201 Created`

### 1.3 Terminate Customer
- **Endpoint:** `DELETE /customers/{id}`
- **Response:** `204 No Content`

---

## 2. Service Plans (Product Catalog)

### 2.1 List Broadband Plans
- **Endpoint:** `GET /service-plans`
- **Response:** `200 OK`
```json
[
  {
    "id": 1,
    "planCode": "PLAN-50M",
    "name": "Fiber Basic 50",
    "speedMbps": 50,
    "uploadSpeedMbps": 20,
    "price": 29.99,
    "billingCycle": "MONTHLY"
  },
  {
    "id": 2,
    "planCode": "PLAN-100M",
    "name": "Fiber Ultra 100",
    "speedMbps": 100,
    "uploadSpeedMbps": 50,
    "price": 49.99,
    "billingCycle": "MONTHLY"
  },
  {
    "id": 3,
    "planCode": "PLAN-200M",
    "name": "Fiber Gig 200",
    "speedMbps": 200,
    "uploadSpeedMbps": 100,
    "price": 79.99,
    "billingCycle": "MONTHLY"
  }
]
```

---

## 3. Service Requests & Provisioning

### 3.1 Submit Service Request
- **Endpoint:** `POST /service-requests`
- **Request Body:**
```json
{
  "customerId": 1,
  "planId": 2,
  "requestType": "NEW_SERVICE",
  "notes": "Standard fiber installation."
}
```
- **Response:** `201 Created` (Automatically triggers ONAP Orchestration!)

### 3.2 List Service Requests
- **Endpoint:** `GET /service-requests`
- **Response:** `200 OK`

---

## 4. ONAP Service Orchestration (OSS)

### 4.1 Track Orchestration Task
- **Endpoint:** `GET /orchestration/tasks/{requestId}`
- **Response:** `200 OK`
```json
{
  "id": 2,
  "engineType": "SIMULATED_ONAP",
  "onapRequestId": "onap-so-req-8a4f91e0",
  "currentStage": "COMPLETED",
  "progressPercent": 100,
  "status": "COMPLETED",
  "statusLog": "[2026-10-31] Feasibility check passed\n[2026-10-31] Allocated IP 10.20.10.32 & VLAN 202\n[2026-10-31] VNF configuration deployed\n[2026-10-31] Broadband service activated"
}
```

### 4.2 Manually Re-Trigger Orchestration
- **Endpoint:** `POST /orchestration/trigger/{requestId}`
- **Response:** `200 OK`

---

## 5. Network Devices & Monitoring (OpenNMS)

### 5.1 List Monitored Elements
- **Endpoint:** `GET /devices`
- **Response:** `200 OK`

### 5.2 Simulate Device Outage / Link Failure
- **Endpoint:** `POST /devices/{id}/simulate-failure`
- **Response:** `200 OK` (Sets status `OFFLINE`, publishes Kafka `DEVICE_DOWN` event, creates `CRITICAL` alarm)

### 5.3 Simulate Device Recovery
- **Endpoint:** `POST /devices/{id}/simulate-recovery`
- **Response:** `200 OK` (Sets status `ONLINE`, latency restored)

---

## 6. Alarm Management & Lifecycle (OSS)

### 6.1 List Alarms
- **Endpoint:** `GET /alarms` or `GET /alarms?status=NEW`
- **Response:** `200 OK`

### 6.2 Acknowledge Alarm
- **Endpoint:** `PUT /alarms/{id}/acknowledge`
- **Request Body:** `{ "operatorName": "admin.noc", "notes": "Investigating" }`
- **Response:** `200 OK` (Status $\rightarrow$ `ACKNOWLEDGED`)

### 6.3 Move Alarm to In Progress
- **Endpoint:** `PUT /alarms/{id}/in-progress`
- **Request Body:** `{ "operatorName": "admin.noc", "notes": "Field crew dispatched" }`
- **Response:** `200 OK` (Status $\rightarrow$ `IN_PROGRESS`)

### 6.4 Resolve Alarm
- **Endpoint:** `PUT /alarms/{id}/resolve`
- **Request Body:** `{ "operatorName": "admin.noc", "notes": "Hardware replaced and link restored." }`
- **Response:** `200 OK` (Status $\rightarrow$ `RESOLVED`, recovers affected network element online!)

### 6.5 Alarm Audit History
- **Endpoint:** `GET /alarms/{id}/history`
- **Response:** `200 OK` (Full list of state transitions with operator comments)

---

## 7. Observability & Dashboard Metrics

### 7.1 Real-Time NOC Telemetry Summary
- **Endpoint:** `GET /dashboard/summary`
- **Response:** `200 OK`
```json
{
  "totalCustomers": 5,
  "activeCustomers": 5,
  "totalServiceRequests": 2,
  "activeServices": 2,
  "pendingActivations": 0,
  "totalNetworkDevices": 6,
  "onlineDevices": 5,
  "offlineDevices": 1,
  "activeAlarms": 2,
  "criticalAlarms": 1,
  "networkAvailabilityPercent": 83.3
}
```

### 7.2 Prometheus Metrics Scrape Endpoint
- **Endpoint:** `GET /actuator/prometheus`
- **Response:** Standard Prometheus text exposition format