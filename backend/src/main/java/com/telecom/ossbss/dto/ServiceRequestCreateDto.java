package com.telecom.ossbss.dto;

import jakarta.validation.constraints.NotNull;

public class ServiceRequestCreateDto {
    @NotNull(message = "Customer ID is required")
    private Long customerId;

    @NotNull(message = "Service Plan ID is required")
    private Long planId;

    private String requestType = "NEW_SERVICE"; // NEW_SERVICE, UPGRADE, TERMINATION
    private String notes;

    public Long getCustomerId() { return customerId; }
    public void setCustomerId(Long customerId) { this.customerId = customerId; }
    public Long getPlanId() { return planId; }
    public void setPlanId(Long planId) { this.planId = planId; }
    public String getRequestType() { return requestType; }
    public void setRequestType(String requestType) { this.requestType = requestType; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
