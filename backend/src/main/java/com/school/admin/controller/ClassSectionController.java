package com.school.admin.controller;

import com.school.admin.entity.ClassSection;
import com.school.admin.repository.ClassSectionRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/class-sections")
public class ClassSectionController {

    private final ClassSectionRepository classSectionRepository;

    public ClassSectionController(ClassSectionRepository classSectionRepository) {
        this.classSectionRepository = classSectionRepository;
    }

    @GetMapping
    public List<ClassSection> getAll() {
        return classSectionRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody ClassSection classSection) {
        // Application-level duplicate check - checked BEFORE hitting the database,
        // so we can return a clean, friendly message instead of a raw SQL
        // constraint-violation error
        if (classSectionRepository.existsByNameIgnoreCase(classSection.getName())) {
            return ResponseEntity.status(409)
                    .body("A class section named \"" + classSection.getName() + "\" already exists.");
        }
        return ResponseEntity.ok(classSectionRepository.save(classSection));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        classSectionRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
