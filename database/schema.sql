-- =============================================================================
-- Open-Source End-to-End OSS/BSS Prototype
-- Database Schema: telecom_oss_bss
-- Target Database: MySQL 8.0+ / MariaDB / H2 (MySQL Mode)
-- =============================================================================

CREATE DATABASE IF NOT EXISTS telecom_oss_bss CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE telecom_oss_bss;

-- Disable foreign key checks during schema definition
SET FOREIGN_KEY_CHECKS = 0;

-- -----------------------------------------------------------------------------
-- 1. BSS: Customers Table
-- Represents telecom subscribers (residential & enterprise)
-- -----------------------------------------------------------------------------
DROP TABLE IF EXISTS customers;
CREATE TABLE customers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_code VARCHAR(32) NOT NULL UNIQUE,
    first_name VARCHAR(64) NOT NULL,
    last_name VARCHAR(64) NOT NULL,
    email VARCHAR(128) NOT NULL UNIQUE,
    phone VARCHAR(32) NOT NULL,
    address VARCHAR(255) NOT NULL,
    city VARCHAR(64) NOT NULL,
    postal_code VARCHAR(16),
    customer_type VARCHAR(32) NOT NULL DEFAULT 'RESIDENTIAL' COMMENT 'RESIDENTIAL, ENTERPRISE, WHOLESALE',
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE' COMMENT 'ACTIVE, SUSPENDED, TERMINATED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_customer_email (email),
    INDEX idx_customer_code (customer_code),
    INDEX idx_customer_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 2. BSS: Service Plans Table (Product Catalog)
-- Defines broadband speed offerings, pricing, and SLAs
-- -----------------------------------------------------------------------------
DROP TABLE IF EXISTS service_plans;
CREATE TABLE service_plans (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    plan_code VARCHAR(32) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    speed_mbps INT NOT NULL COMMENT 'Download bandwidth in Mbps',
    upload_speed_mbps INT NOT NULL COMMENT 'Upload bandwidth in Mbps',
    price DECIMAL(10, 2) NOT NULL,
    billing_cycle VARCHAR(32) NOT NULL DEFAULT 'MONTHLY' COMMENT 'MONTHLY, QUARTERLY, ANNUALLY',
    description VARCHAR(255),
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE' COMMENT 'ACTIVE, DEPRECATED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_plan_code (plan_code),
    INDEX idx_plan_speed (speed_mbps)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 3. BSS / OSS Boundary: Service Requests Table (Customer Orders)
-- Bridge between commercial order and technical orchestration
-- -----------------------------------------------------------------------------
DROP TABLE IF EXISTS service_requests;
CREATE TABLE service_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    request_number VARCHAR(32) NOT NULL UNIQUE,
    customer_id BIGINT NOT NULL,
    plan_id BIGINT NOT NULL,
    request_type VARCHAR(32) NOT NULL DEFAULT 'NEW_SERVICE' COMMENT 'NEW_SERVICE, UPGRADE, TERMINATION',
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING' COMMENT 'PENDING, IN_ORCHESTRATION, ACTIVE, FAILED, REJECTED',
    allocated_ip VARCHAR(45) NULL COMMENT 'IPv4 / IPv6 assigned during orchestration',
    vlan_id INT NULL COMMENT 'Allocated 802.1Q VLAN Tag (1-4094)',
    notes TEXT NULL,
    requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    activated_at TIMESTAMP NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_service_requests_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT,
    CONSTRAINT fk_service_requests_plan FOREIGN KEY (plan_id) REFERENCES service_plans(id) ON DELETE RESTRICT,
    INDEX idx_req_status (status),
    INDEX idx_req_customer (customer_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 4. OSS: Service Orchestration Tasks Table (ONAP Workflow State)
-- Tracks the multi-step orchestration pipeline coordinating network elements
-- -----------------------------------------------------------------------------
DROP TABLE IF EXISTS service_orchestration_tasks;
CREATE TABLE service_orchestration_tasks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    service_request_id BIGINT NOT NULL UNIQUE,
    engine_type VARCHAR(32) NOT NULL DEFAULT 'SIMULATED_ONAP' COMMENT 'SIMULATED_ONAP, REAL_ONAP',
    onap_request_id VARCHAR(64) NULL COMMENT 'UUID returned by ONAP Service Orchestrator (SO)',
    current_stage VARCHAR(64) NOT NULL DEFAULT 'INITIALIZING' 
        COMMENT 'INITIALIZING, FEASIBILITY_CHECK, RESOURCE_ALLOCATION, VNF_CONFIGURATION, NETWORK_PROVISIONING, ACTIVATION, COMPLETED, FAILED',
    progress_percent INT NOT NULL DEFAULT 0,
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING' COMMENT 'PENDING, IN_PROGRESS, COMPLETED, FAILED',
    status_log TEXT NULL COMMENT 'JSON or newline-separated audit log of each completed stage',
    error_message TEXT NULL,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    CONSTRAINT fk_orchestration_request FOREIGN KEY (service_request_id) REFERENCES service_requests(id) ON DELETE CASCADE,
    INDEX idx_orch_status (status),
    INDEX idx_orch_onap_id (onap_request_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 5. OSS: Network Devices Table (Network Inventory & Topology)
-- Physical & virtual network elements monitored via OpenNMS
-- -----------------------------------------------------------------------------
DROP TABLE IF EXISTS network_devices;
CREATE TABLE network_devices (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    device_code VARCHAR(32) NOT NULL UNIQUE,
    device_name VARCHAR(100) NOT NULL,
    ip_address VARCHAR(45) NOT NULL UNIQUE,
    device_type VARCHAR(32) NOT NULL COMMENT 'ROUTER, SWITCH, OLT, BRAS, GATEWAY',
    vendor VARCHAR(64) NOT NULL COMMENT 'Cisco, Juniper, Nokia, Huawei',
    model VARCHAR(64) NULL,
    location VARCHAR(128) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'ONLINE' COMMENT 'ONLINE, OFFLINE, DEGRADED, MAINTENANCE',
    response_time_ms INT DEFAULT 12 COMMENT 'Simulated / polled ICMP ping latency in ms',
    opennms_node_id VARCHAR(64) NULL COMMENT 'External ID when synchronized with OpenNMS',
    last_ping_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_dev_status (status),
    INDEX idx_dev_type (device_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 6. OSS: Alarms Table (Fault Management & Assurance)
-- Active & historical network faults triggered by device failures or threshold breaches
-- -----------------------------------------------------------------------------
DROP TABLE IF EXISTS alarms;
CREATE TABLE alarms (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    alarm_code VARCHAR(32) NOT NULL UNIQUE,
    device_id BIGINT NOT NULL,
    severity VARCHAR(32) NOT NULL COMMENT 'CRITICAL, MAJOR, MINOR, WARNING',
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'NEW' COMMENT 'NEW, ACKNOWLEDGED, IN_PROGRESS, RESOLVED',
    acknowledged_by VARCHAR(64) NULL,
    acknowledged_at TIMESTAMP NULL,
    resolved_by VARCHAR(64) NULL,
    resolved_at TIMESTAMP NULL,
    resolution_notes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_alarms_device FOREIGN KEY (device_id) REFERENCES network_devices(id) ON DELETE CASCADE,
    INDEX idx_alarm_status (status),
    INDEX idx_alarm_severity (severity),
    INDEX idx_alarm_device (device_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 7. OSS: Alarm History Table (Audit Trail)
-- Tracks every state transition: NEW -> ACKNOWLEDGED -> IN_PROGRESS -> RESOLVED
-- -----------------------------------------------------------------------------
DROP TABLE IF EXISTS alarm_history;
CREATE TABLE alarm_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    alarm_id BIGINT NOT NULL,
    previous_status VARCHAR(32) NOT NULL,
    new_status VARCHAR(32) NOT NULL,
    changed_by VARCHAR(64) NOT NULL DEFAULT 'SYSTEM',
    comment VARCHAR(255) NULL,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_history_alarm FOREIGN KEY (alarm_id) REFERENCES alarms(id) ON DELETE CASCADE,
    INDEX idx_history_alarm (alarm_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
