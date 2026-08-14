package com.school.admin.repository;

import com.school.admin.entity.TimetableSlot;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.List;

public interface TimetableSlotRepository extends JpaRepository<TimetableSlot, Long> {

    // Spring Data JPA reads this METHOD NAME and auto-generates the SQL query -
    // no @Query annotation needed. This translates to a WHERE clause matching
    // day + teacher + overlapping time range.
    // This is what powers "is this teacher already busy at this time?"
    List<TimetableSlot> findByDayOfWeekAndTeacherIdAndStartTimeLessThanAndEndTimeGreaterThan(
            DayOfWeek dayOfWeek, Long teacherId, LocalTime endTime, LocalTime startTime);

    // Same idea, but checking room availability instead of teacher availability
    List<TimetableSlot> findByDayOfWeekAndRoomIdAndStartTimeLessThanAndEndTimeGreaterThan(
            DayOfWeek dayOfWeek, Long roomId, LocalTime endTime, LocalTime startTime);
}
