package com.telecom.ossbss.repository;

import com.telecom.ossbss.entity.Alarm;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface AlarmRepository extends JpaRepository<Alarm, Long> {
    Optional<Alarm> findByAlarmCode(String alarmCode);
    List<Alarm> findByStatus(String status);
    List<Alarm> findByStatusNot(String status);
    List<Alarm> findBySeverity(String severity);
    List<Alarm> findByDeviceId(Long deviceId);
    long countByStatus(String status);
    long countByStatusNot(String status);
    long countBySeverityAndStatusNot(String severity, String status);
}
