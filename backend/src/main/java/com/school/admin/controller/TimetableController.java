package com.school.admin.controller;

import com.school.admin.entity.TimetableSlot;
import com.school.admin.service.TimetableService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// @RestController = @Controller + @ResponseBody, meaning every method's return
// value gets automatically converted to JSON and sent in the HTTP response body.
// @RequestMapping sets the base URL path for every endpoint in this class.
@RestController
@RequestMapping("/api/timetable")
public class TimetableController {

    private final TimetableService timetableService;

    public TimetableController(TimetableService timetableService) {
        this.timetableService = timetableService;
    }

    // GET http://localhost:8080/api/timetable
    @GetMapping
    public List<TimetableSlot> getAllSlots() {
        return timetableService.getAllSlots();
    }

    // POST http://localhost:8080/api/timetable
    // Body = JSON representing a TimetableSlot. Spring auto-converts the incoming
    // JSON into a TimetableSlot object because of @RequestBody.
    @PostMapping
    public ResponseEntity<?> createSlot(@RequestBody TimetableSlot slot) {
        try {
            TimetableSlot saved = timetableService.createSlotWithConflictCheck(slot);
            return ResponseEntity.ok(saved);
        } catch (IllegalStateException conflictError) {
            // 409 Conflict is the correct HTTP status for "this collides with existing data"
            return ResponseEntity.status(409).body(conflictError.getMessage());
        }
    }

    // DELETE http://localhost:8080/api/timetable/5
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSlot(@PathVariable Long id) {
        timetableService.deleteSlot(id);
        return ResponseEntity.noContent().build();
    }
}
