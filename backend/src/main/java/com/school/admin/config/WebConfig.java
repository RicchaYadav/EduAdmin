package com.school.admin.config;

import com.school.admin.service.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final JwtService jwtService;

    // Comma-separated list, e.g. "http://localhost:5173,https://your-app.up.railway.app"
    // Set via the spring.web.cors.allowed-origins property (application.properties,
    // or an env var override in production - see application.properties comments).
    @Value("${spring.web.cors.allowed-origins}")
    private String allowedOrigins;

    public WebConfig(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    // Single source of truth for CORS, instead of repeating @CrossOrigin on every
    // controller. This is what actually lets the deployed frontend call this API
    // from a different domain - update spring.web.cors.allowed-origins (or the
    // CORS_ALLOWED_ORIGINS env var in production) when the frontend's URL changes.
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins(allowedOrigins.split(","))
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*");
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new AuthInterceptor(jwtService))
                .addPathPatterns("/api/**")
                // Login and registration must stay open - you can't be asked to
                // prove you're logged in just to log in
                .excludePathPatterns("/api/auth/**");
    }
}
