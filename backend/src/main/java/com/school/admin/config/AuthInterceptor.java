package com.school.admin.config;

import com.school.admin.service.JwtService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.servlet.HandlerInterceptor;

// Runs before every request to a protected endpoint (see WebConfig for which
// paths are excluded, like /api/auth/**). Checks for a valid JWT in the
// Authorization header - if missing or invalid, the request is rejected
// with 401 before it ever reaches the actual controller method.
public class AuthInterceptor implements HandlerInterceptor {

    private final JwtService jwtService;

    public AuthInterceptor(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }

        String authHeader = request.getHeader("Authorization");

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("Missing or invalid Authorization header.");
            return false;
        }

        String token = authHeader.substring(7); // strip the "Bearer " prefix

        if (!jwtService.isTokenValid(token)) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("Session expired or invalid - please log in again.");
            return false;
        }

        return true; // token is valid, let the request through to the controller
    }
}
