# Database Setup & Schema Guide: Telecom OSS/BSS

This directory contains the relational database definition for the **Open-Source End-to-End OSS/BSS Prototype**.

## 1. Schema Architecture Overview

The telecom database model is separated into **BSS (Customer & Product Facing)** and **OSS (Network & Operations Facing)** domains:

| Domain | Table Name | Purpose |
|---|---|---|
| **BSS** | `customers` | Telecom subscribers (residential, enterprise), contact details, status |
| **BSS** | `service_plans` | Product catalog offering broadband speeds (50M, 100M, 200M), pricing, SLAs |
| **Boundary** | `service_requests` | Service orders connecting customer demand with technical provisioning |
| **OSS** | `service_orchestration_tasks` | State machine tracking ONAP multi-step workflow execution |
| **OSS** | `network_devices` | Topology inventory of core routers, switches, BRAS, and OLTs |
| **OSS** | `alarms` | Active fault incidents raised upon network outages or threshold breaches |
| **OSS** | `alarm_history` | Audit log of lifecycle transitions: `NEW` -> `ACKNOWLEDGED` -> `IN PROGRESS` -> `RESOLVED` |

## 2. Files in this Directory

- `schema.sql`: Full DDL script creating all tables, primary keys, foreign keys, and optimized performance indexes.
- `seed-data.sql`: Realistic mock data with 3 broadband tiers, 4 telecom customers, 6 core/metro network elements, active/completed orchestration tasks, and simulated network alarms.

## 3. How to Execute in MySQL Workbench

Since MySQL Workbench 8.0 is installed on your machine:
1. Open **MySQL Workbench**.
2. Connect to your local MySQL server instance (usually `localhost:3306` with user `root`).
3. Click **File -> Open SQL Script...** and select `database/schema.sql`.
4. Click the **Execute (Lightning Bolt)** icon to create the database and tables.
5. Click **File -> Open SQL Script...** and select `database/seed-data.sql`.
6. Click the **Execute** icon to populate sample data.

## 4. Zero-Install Fallback: Spring Boot Automated H2 Mode

When running the Spring Boot backend (`backend/`):
- By default, Spring Boot uses **H2 In-Memory Database** (MySQL compatibility mode) with automated DDL generation.
- You can access the live visual database console at `http://localhost:8080/h2-console`.
- To switch to your local MySQL instance at any time, simply set `spring.profiles.active=mysql` in `backend/src/main/resources/application.yml`.
