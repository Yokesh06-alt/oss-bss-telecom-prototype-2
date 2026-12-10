package com.telecom.ossbss.dto;

public class DashboardSummaryDto {
    private long totalCustomers;
    private long activeCustomers;
    private long totalServiceRequests;
    private long activeServices;
    private long pendingActivations;
    private long totalNetworkDevices;
    private long onlineDevices;
    private long offlineDevices;
    private long activeAlarms;
    private long criticalAlarms;
    private double networkAvailabilityPercent;

    public long getTotalCustomers() { return totalCustomers; }
    public void setTotalCustomers(long totalCustomers) { this.totalCustomers = totalCustomers; }
    public long getActiveCustomers() { return activeCustomers; }
    public void setActiveCustomers(long activeCustomers) { this.activeCustomers = activeCustomers; }
    public long getTotalServiceRequests() { return totalServiceRequests; }
    public void setTotalServiceRequests(long totalServiceRequests) { this.totalServiceRequests = totalServiceRequests; }
    public long getActiveServices() { return activeServices; }
    public void setActiveServices(long activeServices) { this.activeServices = activeServices; }
    public long getPendingActivations() { return pendingActivations; }
    public void setPendingActivations(long pendingActivations) { this.pendingActivations = pendingActivations; }
    public long getTotalNetworkDevices() { return totalNetworkDevices; }
    public void setTotalNetworkDevices(long totalNetworkDevices) { this.totalNetworkDevices = totalNetworkDevices; }
    public long getOnlineDevices() { return onlineDevices; }
    public void setOnlineDevices(long onlineDevices) { this.onlineDevices = onlineDevices; }
    public long getOfflineDevices() { return offlineDevices; }
    public void setOfflineDevices(long offlineDevices) { this.offlineDevices = offlineDevices; }
    public long getActiveAlarms() { return activeAlarms; }
    public void setActiveAlarms(long activeAlarms) { this.activeAlarms = activeAlarms; }
    public long getCriticalAlarms() { return criticalAlarms; }
    public void setCriticalAlarms(long criticalAlarms) { this.criticalAlarms = criticalAlarms; }
    public double getNetworkAvailabilityPercent() { return networkAvailabilityPercent; }
    public void setNetworkAvailabilityPercent(double networkAvailabilityPercent) { this.networkAvailabilityPercent = networkAvailabilityPercent; }
}
