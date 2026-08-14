package com.school.admin.controller;

import com.school.admin.entity.AttendanceRecord;
import com.school.admin.repository.AttendanceRecordRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    private final AttendanceRecordRepository attendanceRecordRepository;

    public AttendanceController(AttendanceRecordRepository attendanceRecordRepository) {
        this.attendanceRecordRepository = attendanceRecordRepository;
    }

    @GetMapping
    public List<AttendanceRecord> getAll() {
        return attendanceRecordRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody AttendanceRecord record) {
        // Prevents the same student being marked present twice on the same day -
        // relevant for the QR scan flow, where scanning twice by accident
        // shouldn't create a duplicate record.
        List<AttendanceRecord> existing = attendanceRecordRepository
                .findByStudentIdAndDate(record.getStudent().getId(), record.getDate());

        if (!existing.isEmpty()) {
            return ResponseEntity.status(409).body("This student has already been marked for " + record.getDate());
        }

        return ResponseEntity.ok(attendanceRecordRepository.save(record));
    }
}
