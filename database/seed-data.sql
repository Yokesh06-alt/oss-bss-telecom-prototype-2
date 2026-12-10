-- =============================================================================
-- Open-Source End-to-End OSS/BSS Prototype
-- Seed Data: Sample Telecom Customers, Plans, Devices, and Alarms
-- =============================================================================

USE telecom_oss_bss;

-- -----------------------------------------------------------------------------
-- 1. Service Plans (Product Catalog)
-- -----------------------------------------------------------------------------
INSERT INTO service_plans (plan_code, name, speed_mbps, upload_speed_mbps, price, billing_cycle, description, status) VALUES
('PLAN-50M', 'Fiber Basic 50', 50, 20, 29.99, 'MONTHLY', 'High-speed fiber connectivity suitable for basic streaming and web browsing.', 'ACTIVE'),
('PLAN-100M', 'Fiber Ultra 100', 100, 50, 49.99, 'MONTHLY', 'Ultra-fast fiber broadband ideal for 4K streaming, remote work, and smart home devices.', 'ACTIVE'),
('PLAN-200M', 'Fiber Gig 200', 200, 100, 79.99, 'MONTHLY', 'Gigabit-tier performance with low latency for high-throughput enterprise and gaming users.', 'ACTIVE');

-- -----------------------------------------------------------------------------
-- 2. Customers
-- -----------------------------------------------------------------------------
INSERT INTO customers (customer_code, first_name, last_name, email, phone, address, city, postal_code, customer_type, status) VALUES
('CUST-1001', 'Sarah', 'Jenkins', 'sarah.jenkins@example.com', '+1-555-019-2831', '42 Skyline Towers, Tech Park', 'Metropolis', '94016', 'RESIDENTIAL', 'ACTIVE'),
('CUST-1002', 'Michael', 'Chang', 'm.chang@apextech.com', '+1-555-019-3842', '102 Silicon Boulevard, Suite 400', 'Innovate City', '94025', 'ENTERPRISE', 'ACTIVE'),
('CUST-1003', 'Priya', 'Sharma', 'priya.sharma@example.org', '+1-555-019-4853', '15 Marina Residency, Bay View Road', 'Harbor City', '94105', 'RESIDENTIAL', 'ACTIVE'),
('CUST-1004', 'David', 'Miller', 'david.m@globex.com', '+1-555-019-5864', '88 Commercial Boulevard', 'Capital City', '94110', 'ENTERPRISE', 'ACTIVE');

-- -----------------------------------------------------------------------------
-- 3. Network Devices (Inventory & Topology)
-- -----------------------------------------------------------------------------
INSERT INTO network_devices (device_code, device_name, ip_address, device_type, vendor, model, location, status, response_time_ms, opennms_node_id) VALUES
('DEV-CR-01', 'Core-Router-01', '10.100.1.1', 'ROUTER', 'Cisco', 'ASR 9904', 'Central Datacenter DC-1', 'ONLINE', 4, 'opennms:node:101'),
('DEV-CR-02', 'Core-Router-02', '10.100.1.2', 'ROUTER', 'Juniper', 'MX960', 'Secondary Datacenter DC-2', 'ONLINE', 6, 'opennms:node:102'),
('DEV-BRAS-01', 'BRAS-Gateway-North', '10.100.2.1', 'BRAS', 'Cisco', 'ASR 1002-HX', 'Metro POP North', 'ONLINE', 12, 'opennms:node:103'),
('DEV-OLT-01', 'OLT-FiberHub-East', '10.100.3.1', 'OLT', 'Nokia', '7360 ISAM', 'Fiber Distribution Hub East', 'ONLINE', 8, 'opennms:node:104'),
('DEV-SW-01', 'Metro-Aggregation-SW01', '10.100.4.1', 'SWITCH', 'Cisco', 'Catalyst 9500', 'Metro POP South', 'ONLINE', 5, 'opennms:node:105'),
('DEV-SW-02', 'Access-Switch-West', '10.100.4.2', 'SWITCH', 'Juniper', 'EX4600', 'Metro POP West', 'OFFLINE', 0, 'opennms:node:106');

-- -----------------------------------------------------------------------------
-- 4. Service Requests & Orchestration Tasks
-- -----------------------------------------------------------------------------
-- Completed Service Order
INSERT INTO service_requests (request_number, customer_id, plan_id, request_type, status, allocated_ip, vlan_id, notes, requested_at, activated_at) VALUES
('REQ-2026-001', 1, 2, 'NEW_SERVICE', 'ACTIVE', '10.20.10.15', 204, 'Standard fiber installation completed successfully.', NOW() - INTERVAL 2 DAY, NOW() - INTERVAL 2 DAY);

INSERT INTO service_orchestration_tasks (service_request_id, engine_type, onap_request_id, current_stage, progress_percent, status, status_log, started_at, completed_at) VALUES
(1, 'SIMULATED_ONAP', 'onap-so-req-8a4f91e0', 'COMPLETED', 100, 'COMPLETED', '[INFO] Feasibility check passed\n[INFO] Allocated IP 10.20.10.15 / VLAN 204\n[INFO] VNF configuration deployed to BRAS-Gateway-North\n[INFO] Service activated', NOW() - INTERVAL 2 DAY, NOW() - INTERVAL 2 DAY);

-- Pending / Active In-Orchestration Service Order
INSERT INTO service_requests (request_number, customer_id, plan_id, request_type, status, allocated_ip, vlan_id, notes, requested_at) VALUES
('REQ-2026-002', 2, 3, 'NEW_SERVICE', 'IN_ORCHESTRATION', '10.20.10.22', 208, 'High priority enterprise fiber connection.', NOW() - INTERVAL 10 MINUTE);

INSERT INTO service_orchestration_tasks (service_request_id, engine_type, onap_request_id, current_stage, progress_percent, status, status_log, started_at) VALUES
(2, 'SIMULATED_ONAP', 'onap-so-req-9b7e12f4', 'VNF_CONFIGURATION', 60, 'IN_PROGRESS', '[INFO] Feasibility check passed\n[INFO] Allocated IP 10.20.10.22 / VLAN 208\n[INFO] Initiating VNF provisioning on Juniper MX960...', NOW() - INTERVAL 10 MINUTE);

-- -----------------------------------------------------------------------------
-- 5. Alarms & Fault History
-- -----------------------------------------------------------------------------
-- Critical Alarm on Access-Switch-West (Device ID 6)
INSERT INTO alarms (alarm_code, device_id, severity, title, description, status, created_at) VALUES
('ALM-2026-001', 6, 'CRITICAL', 'Device Unreachable - Heartbeat Lost', 'Access Switch West is completely unresponsive to ICMP ping and SNMP polling. Downstream fiber distribution loop impacted.', 'NEW', NOW() - INTERVAL 30 MINUTE);

INSERT INTO alarm_history (alarm_id, previous_status, new_status, changed_by, comment, changed_at) VALUES
(1, 'NONE', 'NEW', 'SYSTEM', 'Automated fault detection generated alarm via OpenNMS polling engine.', NOW() - INTERVAL 30 MINUTE);

-- Warning Alarm on BRAS-Gateway-North (Device ID 3)
INSERT INTO alarms (alarm_code, device_id, severity, title, description, status, acknowledged_by, acknowledged_at, created_at) VALUES
('ALM-2026-002', 3, 'WARNING', 'High Memory Utilization Threshold', 'Control plane memory usage exceeded 85% for more than 5 minutes on BRAS-Gateway-North.', 'ACKNOWLEDGED', 'admin.telecom', NOW() - INTERVAL 15 MINUTE, NOW() - INTERVAL 45 MINUTE);

INSERT INTO alarm_history (alarm_id, previous_status, new_status, changed_by, comment, changed_at) VALUES
(2, 'NONE', 'NEW', 'SYSTEM', 'SNMP threshold trap received from device.', NOW() - INTERVAL 45 MINUTE),
(2, 'NEW', 'ACKNOWLEDGED', 'admin.telecom', 'NOC operator investigating routing table memory leaks.', NOW() - INTERVAL 15 MINUTE);
