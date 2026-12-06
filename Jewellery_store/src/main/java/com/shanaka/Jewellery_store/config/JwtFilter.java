package com.shanaka.Jewellery_store.config;


import com.shanaka.Jewellery_store.service.JwtService;
import com.shanaka.Jewellery_store.service.MyUserDetailsService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationContext;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtFilter extends OncePerRequestFilter {

    @Autowired
    private JwtService jwtService;

    @Autowired
    ApplicationContext applicationContext;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {
        String authHeader = request.getHeader("Authorization");
        String token = null;
        String email = null;
        Integer userId = null;
        String role = null;

        try {
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                token = authHeader.substring(7);
                System.out.println(!jwtService.isAccessToken(token));
                if (!jwtService.isAccessToken(token)) {

                    filterChain.doFilter(request, response);
                    return;
                }

                email = jwtService.extractEmail(token);
                userId = jwtService.extractUserId(token);
                role = jwtService.extractUserRole(token);
            }

            System.out.println("Path: " + request.getRequestURI()
                    + " | hasBearer: " + (authHeader != null && authHeader.startsWith("Bearer "))
                    + " | email: " + email
                    + " | roleClaim: " + role
                    + " | auth: " + SecurityContextHolder.getContext().getAuthentication());

            if (email != null && userId != null && role != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                UserDetails userDetails = applicationContext.getBean(MyUserDetailsService.class).loadUserByUsername(email);

                if (jwtService.validateToken(token, userDetails)) {
                    UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                            userDetails,
                            null,
                            userDetails.getAuthorities()
                    );
                    authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(authToken);
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
            System.err.println("JWT Authentication Failed: " + e.getMessage());
        }finally {
            // Always continue the filter chain so permitted routes and controllers execute
            filterChain.doFilter(request, response);
        }
    }
}
