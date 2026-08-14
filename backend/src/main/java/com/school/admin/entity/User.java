package com.school.admin.entity;

import jakarta.persistence.*;
import lombok.Data;

// Represents a login account for the admin console. Passwords are NEVER stored
// as plain text - only a bcrypt hash (see AuthController/PasswordConfig) - so
// even if the database were somehow exposed, actual passwords aren't readable.
@Entity
@Table(name = "app_user") // "user" is a reserved word in some SQL dialects, so this avoids that
@Data
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String username;

    @Column(nullable = false)
    private String passwordHash;

    @Column(nullable = false)
    private String role = "ADMIN"; // only role for now - room to add more later (e.g. "TEACHER", "STAFF")
}
