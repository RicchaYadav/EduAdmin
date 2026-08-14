package com.school.admin.service;

import com.school.admin.entity.TimetableSlot;
import com.school.admin.repository.TimetableSlotRepository;
import org.springframework.stereotype.Service;

import java.util.List;

// @Service marks this as a "business logic" class. Spring auto-creates one
// instance of it and injects it into whatever asks for it (see the constructor
// below and how the Controller uses it) - this is Dependency Injection in action.
@Service
public class TimetableService {

    private final TimetableSlotRepository timetableSlotRepository;

    // Constructor injection: Spring sees this class needs a TimetableSlotRepository,
    // finds the one it already created (because it's a @Repository), and passes it
    // in automatically when this Service is created. You never write "new TimetableSlotRepository()"
    // anywhere - Spring wires it for you.
    public TimetableService(TimetableSlotRepository timetableSlotRepository) {
        this.timetableSlotRepository = timetableSlotRepository;
    }

    // This is the "Smart Timetables" requirement from the brief:
    // before saving a new slot, check if the teacher OR room is already booked
    // at an overlapping time on the same day. Throws an error instead of saving
    // if there's a conflict.
    public TimetableSlot createSlotWithConflictCheck(TimetableSlot newSlot) {

        List<TimetableSlot> teacherConflicts = timetableSlotRepository
                .findByDayOfWeekAndTeacherIdAndStartTimeLessThanAndEndTimeGreaterThan(
                        newSlot.getDayOfWeek(),
                        newSlot.getTeacher().getId(),
                        newSlot.getEndTime(),
                        newSlot.getStartTime()
                );

        if (!teacherConflicts.isEmpty()) {
            throw new IllegalStateException(
                    "Conflict: " + newSlot.getTeacher().getName() +
                    " is already teaching another class at this time on " + newSlot.getDayOfWeek());
        }

        List<TimetableSlot> roomConflicts = timetableSlotRepository
                .findByDayOfWeekAndRoomIdAndStartTimeLessThanAndEndTimeGreaterThan(
                        newSlot.getDayOfWeek(),
                        newSlot.getRoom().getId(),
                        newSlot.getEndTime(),
                        newSlot.getStartTime()
                );

        if (!roomConflicts.isEmpty()) {
            throw new IllegalStateException(
                    "Conflict: " + newSlot.getRoom().getName() +
                    " is already booked at this time on " + newSlot.getDayOfWeek());
        }

        // No conflicts found - safe to save
        return timetableSlotRepository.save(newSlot);
    }

    public List<TimetableSlot> getAllSlots() {
        return timetableSlotRepository.findAll();
    }

    public void deleteSlot(Long id) {
        timetableSlotRepository.deleteById(id);
    }
}
