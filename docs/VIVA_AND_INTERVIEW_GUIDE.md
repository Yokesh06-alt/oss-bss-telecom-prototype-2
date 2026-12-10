# College Project Viva & Defense Guide: Telecom OSS/BSS Prototype

This guide is designed for your capstone project evaluation, seminar presentation, and viva defense.

---

## 1. High-Level Project Pitch (30-Second Elevator Pitch)

> "In telecom service providers like AT&T or Jio, customer business systems (BSS) and technical network operations (OSS) are often taught in silos. My project bridges this gap by creating an end-to-end prototype simulating broadband customer ordering, automated service orchestration using ONAP principles, network device monitoring via OpenNMS, event streaming with Apache Kafka, and live telemetry observability with Grafana."

---

## 2. Core Concepts: The Fundamental "Why" & "How"

### Q1: What is the exact difference between BSS and OSS?
- **BSS (Business Support Systems):** Customer-facing IT systems. Handles commercial functions: customer account management, product catalog (e.g. 50 Mbps, 100 Mbps, 200 Mbps plans), rating, billing, and customer orders.
- **OSS (Operations Support Systems):** Network-facing IT systems. Handles engineering functions: network device inventory, service orchestration (configuring ports, allocating IP and VLANs), network monitoring, fault management, and performance assurance.
- **The Bridge:** A Customer Service Order placed in BSS triggers a Service Provisioning Workflow in OSS.

### Q2: What is ONAP and what does it do in your project?
- **ONAP (Open Network Automation Platform):** An open-source orchestration framework governed by the Linux Foundation.
- **Role in Project:** When an order is placed, ONAP Service Orchestration (SO) coordinates the multi-stage provisioning pipeline:
  1. Feasibility & Port Capacity check.
  2. Static IPv4 & 802.1Q VLAN resource allocation.
  3. Virtual Network Function (VNF) bandwidth profile configuration on the gateway/BRAS.
  4. Port activation and circuit test.
- **Why Simulation Mode?** A full-scale ONAP deployment requires a 32GB to 64GB+ RAM Kubernetes cluster. Our architecture implements an enterprise **Adapter Pattern**: a simulated ONAP SO state engine that implements the exact stages and data models, plus a pluggable REST client (`RealOnapAdapter.java`) ready to bind to live ONAP clusters.

### Q3: What is OpenNMS and how is it used?
- **OpenNMS:** An enterprise network management system for fault detection and performance monitoring.
- **Role in Project:** Periodically checks device availability via ICMP ping and SNMP polling. If an element stops responding, it flags the outage and emits an event.

### Q4: Why is Apache Kafka used instead of direct REST calls between monitoring and alarms?
- **Loose Coupling & High Throughput:** In real telecom networks with 10,000+ routers and switches, a major fiber cut can cause a storm of hundreds of device failures per second.
- Direct REST calls would overwhelm the backend and cause timeouts.
- **Kafka acts as an asynchronous buffer / event bus:** OpenNMS publishes a `DeviceDownEvent` to topic `telecom-device-events`. The Alarm Engine consumes events independently at its own pace to create alarms without slowing down network monitoring.
- **Dual-Mode Implementation:** Our backend implements a fallback to Spring's in-memory event bus if Kafka is offline, ensuring zero startup crashes.

### Q5: What is the Alarm Lifecycle in telecommunications?
- **NEW:** The outage was just detected by monitoring. No human operator has seen it yet.
- **ACKNOWLEDGED:** A NOC engineer has reviewed the alarm and is actively investigating root causes.
- **IN PROGRESS:** Field technicians or network automation scripts are actively fixing the hardware or rerouting traffic.
- **RESOLVED:** The issue is fixed, circuit testing has passed, the alarm is archived into the audit history, and the device status returns to `ONLINE`.

### Q6: How does Grafana / Observability fit into the project?
- Spring Boot Actuator exports real-time application and network metrics to `/actuator/prometheus` using Micrometer.
- Prometheus scrapes this endpoint every 5 seconds.
- Grafana renders high-level dashboards displaying Network Availability %, Active Alarms, and service provisioning throughput for NOC executives.

---

## 3. Anticipated Viva Defense Questions & Answers

| Question | Recommended Answer |
|---|---|
| **What database did you use and why?** | MySQL 8.0 for production relational persistence with foreign keys and optimized indexes. We also built an automatic H2 in-memory mode for zero-setup local demonstration. |
| **How did you prevent race conditions during service orchestration?** | Orchestration is executed asynchronously using Spring's `@Async` and `CompletableFuture`, maintaining task state transitions with transactional boundaries. |
| **Why is your architecture modular?** | We used the **Adapter Pattern** with Java interfaces (`IOrchestrationAdapter`, `INetworkMonitoringAdapter`). This allows swapping simulated engines for real ONAP or OpenNMS instances via a simple configuration toggle in `application.yml`. |
| **What happens if a device fails?** | The monitoring adapter marks it `OFFLINE`. An event is emitted to Kafka. The Alarm Service consumes it, assigns severity (`CRITICAL`), creates an alarm code (`ALM-2026-xxx`), and recalculates network availability. |
| **How does resolving an alarm affect the network?** | Resolving an alarm in the NOC console not only archives the fault into the audit history but automatically restores the associated network device back to `ONLINE` status. |