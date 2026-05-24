package com.agent.auth.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Document(collection  = "user")
public class User {	
		@Id
		private String userId;
		@Indexed(unique = true,name = "email")
		private String email;
		private String username;
		private String phoneNumber;
		private String password;
		private String role;
}
