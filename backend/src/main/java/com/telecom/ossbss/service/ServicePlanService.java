package com.telecom.ossbss.service;

import com.telecom.ossbss.entity.ServicePlan;
import com.telecom.ossbss.exception.ResourceNotFoundException;
import com.telecom.ossbss.repository.ServicePlanRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional
public class ServicePlanService {

    private final ServicePlanRepository planRepository;

    public ServicePlanService(ServicePlanRepository planRepository) {
        this.planRepository = planRepository;
    }

    public List<ServicePlan> getAllPlans() {
        return planRepository.findAll();
    }

    public ServicePlan getPlanById(Long id) {
        return planRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Service plan not found with id: " + id));
    }

    public ServicePlan createPlan(ServicePlan plan) {
        return planRepository.save(plan);
    }
}
