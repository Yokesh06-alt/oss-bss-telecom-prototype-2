package com.telecom.ossbss.service;

import com.telecom.ossbss.dto.ServiceRequestCreateDto;
import com.telecom.ossbss.entity.Customer;
import com.telecom.ossbss.entity.ServicePlan;
import com.telecom.ossbss.entity.ServiceRequest;
import com.telecom.ossbss.exception.ResourceNotFoundException;
import com.telecom.ossbss.repository.ServiceRequestRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional
public class ServiceRequestService {

    private final ServiceRequestRepository requestRepository;
    private final CustomerService customerService;
    private final ServicePlanService planService;
    private final ServiceOrchestrationService orchestrationService;

    public ServiceRequestService(
            ServiceRequestRepository requestRepository,
            CustomerService customerService,
            ServicePlanService planService,
            ServiceOrchestrationService orchestrationService) {
        this.requestRepository = requestRepository;
        this.customerService = customerService;
        this.planService = planService;
        this.orchestrationService = orchestrationService;
    }

    public List<ServiceRequest> getAllRequests() {
        return requestRepository.findAll();
    }

    public ServiceRequest getRequestById(Long id) {
        return requestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Service request not found with id: " + id));
    }

    public List<ServiceRequest> getRequestsByCustomerId(Long customerId) {
        return requestRepository.findByCustomerId(customerId);
    }

    public ServiceRequest createRequest(ServiceRequestCreateDto dto) {
        Customer customer = customerService.getCustomerById(dto.getCustomerId());
        ServicePlan plan = planService.getPlanById(dto.getPlanId());

        String reqNumber = "REQ-2026-" + String.format("%03d", requestRepository.count() + 1);
        ServiceRequest request = new ServiceRequest(
                reqNumber,
                customer,
                plan,
                dto.getRequestType() != null ? dto.getRequestType() : "NEW_SERVICE",
                "PENDING"
        );
        request.setNotes(dto.getNotes());
        request = requestRepository.save(request);

        // Automatically initiate service orchestration
        orchestrationService.triggerOrchestration(request.getId());

        return request;
    }
}
