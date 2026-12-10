package com.telecom.ossbss.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * OSS Entity: ServiceOrchestrationTask
 * Represents an ONAP orchestration workflow instance automating network provisioning.
 */
@Entity
@Table(name = "service_orchestration_tasks")
public class ServiceOrchestrationTask {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "service_request_id", nullable = false, unique = true)
    private ServiceRequest serviceRequest;

    @Column(name = "engine_type", nullable = false, length = 32)
    private String engineType = "SIMULATED_ONAP"; // SIMULATED_ONAP, REAL_ONAP

    @Column(name = "onap_request_id", length = 64)
    private String onapRequestId;

    @Column(name = "current_stage", nullable = false, length = 64)
    private String currentStage = "INITIALIZING";

    @Column(name = "progress_percent", nullable = false)
    private Integer progressPercent = 0;

    @Column(nullable = false, length = 32)
    private String status = "PENDING"; // PENDING, IN_PROGRESS, COMPLETED, FAILED

    @Column(name = "status_log", columnDefinition = "TEXT")
    private String statusLog;

    @Column(name = "error_message", columnDefinition = "TEXT")
    private String errorMessage;

    @Column(name = "started_at")
    private LocalDateTime startedAt;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    public ServiceOrchestrationTask() {}

    public ServiceOrchestrationTask(ServiceRequest serviceRequest, String engineType, String onapRequestId) {
        this.serviceRequest = serviceRequest;
        this.engineType = engineType;
        this.onapRequestId = onapRequestId;
        this.startedAt = LocalDateTime.now();
    }

    public void appendLog(String logEntry) {
        if (this.statusLog == null || this.statusLog.isBlank()) {
            this.statusLog = "[" + LocalDateTime.now() + "] " + logEntry;
        } else {
            this.statusLog += "\n[" + LocalDateTime.now() + "] " + logEntry;
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public ServiceRequest getServiceRequest() { return serviceRequest; }
    public void setServiceRequest(ServiceRequest serviceRequest) { this.serviceRequest = serviceRequest; }

    public String getEngineType() { return engineType; }
    public void setEngineType(String engineType) { this.engineType = engineType; }

    public String getOnapRequestId() { return onapRequestId; }
    public void setOnapRequestId(String onapRequestId) { this.onapRequestId = onapRequestId; }

    public String getCurrentStage() { return currentStage; }
    public void setCurrentStage(String currentStage) { this.currentStage = currentStage; }

    public Integer getProgressPercent() { return progressPercent; }
    public void setProgressPercent(Integer progressPercent) { this.progressPercent = progressPercent; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getStatusLog() { return statusLog; }
    public void setStatusLog(String statusLog) { this.statusLog = statusLog; }

    public String getErrorMessage() { return errorMessage; }
    public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }

    public LocalDateTime getStartedAt() { return startedAt; }
    public void setStartedAt(LocalDateTime startedAt) { this.startedAt = startedAt; }

    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }
}
