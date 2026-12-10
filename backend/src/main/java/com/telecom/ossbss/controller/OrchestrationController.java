package com.telecom.ossbss.controller;

import com.telecom.ossbss.entity.ServiceOrchestrationTask;
import com.telecom.ossbss.service.ServiceOrchestrationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/orchestration")
public class OrchestrationController {

    private final ServiceOrchestrationService orchestrationService;

    public OrchestrationController(ServiceOrchestrationService orchestrationService) {
        this.orchestrationService = orchestrationService;
    }

    @GetMapping("/tasks")
    public ResponseEntity<List<ServiceOrchestrationTask>> getAllTasks() {
        return ResponseEntity.ok(orchestrationService.getAllTasks());
    }

    @GetMapping("/tasks/{requestId}")
    public ResponseEntity<ServiceOrchestrationTask> getTaskByRequestId(@PathVariable Long requestId) {
        return ResponseEntity.ok(orchestrationService.getTaskByRequestId(requestId));
    }

    @PostMapping("/trigger/{requestId}")
    public ResponseEntity<ServiceOrchestrationTask> triggerOrchestration(@PathVariable Long requestId) {
        return ResponseEntity.ok(orchestrationService.triggerOrchestration(requestId));
    }
}
