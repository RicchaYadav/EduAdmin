package com.school.admin.repository;

import com.school.admin.entity.ClassSection;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClassSectionRepository extends JpaRepository<ClassSection, Long> {

    // Used to check "does a section with this name already exist?" before
    // creating a new one - the application-level defense against duplicates,
    // more reliable than relying on the database's unique constraint alone.
    boolean existsByNameIgnoreCase(String name);
}
