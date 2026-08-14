package com.school.admin.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

// BCrypt is a one-way hashing algorithm designed specifically for passwords -
// it's slow on purpose (making brute-force guessing expensive) and includes
// a random "salt" automatically, so the same password hashed twice produces
// two different-looking hashes. We only ever store the hash, never the
// original password.
@Configuration
public class PasswordConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
