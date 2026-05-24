package com.agent.auth.model;

import java.time.Instant;

import org.springframework.data.annotation.Id;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RefreshToken {
		@Id
		private String id;
		private String token;
		private String email;
		private Instant expiry;
		private boolean revoked;
		
}	
