package com.telecom.ossbss.service;

import com.telecom.ossbss.dto.DashboardSummaryDto;
import com.telecom.ossbss.repository.AlarmRepository;
import com.telecom.ossbss.repository.CustomerRepository;
import com.telecom.ossbss.repository.NetworkDeviceRepository;
import com.telecom.ossbss.repository.ServiceRequestRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private final CustomerRepository customerRepository;
    private final ServiceRequestRepository requestRepository;
    private final NetworkDeviceRepository deviceRepository;
    private final AlarmRepository alarmRepository;

    public DashboardService(
            CustomerRepository customerRepository,
            ServiceRequestRepository requestRepository,
            NetworkDeviceRepository deviceRepository,
            AlarmRepository alarmRepository) {
        this.customerRepository = customerRepository;
        this.requestRepository = requestRepository;
        this.deviceRepository = deviceRepository;
        this.alarmRepository = alarmRepository;
    }

    public DashboardSummaryDto getSummary() {
        DashboardSummaryDto dto = new DashboardSummaryDto();

        long totalCust = customerRepository.count();
        long activeCust = customerRepository.countByStatus("ACTIVE");
        dto.setTotalCustomers(totalCust);
        dto.setActiveCustomers(activeCust);

        long totalReq = requestRepository.count();
        long activeServ = requestRepository.countByStatus("ACTIVE");
        long pendingAct = requestRepository.countByStatus("PENDING") + requestRepository.countByStatus("IN_ORCHESTRATION");
        dto.setTotalServiceRequests(totalReq);
        dto.setActiveServices(activeServ);
        dto.setPendingActivations(pendingAct);

        long totalDev = deviceRepository.count();
        long onlineDev = deviceRepository.countByStatus("ONLINE");
        long offlineDev = deviceRepository.countByStatus("OFFLINE");
        dto.setTotalNetworkDevices(totalDev);
        dto.setOnlineDevices(onlineDev);
        dto.setOfflineDevices(offlineDev);

        long activeAlm = alarmRepository.countByStatusNot("RESOLVED");
        long critAlm = alarmRepository.countBySeverityAndStatusNot("CRITICAL", "RESOLVED");
        dto.setActiveAlarms(activeAlm);
        dto.setCriticalAlarms(critAlm);

        double availability = totalDev > 0 ? ((double) onlineDev / totalDev) * 100.0 : 100.0;
        dto.setNetworkAvailabilityPercent(Math.round(availability * 10.0) / 10.0);

        return dto;
    }
}
