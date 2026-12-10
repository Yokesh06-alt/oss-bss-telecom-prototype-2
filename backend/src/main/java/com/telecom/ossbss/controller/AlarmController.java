package com.telecom.ossbss.controller;

import com.telecom.ossbss.dto.AlarmActionDto;
import com.telecom.ossbss.entity.Alarm;
import com.telecom.ossbss.entity.AlarmHistory;
import com.telecom.ossbss.service.AlarmService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/alarms")
public class AlarmController {

    private final AlarmService alarmService;

    public AlarmController(AlarmService alarmService) {
        this.alarmService = alarmService;
    }

    @GetMapping
    public ResponseEntity<List<Alarm>> getAllAlarms(@RequestParam(required = false) String status) {
        if (status != null && !status.isBlank()) {
            return ResponseEntity.ok(alarmService.getAlarmsByStatus(status));
        }
        return ResponseEntity.ok(alarmService.getAllAlarms());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Alarm> getAlarmById(@PathVariable Long id) {
        return ResponseEntity.ok(alarmService.getAlarmById(id));
    }

    @GetMapping("/{id}/history")
    public ResponseEntity<List<AlarmHistory>> getAlarmHistory(@PathVariable Long id) {
        return ResponseEntity.ok(alarmService.getAlarmHistory(id));
    }

    @PutMapping("/{id}/acknowledge")
    public ResponseEntity<Alarm> acknowledgeAlarm(@PathVariable Long id, @RequestBody(required = false) AlarmActionDto dto) {
        String operator = dto != null && dto.getOperatorName() != null ? dto.getOperatorName() : "admin.noc";
        String notes = dto != null && dto.getNotes() != null ? dto.getNotes() : "Acknowledged by NOC operator";
        return ResponseEntity.ok(alarmService.acknowledgeAlarm(id, operator, notes));
    }

    @PutMapping("/{id}/in-progress")
    public ResponseEntity<Alarm> inProgressAlarm(@PathVariable Long id, @RequestBody(required = false) AlarmActionDto dto) {
        String operator = dto != null && dto.getOperatorName() != null ? dto.getOperatorName() : "admin.noc";
        String notes = dto != null && dto.getNotes() != null ? dto.getNotes() : "Investigation in progress";
        return ResponseEntity.ok(alarmService.inProgressAlarm(id, operator, notes));
    }

    @PutMapping("/{id}/resolve")
    public ResponseEntity<Alarm> resolveAlarm(@PathVariable Long id, @RequestBody(required = false) AlarmActionDto dto) {
        String operator = dto != null && dto.getOperatorName() != null ? dto.getOperatorName() : "admin.noc";
        String notes = dto != null && dto.getNotes() != null ? dto.getNotes() : "Root cause identified and resolved.";
        return ResponseEntity.ok(alarmService.resolveAlarm(id, operator, notes));
    }
}
