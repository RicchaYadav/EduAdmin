package com.school.admin.service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

// A JWT is a signed, self-contained token: it carries the username inside it
// and is cryptographically signed so the server can verify it wasn't tampered
// with, WITHOUT needing to look anything up in a database or session store.
// This is what makes multi-device login simple: every device that logs in
// gets its own independent token. There's no "one active session" to conflict
// with - the server doesn't track sessions at all, it just verifies whatever
// token is presented.
@Service
public class JwtService {

    // In a real production app this secret would come from a secure secret
    // manager, not a properties file - fine for a hackathon, but swap this
    // out before using this pattern for anything beyond a demo.
    @Value("${jwt.secret}")
    private String secret;

    @Value("${jwt.expiration-ms}")
    private long expirationMs;

    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    public String generateToken(String username) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + expirationMs);

        return Jwts.builder()
                .subject(username)
                .issuedAt(now)
                .expiration(expiry)
                .signWith(getSigningKey())
                .compact();
    }

    public String extractUsername(String token) {
        return parseClaims(token).getSubject();
    }

    public boolean isTokenValid(String token) {
        try {
            Claims claims = parseClaims(token);
            return claims.getExpiration().after(new Date());
        } catch (Exception e) {
            // Covers expired tokens, tampered signatures, malformed tokens, etc. -
            // any of these means "not valid", so we don't need to distinguish
            // the exact reason here
            return false;
        }
    }

    private Claims parseClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
