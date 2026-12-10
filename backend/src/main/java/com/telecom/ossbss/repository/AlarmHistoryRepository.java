package com.telecom.ossbss.repository;

import com.telecom.ossbss.entity.AlarmHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AlarmHistoryRepository extends JpaRepository<AlarmHistory, Long> {
    List<AlarmHistory> findByAlarmIdOrderByChangedAtDesc(Long alarmId);
}
