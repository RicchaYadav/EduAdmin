package com.school.admin.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

// Tracks a paper form that was uploaded (as an image) and the data an OCR/AI
// step extracted from it. extractedDataJson is a simple string for the hackathon -
// e.g. {"name":"Riya Sharma","class":"8-A","rollNo":"23"}
// A human admin can review/approve it in the dashboard before it's used to
// actually create/update a Student record.
@Entity
@Data
public class UploadedDocument {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String documentType; // e.g. "ADMISSION_FORM", "ID_CARD"

    private String originalFileName;

    @Column(columnDefinition = "TEXT")
    private String extractedDataJson;

    @Enumerated(EnumType.STRING)
    private ReviewStatus status;

    private LocalDateTime uploadedAt;

    public enum ReviewStatus {
        PENDING_REVIEW, APPROVED, REJECTED
    }
}
