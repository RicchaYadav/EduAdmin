package com.school.admin;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

// This is the file you run to start the whole backend.
// @SpringBootApplication does 3 things at once:
//   1. Marks this as a Spring app (enables auto-configuration)
//   2. Component scan - Spring looks through this package and sub-packages
//      for classes annotated @RestController, @Service, @Repository, @Entity
//      and wires them together automatically. This is "Dependency Injection" -
//      you don't manually create objects with `new`, Spring creates and hands
//      them to whoever needs them (e.g. a Controller asking for a Service).
//   3. Sets up the embedded web server (Tomcat) on the port from application.properties
@SpringBootApplication
public class AdminApplication {
    public static void main(String[] args) {
        SpringApplication.run(AdminApplication.class, args);
    }
}
