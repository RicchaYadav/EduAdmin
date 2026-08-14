package com.school.admin.repository;

import com.school.admin.entity.Teacher;
import org.springframework.data.jpa.repository.JpaRepository;

// Extending JpaRepository<Teacher, Long> gives you save(), findById(), findAll(),
// deleteById() etc. for FREE - zero SQL written. Long is the type of the @Id field.
public interface TeacherRepository extends JpaRepository<Teacher, Long> {
}
