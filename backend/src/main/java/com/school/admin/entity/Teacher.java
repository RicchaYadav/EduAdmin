package com.school.admin.entity;

import jakarta.persistence.*;
import lombok.Data;

// @Entity tells Hibernate "this class = a database table".
// By default the table is named "teacher" (class name, lowercased).
// Every field below becomes a COLUMN in that table.
@Entity
@Data // Lombok: auto-generates getters, setters, toString, equals/hashCode - saves ~80 lines of boilerplate
public class Teacher {

    @Id // marks this field as the PRIMARY KEY
    @GeneratedValue(strategy = GenerationType.IDENTITY) // MySQL auto-increments this (1, 2, 3...)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(unique = true)
    private String email;

    // Comma-separated for simplicity in a hackathon (e.g. "Math,Physics").
    // In a production system you'd model this as a separate table + @ManyToMany.
    private String subjectSpecializations;
}
