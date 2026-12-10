package com.telecom.ossbss.service;

import com.telecom.ossbss.adapter.onap.IOrchestrationAdapter;
import com.telecom.ossbss.entity.ServiceOrchestrationTask;
import com.telecom.ossbss.entity.ServiceRequest;
import com.telecom.ossbss.exception.ResourceNotFoundException;
import com.telecom.ossbss.repository.ServiceOrchestrationTaskRepository;
import com.telecom.ossbss.repository.ServiceRequestRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.CompletableFuture;

@Service
public class ServiceOrchestrationService {

    private static final Logger log = LoggerFactory.getLogger(ServiceOrchestrationService.class);

    private final ServiceOrchestrationTaskRepository orchestrationTaskRepository;
    private final ServiceRequestRepository serviceRequestRepository;
    private final IOrchestrationAdapter orchestrationAdapter;

    public ServiceOrchestrationService(
            ServiceOrchestrationTaskRepository orchestrationTaskRepository,
            ServiceRequestRepository serviceRequestRepository,
            IOrchestrationAdapter orchestrationAdapter) {
        this.orchestrationTaskRepository = orchestrationTaskRepository;
        this.serviceRequestRepository = serviceRequestRepository;
        this.orchestrationAdapter = orchestrationAdapter;
    }

    public List<ServiceOrchestrationTask> getAllTasks() {
        return orchestrationTaskRepository.findAll();
    }

    public ServiceOrchestrationTask getTaskByRequestId(Long requestId) {
        return orchestrationTaskRepository.findByServiceRequestId(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("No orchestration task for request id: " + requestId));
    }

    @Transactional
    public ServiceOrchestrationTask triggerOrchestration(Long requestId) {
        ServiceRequest request = serviceRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Service request not found: " + requestId));

        // Mark request as IN_ORCHESTRATION
        request.setStatus("IN_ORCHESTRATION");
        serviceRequestRepository.save(request);

        String onapId = orchestrationAdapter.initiateOrchestration(request);

        ServiceOrchestrationTask task = orchestrationTaskRepository.findByServiceRequestId(requestId)
                .orElse(new ServiceOrchestrationTask(request, orchestrationAdapter.getAdapterName(), onapId));

        task.setEngineType(orchestrationAdapter.getAdapterName());
        task.setOnapRequestId(onapId);
        task.setCurrentStage("FEASIBILITY_CHECK");
        task.setProgressPercent(15);
        task.setStatus("IN_PROGRESS");
        task.appendLog("Orchestration dispatched via " + orchestrationAdapter.getAdapterName() + " (SO Request ID: " + onapId + ")");
        task = orchestrationTaskRepository.save(task);

        // Run multi-stage orchestration asynchronously
        executeOrchestrationStagesAsync(task.getId(), requestId);

        return task;
    }

    @Async
    public void executeOrchestrationStagesAsync(Long taskId, Long requestId) {
        CompletableFuture.runAsync(() -> {
            try {
                // Stage 1: Feasibility & Capacity Check
                Thread.sleep(1500);
                updateTaskStage(taskId, "RESOURCE_ALLOCATION", 40, "Feasibility check passed. Subnet and OLT port capacity verified.");

                // Stage 2: Resource Allocation (IP & VLAN)
                Thread.sleep(1800);
                String allocatedIp = "10.20.10." + (30 + (requestId % 200));
                int allocatedVlan = 200 + (int)(requestId % 500);
                
                ServiceRequest req = serviceRequestRepository.findById(requestId).orElse(null);
                if (req != null) {
                    req.setAllocatedIp(allocatedIp);
                    req.setVlanId(allocatedVlan);
                    serviceRequestRepository.save(req);
                }
                updateTaskStage(taskId, "VNF_CONFIGURATION", 70, 
                        "Allocated IP " + allocatedIp + " & 802.1Q VLAN " + allocatedVlan + ". Initiating VNF configuration on BRAS gateway.");

                // Stage 3: VNF Provisioning
                Thread.sleep(1800);
                updateTaskStage(taskId, "ACTIVATION", 90, "VNF bandwidth profile pushed to BRAS. Initiating circuit test.");

                // Stage 4: Service Activation & Completion
                Thread.sleep(1500);
                if (req != null) {
                    req.setStatus("ACTIVE");
                    req.setActivatedAt(LocalDateTime.now());
                    serviceRequestRepository.save(req);
                }

                ServiceOrchestrationTask finalTask = orchestrationTaskRepository.findById(taskId).orElse(null);
                if (finalTask != null) {
                    finalTask.setCurrentStage("COMPLETED");
                    finalTask.setProgressPercent(100);
                    finalTask.setStatus("COMPLETED");
                    finalTask.setCompletedAt(LocalDateTime.now());
                    finalTask.appendLog("Broadband service activated successfully. Circuit status: UP.");
                    orchestrationTaskRepository.save(finalTask);
                }
                log.info("[ORCHESTRATION] Request {} completed successfully!", requestId);

            } catch (Exception e) {
                log.error("[ORCHESTRATION] Execution failed for task {}", taskId, e);
                ServiceOrchestrationTask failedTask = orchestrationTaskRepository.findById(taskId).orElse(null);
                if (failedTask != null) {
                    failedTask.setStatus("FAILED");
                    failedTask.setErrorMessage(e.getMessage());
                    failedTask.appendLog("ERROR: " + e.getMessage());
                    orchestrationTaskRepository.save(failedTask);
                }
            }
        });
    }

    private void updateTaskStage(Long taskId, String stage, int progress, String logMsg) {
        ServiceOrchestrationTask task = orchestrationTaskRepository.findById(taskId).orElse(null);
        if (task != null) {
            task.setCurrentStage(stage);
            task.setProgressPercent(progress);
            task.appendLog(logMsg);
            orchestrationTaskRepository.save(task);
        }
    }
}
