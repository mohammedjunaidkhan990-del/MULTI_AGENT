package com.agent.auth.controller;

import org.springframework.http.HttpStatus;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.agent.auth.dto.LoginRequest;
import com.agent.auth.dto.RefershRequest;
import com.agent.auth.dto.TokenResponse;
import com.agent.auth.model.RefreshToken;
import com.agent.auth.model.User;
import com.agent.auth.repository.UserRepository;
import com.agent.auth.service.JWTUtil;
import com.agent.auth.service.RefreshTokenService;
import com.agent.auth.service.UserService;
import java.util.*;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;

@RestController
@AllArgsConstructor
@RequestMapping("/auth")
public class AuthController {
	private final UserService userService;
	private final RefreshTokenService refreshTokenService;
	private final UserRepository userRepository;
	private JWTUtil jwtUtil;
	
	@GetMapping("/test")
	public String test() {
		return "Test from auth";
	}
	
	@PostMapping("/signIn")
	public ResponseEntity<User> signIn(@Valid @RequestBody User user){
		return new ResponseEntity<>(userService.signInUser(user),HttpStatus.OK);
	}
	@PostMapping("/logIn")
	public ResponseEntity<TokenResponse> logIn(@RequestBody LoginRequest request) {
		return new ResponseEntity<>(userService.loginUser(request.getEmail(), request.getPassword()),HttpStatus.OK);
	}
	@GetMapping("/get/{role}")
	public ResponseEntity<List<User>> getusers(@PathVariable String role){
		return new ResponseEntity<>(userService.getUserByRole(role),HttpStatus.OK);
	}
	@PostMapping("/refresh")
	public ResponseEntity<TokenResponse> refersh(@RequestBody RefershRequest refreshRequest){
		RefreshToken rt=refreshTokenService.validate(refreshRequest.getRefershtoken());
		User user=userRepository.findByEmail(rt.getEmail()).orElseThrow(()->new IllegalArgumentException("User not found"));
		// revoke old refresh token
		refreshTokenService.revoke(refreshRequest.getRefershtoken());
		// generate new access token + new refresh token (rotation)
		String newAccessToken=jwtUtil.generateToken(user.getEmail(), user.getUsername(), user.getRole());
		String newRefreshToken=refreshTokenService.create(user.getEmail());
		return new ResponseEntity<>(new TokenResponse(newAccessToken, newRefreshToken),HttpStatus.OK);
	}
}
