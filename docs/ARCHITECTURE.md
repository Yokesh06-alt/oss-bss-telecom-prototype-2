# System Architecture & Technical Specifications

**Project Title:** Open-Source End-to-End Telecom OSS/BSS Prototype  
**Target Domain:** Telecommunications (Broadband Fulfillment & Network Assurance)

---

## 1. Domain Separation: BSS vs. OSS

In enterprise telecommunications operators (e.g., AT&T, Vodafone, Deutsche Telekom, Jio), IT architecture is strictly divided into two cooperating domains:

```
+-----------------------------------------------------------------------------------------+
|                                      BSS DOMAIN                                         |
|    - Customer Onboarding & CRM          - Service Plan Catalog (50/100/200 Mbps)        |
|    - Order Capture & Commercial Terms   - Customer Account Lifecycle                    |
+--------------------------------------------+--------------------------------------------+
                                             | Service Order Request (API)
                                             v
+--------------------------------------------+--------------------------------------------+
|                                      OSS DOMAIN                                         |
|    - Service Orchestration (ONAP SO)    - Resource Provisioning (IP & 802.1Q VLAN)      |
|    - Virtual Network Function Config    - Network Element Inventory (Routers/Switches)  |
|    - Fault Management & Alarms (NEW -> ACK -> IN_PROGRESS -> RESOLVED)                  |
|    - Real-time Network Monitoring (OpenNMS ICMP/SNMP Poller)                            |
+--------------------------------------------+--------------------------------------------+
                                             | Event Streaming (Kafka Broker)
                                             v
+--------------------------------------------+--------------------------------------------+
|                             OBSERVABILITY & NOC CONSOLE                                 |
|    - React Telecom NOC Dashboard        - Prometheus Actuator Time-Series Exporter     |
|    - Grafana Telemetry Metrics          - Network Availability & SLA Monitoring         |
+-----------------------------------------------------------------------------------------+
```

---

## 2. System Architecture Diagram

```mermaid
graph TD
    subgraph ClientLayer["Presentation Layer: React NOC Console (Port 5173)"]
        UI_Dash["NOC Overview Dashboard"]
        UI_Cust["Customer Management (BSS)"]
        UI_Plan["Broadband Plan Catalog (BSS)"]
        UI_Order["Service Requests (BSS/OSS)"]
        UI_Orch["ONAP Orchestration Pipeline (OSS)"]
        UI_Dev["Network Elements & Topology (OSS)"]
        UI_Alm["Alarm Lifecycle Console (OSS)"]
        UI_Obs["Observability & Grafana (OSS)"]
    end

    subgraph BackendLayer["Application Layer: Spring Boot 3.3.5 (Port 8080)"]
        REST_Gate["REST Controllers (/api/v1/*)"]

        subgraph CoreServices["Business Logic Services"]
            CustSvc["CustomerService"]
            PlanSvc["ServicePlanService"]
            ReqSvc["ServiceRequestService"]
            OrchSvc["ServiceOrchestrationService"]
            DevSvc["NetworkDeviceService"]
            AlmSvc["AlarmService"]
            DashSvc["DashboardService"]
        end

        subgraph IntegrationAdapters["Pluggable Integration Layer"]
            OrchAdapter["IOrchestrationAdapter"]
            SimONAP["Simulated ONAP Engine"]
            RealONAP["Real ONAP REST Client"]

            MonAdapter["INetworkMonitoringAdapter"]
            SimNMS["Simulated ICMP/SNMP Poller"]
            RealNMS["Real OpenNMS REST Client"]

            EventBus["TelecomEventPublisher"]
            KafkaBroker["Apache Kafka Broker (:9092)"]
            SpringBus["In-Memory Event Bus (Fallback)"]
        end

        Actuator["Spring Actuator & Prometheus (/actuator/prometheus)"]
    end

    subgraph DataLayer["Persistence Layer"]
        DB[(H2 In-Memory / MySQL 8.0)]
    end

    subgraph MonitoringStack["Observability Infrastructure"]
        PromServer["Prometheus Server (:9090)"]
        GrafServer["Grafana Dashboard (:3001)"]
    end

    ClientLayer -->|REST / JSON| REST_Gate
    REST_Gate --> CoreServices

    ReqSvc --> OrchAdapter
    OrchAdapter --> SimONAP
    OrchAdapter -.-> RealONAP

    DevSvc --> MonAdapter
    MonAdapter --> SimNMS
    MonAdapter -.-> RealNMS

    DevSvc --> EventBus
    EventBus --> KafkaBroker
    EventBus -.-> SpringBus
    KafkaBroker --> AlmSvc
    SpringBus --> AlmSvc

    CoreServices --> DB

    PromServer -->|Scrapes :8080/actuator/prometheus| Actuator
    GrafServer -->|Visualizes time-series| PromServer
```

---

## 3. Database Entity-Relationship (ER) Model

```mermaid
erDiagram
    CUSTOMERS ||--o{ SERVICE_REQUESTS : places
    SERVICE_PLANS ||--o{ SERVICE_REQUESTS : specifies
    SERVICE_REQUESTS ||--o| SERVICE_ORCHESTRATION_TASKS : initiates
    NETWORK_DEVICES ||--o{ ALARMS : triggers
    ALARMS ||--o{ ALARM_HISTORY : audits

    CUSTOMERS {
        bigint id PK
        string customer_code UK
        string first_name
        string last_name
        string email UK
        string phone
        string address
        string city
        string customer_type
        string status
        timestamp created_at
    }

    SERVICE_PLANS {
        bigint id PK
        string plan_code UK
        string name
        int speed_mbps
        int upload_speed_mbps
        decimal price
        string billing_cycle
        string status
    }

    SERVICE_REQUESTS {
        bigint id PK
        string request_number UK
        bigint customer_id FK
        bigint plan_id FK
        string request_type
        string status
        string allocated_ip
        int vlan_id
        timestamp requested_at
        timestamp activated_at
    }

    SERVICE_ORCHESTRATION_TASKS {
        bigint id PK
        bigint service_request_id FK
        string engine_type
        string onap_request_id
        string current_stage
        int progress_percent
        string status
        text status_log
        timestamp started_at
        timestamp completed_at
    }

    NETWORK_DEVICES {
        bigint id PK
        string device_code UK
        string device_name
        string ip_address UK
        string device_type
        string vendor
        string location
        string status
        int response_time_ms
        string opennms_node_id
    }

    ALARMS {
        bigint id PK
        string alarm_code UK
        bigint device_id FK
        string severity
        string title
        text description
        string status
        string acknowledged_by
        string resolved_by
        text resolution_notes
        timestamp created_at
    }

    ALARM_HISTORY {
        bigint id PK
        bigint alarm_id FK
        string previous_status
        string new_status
        string changed_by
        string comment
        timestamp changed_at
    }
```