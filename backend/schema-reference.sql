-- ============================================================
-- REFERENCE ONLY: this is roughly what Hibernate will generate
-- automatically from the @Entity classes when the app starts
-- (because of spring.jpa.hibernate.ddl-auto=update).
-- You do NOT need to run this file yourself - it's here so you
-- can see and understand what's happening behind the scenes.
-- ============================================================

CREATE DATABASE IF NOT EXISTS school_admin_db;
USE school_admin_db;

CREATE TABLE teacher (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE,
    subject_specializations VARCHAR(255)
);

CREATE TABLE room (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    capacity INT
);

CREATE TABLE subject (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE
);

CREATE TABLE class_section (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    room_id BIGINT,
    FOREIGN KEY (room_id) REFERENCES room(id)
);

CREATE TABLE student (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    roll_number VARCHAR(50) NOT NULL,
    class_section_id BIGINT,
    FOREIGN KEY (class_section_id) REFERENCES class_section(id)
);

CREATE TABLE timetable_slot (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    day_of_week VARCHAR(20),
    start_time TIME,
    end_time TIME,
    teacher_id BIGINT,
    room_id BIGINT,
    subject_id BIGINT,
    class_section_id BIGINT,
    FOREIGN KEY (teacher_id) REFERENCES teacher(id),
    FOREIGN KEY (room_id) REFERENCES room(id),
    FOREIGN KEY (subject_id) REFERENCES subject(id),
    FOREIGN KEY (class_section_id) REFERENCES class_section(id)
);

CREATE TABLE attendance_record (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT,
    date DATE,
    status VARCHAR(20),
    FOREIGN KEY (student_id) REFERENCES student(id)
);

CREATE TABLE uploaded_document (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    document_type VARCHAR(100),
    original_file_name VARCHAR(255),
    extracted_data_json TEXT,
    status VARCHAR(30),
    uploaded_at DATETIME
);
