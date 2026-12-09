package com.hardalive.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Small in-memory sliding-window limiter for public write endpoints and login.
 * For multi-instance deployments put a gateway/Redis based limiter in front.
 */
@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private static final int MAX_REQUESTS = 15;
    private static final long WINDOW_MS = 60_000;
    private static final Set<String> GUARDED = Set.of(
            "/api/auth/login",
            "/api/public/contact",
            "/api/public/submissions",
            "/api/public/newsletter",
            "/api/public/appointments"
    );

    private final Map<String, Deque<Long>> hits = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        if ("POST".equalsIgnoreCase(request.getMethod()) && GUARDED.contains(request.getRequestURI())) {
            String key = clientIp(request) + "|" + request.getRequestURI();
            long now = System.currentTimeMillis();
            Deque<Long> window = hits.computeIfAbsent(key, k -> new ArrayDeque<>());
            synchronized (window) {
                while (!window.isEmpty() && now - window.peekFirst() > WINDOW_MS) {
                    window.pollFirst();
                }
                if (window.size() >= MAX_REQUESTS) {
                    response.setStatus(429);
                    response.setContentType("application/json;charset=UTF-8");
                    response.getWriter().write(
                            "{\"success\":false,\"message\":\"बहुत अधिक अनुरोध। कृपया एक मिनट बाद प्रयास करें।\"}");
                    return;
                }
                window.addLast(now);
            }
        }
        chain.doFilter(request, response);
    }

    private String clientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
