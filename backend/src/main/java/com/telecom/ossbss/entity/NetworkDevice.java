package com.telecom.ossbss.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * OSS Entity: NetworkDevice (Network Inventory)
 * Represents physical and virtual network elements monitored by OpenNMS.
 */
@Entity
@Table(name = "network_devices")
public class NetworkDevice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "device_code", nullable = false, unique = true, length = 32)
    private String deviceCode;

    @Column(name = "device_name", nullable = false, length = 100)
    private String deviceName;

    @Column(name = "ip_address", nullable = false, unique = true, length = 45)
    private String ipAddress;

    @Column(name = "device_type", nullable = false, length = 32)
    private String deviceType; // ROUTER, SWITCH, OLT, BRAS, GATEWAY

    @Column(nullable = false, length = 64)
    private String vendor; // Cisco, Juniper, Nokia, Huawei

    @Column(length = 64)
    private String model;

    @Column(nullable = false, length = 128)
    private String location;

    @Column(nullable = false, length = 32)
    private String status = "ONLINE"; // ONLINE, OFFLINE, DEGRADED, MAINTENANCE

    @Column(name = "response_time_ms")
    private Integer responseTimeMs = 12;

    @Column(name = "opennms_node_id", length = 64)
    private String opennmsNodeId;

    @Column(name = "last_ping_time")
    private LocalDateTime lastPingTime;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public NetworkDevice() {}

    public NetworkDevice(String deviceCode, String deviceName, String ipAddress, String deviceType, String vendor, String model, String location, String status) {
        this.deviceCode = deviceCode;
        this.deviceName = deviceName;
        this.ipAddress = ipAddress;
        this.deviceType = deviceType;
        this.vendor = vendor;
        this.model = model;
        this.location = location;
        this.status = status;
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        this.lastPingTime = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getDeviceCode() { return deviceCode; }
    public void setDeviceCode(String deviceCode) { this.deviceCode = deviceCode; }

    public String getDeviceName() { return deviceName; }
    public void setDeviceName(String deviceName) { this.deviceName = deviceName; }

    public String getIpAddress() { return ipAddress; }
    public void setIpAddress(String ipAddress) { this.ipAddress = ipAddress; }

    public String getDeviceType() { return deviceType; }
    public void setDeviceType(String deviceType) { this.deviceType = deviceType; }

    public String getVendor() { return vendor; }
    public void setVendor(String vendor) { this.vendor = vendor; }

    public String getModel() { return model; }
    public void setModel(String model) { this.model = model; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Integer getResponseTimeMs() { return responseTimeMs; }
    public void setResponseTimeMs(Integer responseTimeMs) { this.responseTimeMs = responseTimeMs; }

    public String getOpennmsNodeId() { return opennmsNodeId; }
    public void setOpennmsNodeId(String opennmsNodeId) { this.opennmsNodeId = opennmsNodeId; }

    public LocalDateTime getLastPingTime() { return lastPingTime; }
    public void setLastPingTime(LocalDateTime lastPingTime) { this.lastPingTime = lastPingTime; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
