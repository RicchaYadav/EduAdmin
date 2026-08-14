package com.school.admin.controller;

import com.school.admin.service.StaffingService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/staffing")
public class StaffingController {

    private final StaffingService staffingService;

    public StaffingController(StaffingService staffingService) {
        this.staffingService = staffingService;
    }

    @GetMapping("/insights")
    public List<Map<String, Object>> getInsights() {
        return staffingService.getStaffingInsights();
    }
}
