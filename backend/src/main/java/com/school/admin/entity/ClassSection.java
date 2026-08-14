package com.school.admin.entity;

import jakarta.persistence.*;
import lombok.Data;

// Represents something like "Grade 8 - Section A"
@Entity
@Data
public class ClassSection {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name; // e.g. "8-A"

    // @ManyToOne: many ClassSections can share one homeroom Room.
    // This creates a "room_id" foreign key column in the class_section table.
    // fetch = LAZY means Hibernate won't auto-load the full Room object unless
    // you actually ask for it - keeps queries fast until you need the detail.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "room_id")
    private Room homeRoom;
}
