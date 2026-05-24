package com.agent.auth.service;

import java.time.Instant;
import java.util.Base64;
import java.util.Date;

import org.springframework.stereotype.Service;

import com.agent.auth.model.RefreshToken;
import com.agent.auth.repository.RefershTokenRepository;

import ch.qos.logback.core.subst.Token;
import lombok.AllArgsConstructor;


@Service
@AllArgsConstructor
public class RefreshTokenService {
	private RefershTokenRepository refershTokenRepository;
	private static final long REFERSH_TOKEN_TTL= 15 * 60 * 1000; // 15 minutes in milliseconds
	public String create(String email) {
		RefreshToken refreshToken=new RefreshToken();
		refreshToken.setToken(generate());
		refreshToken.setEmail(email);
		refreshToken.setExpiry(Instant.now().plusMillis(REFERSH_TOKEN_TTL));
		refreshToken.setRevoked(false);
		refershTokenRepository.save(refreshToken);
		return refreshToken.getToken();
	}
	public RefreshToken validate(String token) {
		RefreshToken refreshToken=refershTokenRepository.findByToken(token).orElseThrow(()-> new IllegalArgumentException("Invalid Token"));
		if(refreshToken.isRevoked()|| refreshToken.getExpiry().isBefore(Instant.now())){
			throw new IllegalArgumentException("Token expired or revoked");
		}
		return refreshToken;
	}
	public String generate() {
		byte[] bytes=new byte[64];
		new java.security.SecureRandom().nextBytes(bytes);
		return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
 	}

	public void revoke(String token) {
		refershTokenRepository.findByToken(token).ifPresent(rt -> {
			rt.setRevoked(true);
			refershTokenRepository.save(rt);
		});
	}
}
