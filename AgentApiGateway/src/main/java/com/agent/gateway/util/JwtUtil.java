package com.agent.gateway.util;

import java.nio.charset.StandardCharsets;
import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.stereotype.Component;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Component
public class JwtUtil {
	private static final String SECRET_STRING="aVeryLongSecretKeyThatIsAtLeast64BytesLongForHS512AlgorithmUse1234567890!";
	private static final SecretKey SECRET_KEY=Keys.hmacShaKeyFor(SECRET_STRING.getBytes(StandardCharsets.UTF_8));
	
	public Claims exartAllClaims(String token) {
		return Jwts.parserBuilder()
				.setSigningKey(SECRET_KEY)
				.build()
				.parseClaimsJws(token)
				.getBody();
	}
	public boolean validateToken(String token) {
		Claims claims=exartAllClaims(token);
		return !claims.getExpiration().before(new Date());
	}
	
	public String getEmail(String token) {
		return exartAllClaims(token).getSubject();
	}
	public String getUsername(String token) {
		return (String) exartAllClaims(token).get("username");
	}
	public String getRole(String token) {
		return (String) exartAllClaims(token).get("role");
	}
			
}
