package com.school.admin.service;

import com.school.admin.entity.*;
import com.school.admin.repository.*;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.*;
import java.util.stream.Collectors;

// "Smart Staffing" from the brief's bonus ideas: use historical/current data to
// flag where staffing needs attention. This is a genuine, honest hackathon
// version of that - RULE-BASED analysis of real data (student:teacher ratios,
// teacher weekly load), not a trained ML model. That's a reasonable scope for
// the time available, and it's still a real, defensible feature to demo.
@Service
public class StaffingService {

    private static final int HIGH_RATIO_THRESHOLD = 15; // students per teacher considered "needs attention"
    private static final int OVERLOADED_HOURS_THRESHOLD = 20; // teaching hours/week considered "overloaded"

    private final StudentRepository studentRepository;
    private final TeacherRepository teacherRepository;
    private final ClassSectionRepository classSectionRepository;
    private final TimetableSlotRepository timetableSlotRepository;

    public StaffingService(StudentRepository studentRepository, TeacherRepository teacherRepository,
                            ClassSectionRepository classSectionRepository, TimetableSlotRepository timetableSlotRepository) {
        this.studentRepository = studentRepository;
        this.teacherRepository = teacherRepository;
        this.classSectionRepository = classSectionRepository;
        this.timetableSlotRepository = timetableSlotRepository;
    }

    public List<Map<String, Object>> getStaffingInsights() {
        List<Map<String, Object>> insights = new ArrayList<>();

        insights.addAll(getUnderstaffedSections());
        insights.addAll(getOverloadedTeachers());

        return insights;
    }

    // For each class section: how many students, vs how many DISTINCT teachers
    // actually teach that section (from the timetable). A high ratio suggests
    // the section may need another teacher assigned.
    private List<Map<String, Object>> getUnderstaffedSections() {
        List<Student> allStudents = studentRepository.findAll();
        List<TimetableSlot> allSlots = timetableSlotRepository.findAll();
        List<ClassSection> allSections = classSectionRepository.findAll();

        List<Map<String, Object>> results = new ArrayList<>();

        for (ClassSection section : allSections) {
            long studentCount = allStudents.stream()
                    .filter(s -> s.getClassSection() != null && s.getClassSection().getId().equals(section.getId()))
                    .count();

            long distinctTeacherCount = allSlots.stream()
                    .filter(slot -> slot.getClassSection() != null && slot.getClassSection().getId().equals(section.getId()))
                    .map(slot -> slot.getTeacher().getId())
                    .distinct()
                    .count();

            if (studentCount == 0) continue; // no students yet, nothing to flag

            double ratio = distinctTeacherCount == 0 ? studentCount : (double) studentCount / distinctTeacherCount;

            if (distinctTeacherCount == 0 || ratio > HIGH_RATIO_THRESHOLD) {
                Map<String, Object> insight = new LinkedHashMap<>();
                insight.put("type", "UNDERSTAFFED_SECTION");
                insight.put("classSectionName", section.getName());
                insight.put("studentCount", studentCount);
                insight.put("teacherCount", distinctTeacherCount);
                insight.put("message", distinctTeacherCount == 0
                        ? "Class section \"" + section.getName() + "\" has " + studentCount + " students but no teacher assigned yet."
                        : "Class section \"" + section.getName() + "\" has a high student-to-teacher ratio (" + studentCount + ":" + distinctTeacherCount + ").");
                results.add(insight);
            }
        }
        return results;
    }

    // For each teacher: total weekly scheduled hours, based on their timetable
    // slots. Flags anyone scheduled beyond a reasonable weekly load.
    private List<Map<String, Object>> getOverloadedTeachers() {
        List<TimetableSlot> allSlots = timetableSlotRepository.findAll();
        List<Teacher> allTeachers = teacherRepository.findAll();

        List<Map<String, Object>> results = new ArrayList<>();

        for (Teacher teacher : allTeachers) {
            double totalHours = allSlots.stream()
                    .filter(slot -> slot.getTeacher() != null && slot.getTeacher().getId().equals(teacher.getId()))
                    .mapToDouble(slot -> Duration.between(slot.getStartTime(), slot.getEndTime()).toMinutes() / 60.0)
                    .sum();

            if (totalHours > OVERLOADED_HOURS_THRESHOLD) {
                Map<String, Object> insight = new LinkedHashMap<>();
                insight.put("type", "OVERLOADED_TEACHER");
                insight.put("teacherName", teacher.getName());
                insight.put("weeklyHours", totalHours);
                insight.put("message", teacher.getName() + " is scheduled for " + totalHours + " hours this week - consider redistributing some classes.");
                results.add(insight);
            }
        }
        return results;
    }
}
