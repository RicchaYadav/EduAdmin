package com.school.admin.repository;

import com.school.admin.entity.AttendanceRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface AttendanceRecordRepository extends JpaRepository<AttendanceRecord, Long> {

    // Used to check "has this student already been marked present today?"
    // before creating a new record from a QR scan - prevents duplicate entries
    // if the same code gets scanned twice.
    List<AttendanceRecord> findByStudentIdAndDate(Long studentId, LocalDate date);
}
