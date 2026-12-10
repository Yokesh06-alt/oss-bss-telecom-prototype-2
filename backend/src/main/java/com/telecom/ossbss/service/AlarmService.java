package com.telecom.ossbss.service;

import com.telecom.ossbss.adapter.kafka.DeviceEvent;
import com.telecom.ossbss.entity.Alarm;
import com.telecom.ossbss.entity.AlarmHistory;
import com.telecom.ossbss.entity.NetworkDevice;
import com.telecom.ossbss.exception.ResourceNotFoundException;
import com.telecom.ossbss.repository.AlarmHistoryRepository;
import com.telecom.ossbss.repository.AlarmRepository;
import com.telecom.ossbss.repository.NetworkDeviceRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class AlarmService {

    private static final Logger log = LoggerFactory.getLogger(AlarmService.class);

    private final AlarmRepository alarmRepository;
    private final AlarmHistoryRepository alarmHistoryRepository;
    private final NetworkDeviceRepository deviceRepository;

    public AlarmService(
            AlarmRepository alarmRepository,
            AlarmHistoryRepository alarmHistoryRepository,
            NetworkDeviceRepository deviceRepository) {
        this.alarmRepository = alarmRepository;
        this.alarmHistoryRepository = alarmHistoryRepository;
        this.deviceRepository = deviceRepository;
    }

    public List<Alarm> getAllAlarms() {
        return alarmRepository.findAll();
    }

    public List<Alarm> getAlarmsByStatus(String status) {
        return alarmRepository.findByStatus(status);
    }

    public List<Alarm> getActiveAlarms() {
        return alarmRepository.findByStatusNot("RESOLVED");
    }

    public Alarm getAlarmById(Long id) {
        return alarmRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Alarm not found with id: " + id));
    }

    public List<AlarmHistory> getAlarmHistory(Long alarmId) {
        return alarmHistoryRepository.findByAlarmIdOrderByChangedAtDesc(alarmId);
    }

    public void handleDeviceEvent(DeviceEvent event) {
        if ("DEVICE_DOWN".equalsIgnoreCase(event.getEventType())) {
            createOrUpdateAlarmForDevice(event);
        } else if ("DEVICE_UP".equalsIgnoreCase(event.getEventType())) {
            log.info("[ALARM ENGINE] Device {} is back up.", event.getDeviceCode());
        }
    }

    private void createOrUpdateAlarmForDevice(DeviceEvent event) {
        NetworkDevice device = deviceRepository.findById(event.getDeviceId()).orElse(null);
        if (device == null) return;

        // Check if device already has an active alarm
        List<Alarm> activeAlarms = alarmRepository.findByDeviceId(device.getId());
        boolean hasUnresolved = activeAlarms.stream().anyMatch(a -> !"RESOLVED".equalsIgnoreCase(a.getStatus()));
        if (hasUnresolved) {
            log.info("[ALARM ENGINE] Active alarm already exists for device: {}", device.getDeviceCode());
            return;
        }

        String alarmCode = "ALM-2026-" + String.format("%03d", alarmRepository.count() + 1);
        Alarm alarm = new Alarm(
                alarmCode,
                device,
                event.getSeverity(),
                "Device Unreachable: " + device.getDeviceName(),
                event.getMessage(),
                "NEW"
        );
        alarm = alarmRepository.save(alarm);

        AlarmHistory history = new AlarmHistory(alarm, "NONE", "NEW", "SYSTEM", "Automated alarm created from Kafka event.");
        alarmHistoryRepository.save(history);

        log.warn("[ALARM CREATED] Alarm {} raised for device {}", alarm.getAlarmCode(), device.getDeviceCode());
    }

    public Alarm acknowledgeAlarm(Long id, String operatorName, String comment) {
        Alarm alarm = getAlarmById(id);
        String prevStatus = alarm.getStatus();
        alarm.setStatus("ACKNOWLEDGED");
        alarm.setAcknowledgedBy(operatorName != null ? operatorName : "admin.noc");
        alarm.setAcknowledgedAt(LocalDateTime.now());
        alarm = alarmRepository.save(alarm);

        AlarmHistory history = new AlarmHistory(alarm, prevStatus, "ACKNOWLEDGED", alarm.getAcknowledgedBy(), comment);
        alarmHistoryRepository.save(history);

        return alarm;
    }

    public Alarm inProgressAlarm(Long id, String operatorName, String comment) {
        Alarm alarm = getAlarmById(id);
        String prevStatus = alarm.getStatus();
        alarm.setStatus("IN_PROGRESS");
        alarm = alarmRepository.save(alarm);

        AlarmHistory history = new AlarmHistory(alarm, prevStatus, "IN_PROGRESS", 
                operatorName != null ? operatorName : "admin.noc", comment);
        alarmHistoryRepository.save(history);

        return alarm;
    }

    public Alarm resolveAlarm(Long id, String operatorName, String notes) {
        Alarm alarm = getAlarmById(id);
        String prevStatus = alarm.getStatus();
        alarm.setStatus("RESOLVED");
        alarm.setResolvedBy(operatorName != null ? operatorName : "admin.noc");
        alarm.setResolvedAt(LocalDateTime.now());
        alarm.setResolutionNotes(notes != null ? notes : "Resolved by NOC operator.");
        alarm = alarmRepository.save(alarm);

        // Auto-recover device if currently OFFLINE
        NetworkDevice device = alarm.getDevice();
        if ("OFFLINE".equalsIgnoreCase(device.getStatus())) {
            device.setStatus("ONLINE");
            device.setResponseTimeMs(8);
            deviceRepository.save(device);
        }

        AlarmHistory history = new AlarmHistory(alarm, prevStatus, "RESOLVED", alarm.getResolvedBy(), notes);
        alarmHistoryRepository.save(history);

        return alarm;
    }
}
