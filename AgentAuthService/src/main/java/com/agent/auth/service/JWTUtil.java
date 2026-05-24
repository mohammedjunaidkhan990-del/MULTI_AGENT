package com.agent.auth.service;

import java.nio.charset.StandardCharsets;
import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.stereotype.Component;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
@Component
public class JWTUtil {
	private static final String SECRET_STRING="aVeryLongSecretKeyThatIsAtLeast64BytesLongForHS512AlgorithmUse1234567890!";
	private static final SecretKey SECRET_KEY=Keys.hmacShaKeyFor(SECRET_STRING.getBytes(StandardCharsets.UTF_8));
	private static final long EXPIRATION_MS=1000* 60 * 60;
	public String generateToken(String email,String username,String role) {
		return Jwts.builder()
				.setSubject(email)
				.claim("role", role)
				.claim("username", username)
				.setIssuedAt(new Date())
				.setExpiration(new Date(System.currentTimeMillis() + EXPIRATION_MS))
				.signWith(SECRET_KEY,SignatureAlgorithm.HS256)
				.compact();
	}
	public Claims getAllClaims(String token) {
		return Jwts.parserBuilder()
				.setSigningKey(SECRET_KEY)
				.build()
				.parseClaimsJws(token)
				.getBody();
	}
	public String getEmail(String token) {
		return getAllClaims(token).getSubject();
	}
	public String getUsername(String token) {
		return (String) getAllClaims(token).get("username");
	}
	public String getRole(String token) {
		return (String) getAllClaims(token).get("role");
	}
}