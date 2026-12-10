# Open-Source End-to-End OSS/BSS Prototype

An enterprise-grade, beginner-friendly telecommunications OSS/BSS (Operations Support Systems / Business Support Systems) simulation prototype developed for a capstone college project.

---

## 1. Project Overview

### Problem Statement
In telecommunications education, students typically learn network monitoring tools (like OpenNMS) or business management concepts in isolation. They rarely experience how customer service orders, automated service orchestration, network element health, fault management, and NOC observability interconnect in an end-to-end telecom carrier workflow.

### Proposed Solution
This project provides a full-stack, modular prototype demonstrating the complete telecom lifecycle:
- **BSS Domain:** Customer management and broadband plan catalog (50 Mbps, 100 Mbps, 200 Mbps).
- **BSS/OSS Boundary:** Commercial service order capture and fulfillment tracking.
- **OSS Domain:** Service orchestration modeled after **ONAP (Open Network Automation Platform)**, resource provisioning (IP allocation and 802.1Q VLAN assignment), and VNF deployment.
- **Network Assurance:** Continuous device inventory monitoring modeled after **OpenNMS**, automated fault detection, and ICMP ping latency tracking.
- **Event Communication:** Event-driven architecture with **Apache Kafka** transferring device outage telemetry to the fault management engine.
- **Alarm Lifecycle:** Complete telecom fault lifecycle: `NEW` $\rightarrow$ `ACKNOWLEDGED` $\rightarrow$ `IN PROGRESS` $\rightarrow$ `RESOLVED` with audit logging.
- **Observability:** Centralized telecom Network Operations Center (NOC) dashboard and Prometheus metrics export for **Grafana**.

---

## 2. Technology Stack

- **Frontend:** React 18, Vite 5, Modern NOC Dark-Themed UI, CSS Variables
- **Backend:** Java 21/25 LTS, Spring Boot 3.3.5 (Spring Web, Spring Data JPA, Hibernate, Actuator, Spring Kafka)
- **Database:** Dual-mode support for MySQL 8.0+ and in-memory H2 (for instant zero-install execution)
- **Event Bus:** Apache Kafka (with Spring ApplicationEvent fallback)
- **Monitoring & Metrics:** Micrometer, Prometheus (`/actuator/prometheus`), Grafana 10.4
- **Telecom Frameworks:** ONAP Service Orchestration (SO) adapter, OpenNMS network poller adapter

---

## 3. Project Directory Structure

```
oss-bss-telecom-prototype/
├── backend/                              # Spring Boot REST API Application
│   ├── pom.xml                           # Maven dependencies & build configuration
│   └── src/main/
│       ├── java/com/telecom/ossbss/
│       │   ├── adapter/
│       │   │   ├── kafka/                # Kafka event publisher & consumer
│       │   │   ├── onap/                 # Simulated ONAP SO & real ONAP REST client
│       │   │   └── opennms/              # Simulated NMS poller & OpenNMS REST client
│       │   ├── config/                   # CORS, WebConfig, and DataInitializer
│       │   ├── controller/               # REST API endpoints (/api/v1/*)
│       │   ├── dto/                      # Data Transfer Objects
│       │   ├── entity/                   # JPA database entities
│       │   ├── exception/                # Global exception handlers
│       │   ├── repository/               # Spring Data JPA repositories
│       │   ├── service/                  # Core business logic services
│       │   └── OssBssApplication.java    # Spring Boot entry point
│       └── resources/
│           └── application.yml           # Multi-profile configuration (dev / mysql)
│
├── frontend/                             # React NOC Dashboard
│   ├── index.html                        # Single-page HTML shell
│   ├── package.json                      # React & Vite dependencies
│   ├── vite.config.js                    # Vite dev server & API proxy config
│   └── src/
│       ├── api.js                        # Central REST API client
│       ├── App.jsx                       # Main application state & polling
│       ├── index.css                     # Telecom NOC dark theme styling
│       └── components/                   # Modular dashboard views
│           ├── Sidebar.jsx               # Navigation bar with badges
│           ├── Header.jsx                # Digital clock & integration status
│           ├── DashboardView.jsx         # Central NOC overview & KPI cards
│           ├── CustomersView.jsx         # BSS customer management
│           ├── ServicePlansView.jsx      # BSS broadband plan catalog
│           ├── ServiceRequestsView.jsx   # Order capture & provisioning tracker
│           ├── OrchestrationView.jsx     # ONAP visual multi-stage pipeline
│           ├── NetworkDevicesView.jsx    # Network element inventory & fault injection
│           ├── AlarmManagementView.jsx   # Fault lifecycle & audit modal
│           ├── MonitoringView.jsx        # Prometheus metrics & Grafana setup
│           └── SettingsView.jsx          # Architecture & Viva defense reference
│
├── database/                             # Database Scripts
│   ├── schema.sql                        # MySQL relational DDL schema
│   ├── seed-data.sql                     # Telecom catalog & sample inventory
│   └── README.md                         # Database setup guide
│
├── docker/                               # Observability & Infrastructure
│   ├── docker-compose.yml                # Kafka, Prometheus, and Grafana containers
│   ├── prometheus/prometheus.yml         # Scrape config targeting Spring Actuator
│   └── grafana/                          # Auto-provisioned datasource & dashboard
│
└── docs/                                 # Documentation & Viva Materials
    ├── ARCHITECTURE.md                   # System Architecture & ER Diagrams
    ├── API_DOCUMENTATION.md              # REST API Reference
    └── VIVA_AND_INTERVIEW_GUIDE.md       # Capstone presentation & defense guide
```

---

## 4. Quick Start Guide

### Prerequisites
- **Java:** JDK 17, 21, or 25 LTS
- **Node.js:** Node 18+ and npm
- **Database:** H2 (built-in zero config) or MySQL 8.0

### Running the Backend (Spring Boot)
Open a terminal in `backend/`:
```bash
# Run with Maven Wrapper or Maven
mvn spring-boot:run
```
*The backend starts at `http://localhost:8080` with H2 console at `http://localhost:8080/h2-console`.*

### Running the Frontend (React NOC Dashboard)
Open a second terminal in `frontend/`:
```bash
# Install dependencies (first time only)
npm install

# Start Vite dev server
npm run dev
```
*Open your browser at `http://localhost:5173/` to view the Telecom NOC Console.*

### Running the Monitoring Stack (Optional Docker)
To launch Prometheus and Grafana:
```bash
cd docker
docker compose up -d prometheus grafana
```
- **Prometheus:** `http://localhost:9090`
- **Grafana:** `http://localhost:3001` (Credentials: `admin` / `admin`)

---

## 5. End-to-End Demo Scenario Walkthrough

To demonstrate the full telecom lifecycle during your college presentation:

1. **View NOC Dashboard:** Open `http://localhost:5173/`. Observe initial availability (83.3%), active customers, and core routers.
2. **Register Customer (BSS):** Navigate to **Customers**, click `+ Register New Customer`, enter "Alex Mercer", `alex@telecom.demo`.
3. **Select Broadband Plan (BSS):** Navigate to **Service Plans**, review the 50M, 100M, and 200M offerings, and click `+ Order This Plan`.
4. **Submit Service Order:** Select Alex Mercer and submit. The order is assigned `REQ-2026-002`.
5. **Watch ONAP Orchestration (OSS):** Navigate to **ONAP Orchestration**. Watch the real-time progress bar transition through:
   - *Stage 1: Feasibility Check* (verifies OLT port capacity)
   - *Stage 2: Resource Allocation* (assigns static IPv4 e.g. `10.20.10.32` and 802.1Q VLAN `202`)
   - *Stage 3: VNF Provisioning* (deploys bandwidth profile to BRAS gateway)
   - *Stage 4: Activation & Circuit Test* (updates service order status to `ACTIVE`)
6. **Inject Network Outage (Fault Injection):** Navigate to **Network Devices**, locate `Core-Router-01` (`DEV-CR-01`), and click `⚡ Simulate Cut / Outage`.
7. **Kafka Event & Alarm Generation:** The router drops `OFFLINE`. An event is emitted via Kafka. The Alarm Engine instantly raises a `CRITICAL` alarm (`ALM-2026-003`). Network availability drops.
8. **Alarm Lifecycle (Assurance):** Navigate to **Alarm Management**:
   - Click `Acknowledge` $\rightarrow$ status changes to `ACKNOWLEDGED`.
   - Click `Investigate` $\rightarrow$ status changes to `IN_PROGRESS`.
   - Click `Resolve` $\rightarrow$ enter root cause "Replaced faulty SFP+ transceiver". Status changes to `RESOLVED`.
9. **Automated Recovery:** The system logs the transition in the audit history and automatically restores `Core-Router-01` back `ONLINE`! Availability returns to normal.
10. **Observability (Grafana):** Navigate to **Observability & Grafana** to inspect live Prometheus scrape metrics from `/actuator/prometheus`.

---

## 6. College Viva & Technical Questions

Consult [`docs/VIVA_AND_INTERVIEW_GUIDE.md`](docs/VIVA_AND_INTERVIEW_GUIDE.md) for 25+ detailed questions and answers covering:
- BSS vs. OSS architectural separation
- ONAP Service Orchestrator (SO) design and adapter pattern
- OpenNMS polling and SNMP/ICMP reachability
- Apache Kafka event streaming for high-throughput fault storms
- The 4-stage telecom Alarm Lifecycle