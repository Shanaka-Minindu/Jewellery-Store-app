package com.shanaka.Jewellery_store.service;

import com.shanaka.Jewellery_store.model.Role;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

@Service
public class JwtService {
    @Value("${jwt.secret}")
    private String securityKey;

    public String generateToken(Integer id, String email, Role role){
        Map<String, Object> claims = new HashMap<>();

        claims.put("role",role.name());
        claims.put("userId",id);
        claims.put("tokenType", "ACCESS");

        return Jwts.builder()
                .setClaims(claims)
                .setSubject(email)
                .setIssuedAt(new Date(System.currentTimeMillis()))
                .setExpiration(new Date(System.currentTimeMillis() + 1000L * 60 * 60)) // 1 hour
                .signWith(getKey(), SignatureAlgorithm.HS256).compact();

    }

    private Key getKey(){
        byte[] keyBytes = Decoders.BASE64.decode(securityKey);
        return Keys.hmacShaKeyFor(keyBytes);
    }


    public String generateRefreshToken(Integer id, String userName, Role role) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", id);
        claims.put("role", role.name());
        claims.put("tokenType", "REFRESH");

        long now = System.currentTimeMillis();
        long sixMonthsMs = 1000L * 60 * 60 * 24 * 180;

        return Jwts.builder()
                .setClaims(claims)
                .setSubject(userName)
                .setIssuedAt(new Date(now))
                .setExpiration(new Date(now + sixMonthsMs))
                .signWith(getKey(), SignatureAlgorithm.HS256).compact();
    }

    public boolean isAccessToken(String token) {
        try {
            Claims claims = extractAllClaims(token);
            return "ACCESS".equals(claims.get("tokenType"));
        } catch (Exception e) {
            System.err.println("isAccessToken failed: " + e.getClass().getSimpleName() + " - " + e.getMessage());
            return false;
        }
    }

    public boolean isRefreshToken(String token) {
        try {
            Claims claims = extractAllClaims(token);
            return "REFRESH".equals(claims.get("tokenType"));
        } catch (Exception e) {
            return false;
        }
    }

    private Claims extractAllClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(getKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    public String extractEmail(String token) {
        return extractClaim(token,Claims::getSubject);
    }

    // Extract User ID from claims
    public Integer extractUserId(String token) {
        Claims claims = extractAllClaims(token);
        Number userIdNum = (Number) claims.get("userId");
        return userIdNum != null ? userIdNum.intValue() : null;
    }

    // Extract Role from claims
    public String extractUserRole(String token) {
        Claims claims = extractAllClaims(token);
        return claims.get("role", String.class);
    }

    private <T> T extractClaim(String token, Function<Claims,T> claimResolver){
        final Claims claims = extractAllClaims(token);
        return claimResolver.apply(claims);
    }
    public boolean validateToken(String token, UserDetails userDetails) {
        final String userName = extractEmail(token);
        return (userName.equals(userDetails.getUsername()) && !isTokenExpired(token));
    }

    private boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }

    public Date extractIssuedAt(String token) {
        return extractClaim(token, Claims::getIssuedAt);
    }

    private Date extractExpiration(String token) {
        return extractClaim(token,Claims::getExpiration);
    }

}
