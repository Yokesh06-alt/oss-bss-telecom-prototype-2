package com.telecom.ossbss.adapter.kafka;

import java.io.Serializable;
import java.time.LocalDateTime;

public class DeviceEvent implements Serializable {
    private Long deviceId;
    private String deviceCode;
    private String deviceName;
    private String ipAddress;
    private String eventType; // DEVICE_DOWN, DEVICE_UP, DEGRADED
    private String severity;  // CRITICAL, MAJOR, MINOR, WARNING
    private String message;
    private LocalDateTime timestamp;

    public DeviceEvent() {}

    public DeviceEvent(Long deviceId, String deviceCode, String deviceName, String ipAddress, String eventType, String severity, String message) {
        this.deviceId = deviceId;
        this.deviceCode = deviceCode;
        this.deviceName = deviceName;
        this.ipAddress = ipAddress;
        this.eventType = eventType;
        this.severity = severity;
        this.message = message;
        this.timestamp = LocalDateTime.now();
    }

    public Long getDeviceId() { return deviceId; }
    public void setDeviceId(Long deviceId) { this.deviceId = deviceId; }
    public String getDeviceCode() { return deviceCode; }
    public void setDeviceCode(String deviceCode) { this.deviceCode = deviceCode; }
    public String getDeviceName() { return deviceName; }
    public void setDeviceName(String deviceName) { this.deviceName = deviceName; }
    public String getIpAddress() { return ipAddress; }
    public void setIpAddress(String ipAddress) { this.ipAddress = ipAddress; }
    public String getEventType() { return eventType; }
    public void setEventType(String eventType) { this.eventType = eventType; }
    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
}
