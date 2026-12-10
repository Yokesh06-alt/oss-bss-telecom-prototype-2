package com.telecom.ossbss.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * BSS/OSS Boundary Entity: ServiceRequest
 * Represents a customer order for broadband service provisioning.
 */
@Entity
@Table(name = "service_requests")
public class ServiceRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "request_number", nullable = false, unique = true, length = 32)
    private String requestNumber;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "plan_id", nullable = false)
    private ServicePlan plan;

    @Column(name = "request_type", nullable = false, length = 32)
    private String requestType = "NEW_SERVICE"; // NEW_SERVICE, UPGRADE, TERMINATION

    @Column(nullable = false, length = 32)
    private String status = "PENDING"; // PENDING, IN_ORCHESTRATION, ACTIVE, FAILED, REJECTED

    @Column(name = "allocated_ip", length = 45)
    private String allocatedIp;

    @Column(name = "vlan_id")
    private Integer vlanId;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "requested_at", updatable = false)
    private LocalDateTime requestedAt;

    @Column(name = "activated_at")
    private LocalDateTime activatedAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public ServiceRequest() {}

    public ServiceRequest(String requestNumber, Customer customer, ServicePlan plan, String requestType, String status) {
        this.requestNumber = requestNumber;
        this.customer = customer;
        this.plan = plan;
        this.requestType = requestType;
        this.status = status;
    }

    @PrePersist
    protected void onCreate() {
        this.requestedAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getRequestNumber() { return requestNumber; }
    public void setRequestNumber(String requestNumber) { this.requestNumber = requestNumber; }

    public Customer getCustomer() { return customer; }
    public void setCustomer(Customer customer) { this.customer = customer; }

    public ServicePlan getPlan() { return plan; }
    public void setPlan(ServicePlan plan) { this.plan = plan; }

    public String getRequestType() { return requestType; }
    public void setRequestType(String requestType) { this.requestType = requestType; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getAllocatedIp() { return allocatedIp; }
    public void setAllocatedIp(String allocatedIp) { this.allocatedIp = allocatedIp; }

    public Integer getVlanId() { return vlanId; }
    public void setVlanId(Integer vlanId) { this.vlanId = vlanId; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public LocalDateTime getRequestedAt() { return requestedAt; }
    public void setRequestedAt(LocalDateTime requestedAt) { this.requestedAt = requestedAt; }

    public LocalDateTime getActivatedAt() { return activatedAt; }
    public void setActivatedAt(LocalDateTime activatedAt) { this.activatedAt = activatedAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
