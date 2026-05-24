package com.agent.auth.service;

import java.util.List;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;


import com.agent.auth.dto.TokenResponse;
import com.agent.auth.model.User;
import com.agent.auth.repository.UserRepository;
import com.agent.auth.security.CustomUserDetails;

import lombok.AllArgsConstructor;

@Service
@AllArgsConstructor
public class UserService {
	private final UserRepository userRepository;
	private final RefreshTokenService refreshTokenService;
	private final PasswordEncoder passwordEncoder;
	private final AuthenticationManager authenticationManager;
	private final JWTUtil jwtUtil;
	public User signInUser(User user) {
		userRepository.findByEmail(user.getEmail()).ifPresent(u->{
		throw new IllegalArgumentException("Email already exists " + u.getEmail());
		});
		String role=user.getRole();
		if(!role.startsWith("ROLE_")) {
			role="ROLE_"+role.toUpperCase();
		}
		user.setRole(role);
		user.setPassword(passwordEncoder.encode(user.getPassword()));
		 return userRepository.save(user);
	}
	public TokenResponse loginUser(String email,String password) {
		Authentication authentication=authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, password));
		CustomUserDetails principal= (CustomUserDetails) authentication.getPrincipal();
		String username=principal.getUsername();

        String role = authentication.getAuthorities().stream()
                .findFirst()
                .map(Object::toString)
                .orElse("ROLE_USER");
        String accessToken=jwtUtil.generateToken(email,username,role);
        String refershToken=refreshTokenService.create(email);
	   return	new TokenResponse(accessToken, refershToken);
	}
	public List<User> getUserByRole(String role){
		return userRepository.findUsersByRole(role);
	}
}
