package com.telecom.ossbss.config;

import com.telecom.ossbss.entity.*;
import com.telecom.ossbss.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final CustomerRepository customerRepository;
    private final ServicePlanRepository planRepository;
    private final ServiceRequestRepository requestRepository;
    private final ServiceOrchestrationTaskRepository taskRepository;
    private final NetworkDeviceRepository deviceRepository;
    private final AlarmRepository alarmRepository;
    private final AlarmHistoryRepository alarmHistoryRepository;

    public DataInitializer(
            CustomerRepository customerRepository,
            ServicePlanRepository planRepository,
            ServiceRequestRepository requestRepository,
            ServiceOrchestrationTaskRepository taskRepository,
            NetworkDeviceRepository deviceRepository,
            AlarmRepository alarmRepository,
            AlarmHistoryRepository alarmHistoryRepository) {
        this.customerRepository = customerRepository;
        this.planRepository = planRepository;
        this.requestRepository = requestRepository;
        this.taskRepository = taskRepository;
        this.deviceRepository = deviceRepository;
        this.alarmRepository = alarmRepository;
        this.alarmHistoryRepository = alarmHistoryRepository;
    }

    @Override
    public void run(String... args) {
        if (planRepository.count() > 0) {
            log.info("[DATA INITIALIZER] Database already populated. Skipping initialization.");
            return;
        }

        log.info("[DATA INITIALIZER] Populating seed telecom catalog, network devices, customers, and active alarms...");

        // 1. Service Plans
        ServicePlan p1 = planRepository.save(new ServicePlan("PLAN-50M", "Fiber Basic 50", 50, 20, new BigDecimal("29.99"), "MONTHLY", "Standard fiber plan for residential users.", "ACTIVE"));
        ServicePlan p2 = planRepository.save(new ServicePlan("PLAN-100M", "Fiber Ultra 100", 100, 50, new BigDecimal("49.99"), "MONTHLY", "Ultra-fast connection for 4K streaming and work-from-home.", "ACTIVE"));
        ServicePlan p3 = planRepository.save(new ServicePlan("PLAN-200M", "Fiber Gig 200", 200, 100, new BigDecimal("79.99"), "MONTHLY", "Gigabit tier for high-throughput enterprise and gaming.", "ACTIVE"));

        // 2. Customers
        Customer c1 = customerRepository.save(new Customer("CUST-1001", "Sarah", "Jenkins", "sarah.jenkins@example.com", "+1-555-019-2831", "42 Skyline Towers, Tech Park", "Metropolis", "94016", "RESIDENTIAL", "ACTIVE"));
        Customer c2 = customerRepository.save(new Customer("CUST-1002", "Michael", "Chang", "m.chang@apextech.com", "+1-555-019-3842", "102 Silicon Boulevard, Suite 400", "Innovate City", "94025", "ENTERPRISE", "ACTIVE"));
        Customer c3 = customerRepository.save(new Customer("CUST-1003", "Priya", "Sharma", "priya.sharma@example.org", "+1-555-019-4853", "15 Marina Residency, Bay View Road", "Harbor City", "94105", "RESIDENTIAL", "ACTIVE"));
        Customer c4 = customerRepository.save(new Customer("CUST-1004", "David", "Miller", "david.m@globex.com", "+1-555-019-5864", "88 Commercial Boulevard", "Capital City", "94110", "ENTERPRISE", "ACTIVE"));

        // 3. Network Devices
        NetworkDevice dev1 = deviceRepository.save(new NetworkDevice("DEV-CR-01", "Core-Router-01", "10.100.1.1", "ROUTER", "Cisco", "ASR 9904", "Central Datacenter DC-1", "ONLINE"));
        dev1.setResponseTimeMs(4);
        dev1.setOpennmsNodeId("opennms:node:101");
        deviceRepository.save(dev1);

        NetworkDevice dev2 = deviceRepository.save(new NetworkDevice("DEV-CR-02", "Core-Router-02", "10.100.1.2", "ROUTER", "Juniper", "MX960", "Secondary Datacenter DC-2", "ONLINE"));
        dev2.setResponseTimeMs(6);
        dev2.setOpennmsNodeId("opennms:node:102");
        deviceRepository.save(dev2);

        NetworkDevice dev3 = deviceRepository.save(new NetworkDevice("DEV-BRAS-01", "BRAS-Gateway-North", "10.100.2.1", "BRAS", "Cisco", "ASR 1002-HX", "Metro POP North", "ONLINE"));
        dev3.setResponseTimeMs(12);
        dev3.setOpennmsNodeId("opennms:node:103");
        deviceRepository.save(dev3);

        NetworkDevice dev4 = deviceRepository.save(new NetworkDevice("DEV-OLT-01", "OLT-FiberHub-East", "10.100.3.1", "OLT", "Nokia", "7360 ISAM", "Fiber Distribution Hub East", "ONLINE"));
        dev4.setResponseTimeMs(8);
        dev4.setOpennmsNodeId("opennms:node:104");
        deviceRepository.save(dev4);

        NetworkDevice dev5 = deviceRepository.save(new NetworkDevice("DEV-SW-01", "Metro-Aggregation-SW01", "10.100.4.1", "SWITCH", "Cisco", "Catalyst 9500", "Metro POP South", "ONLINE"));
        dev5.setResponseTimeMs(5);
        dev5.setOpennmsNodeId("opennms:node:105");
        deviceRepository.save(dev5);

        NetworkDevice dev6 = deviceRepository.save(new NetworkDevice("DEV-SW-02", "Access-Switch-West", "10.100.4.2", "SWITCH", "Juniper", "EX4600", "Metro POP West", "OFFLINE"));
        dev6.setResponseTimeMs(0);
        dev6.setOpennmsNodeId("opennms:node:106");
        deviceRepository.save(dev6);

        // 4. Initial Alarms
        Alarm alm1 = new Alarm("ALM-2026-001", dev6, "CRITICAL", "Device Unreachable - Heartbeat Lost", 
                "Access Switch West is completely unresponsive to ICMP ping and SNMP polling. Downstream fiber distribution loop impacted.", "NEW");
        alm1 = alarmRepository.save(alm1);
        alarmHistoryRepository.save(new AlarmHistory(alm1, "NONE", "NEW", "SYSTEM", "Automated fault detection generated alarm via OpenNMS polling engine."));

        Alarm alm2 = new Alarm("ALM-2026-002", dev3, "WARNING", "High Memory Utilization Threshold", 
                "Control plane memory usage exceeded 85% for more than 5 minutes on BRAS-Gateway-North.", "ACKNOWLEDGED");
        alm2.setAcknowledgedBy("admin.noc");
        alm2.setAcknowledgedAt(LocalDateTime.now().minusMinutes(15));
        alm2 = alarmRepository.save(alm2);
        alarmHistoryRepository.save(new AlarmHistory(alm2, "NONE", "NEW", "SYSTEM", "SNMP threshold trap received from device."));
        alarmHistoryRepository.save(new AlarmHistory(alm2, "NEW", "ACKNOWLEDGED", "admin.noc", "NOC operator investigating routing table memory leaks."));

        // 5. Initial Service Requests & Orchestration
        ServiceRequest req1 = new ServiceRequest("REQ-2026-001", c1, p2, "NEW_SERVICE", "ACTIVE");
        req1.setAllocatedIp("10.20.10.15");
        req1.setVlanId(204);
        req1.setNotes("Standard fiber installation completed successfully.");
        req1.setActivatedAt(LocalDateTime.now().minusDays(2));
        req1 = requestRepository.save(req1);

        ServiceOrchestrationTask task1 = new ServiceOrchestrationTask(req1, "SIMULATED_ONAP", "onap-so-req-8a4f91e0");
        task1.setCurrentStage("COMPLETED");
        task1.setProgressPercent(100);
        task1.setStatus("COMPLETED");
        task1.setCompletedAt(LocalDateTime.now().minusDays(2));
        task1.appendLog("Feasibility check passed.");
        task1.appendLog("Allocated IP 10.20.10.15 & 802.1Q VLAN 204.");
        task1.appendLog("VNF bandwidth profile deployed to BRAS-Gateway-North.");
        task1.appendLog("Service activated successfully.");
        taskRepository.save(task1);

        log.info("[DATA INITIALIZER] Telecom seed data successfully initialized!");
    }
}
