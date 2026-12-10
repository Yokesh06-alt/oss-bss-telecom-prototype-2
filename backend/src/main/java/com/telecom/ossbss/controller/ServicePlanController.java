package com.telecom.ossbss.controller;

import com.telecom.ossbss.entity.ServicePlan;
import com.telecom.ossbss.service.ServicePlanService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/service-plans")
public class ServicePlanController {

    private final ServicePlanService planService;

    public ServicePlanController(ServicePlanService planService) {
        this.planService = planService;
    }

    @GetMapping
    public ResponseEntity<List<ServicePlan>> getAllPlans() {
        return ResponseEntity.ok(planService.getAllPlans());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ServicePlan> getPlanById(@PathVariable Long id) {
        return ResponseEntity.ok(planService.getPlanById(id));
    }

    @PostMapping
    public ResponseEntity<ServicePlan> createPlan(@RequestBody ServicePlan plan) {
        return new ResponseEntity<>(planService.createPlan(plan), HttpStatus.CREATED);
    }
}
