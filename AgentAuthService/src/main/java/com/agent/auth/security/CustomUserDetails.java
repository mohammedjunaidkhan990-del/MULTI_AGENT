package com.agent.auth.security;


import java.util.*;

import org.jspecify.annotations.Nullable;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import com.agent.auth.model.User;

import lombok.AllArgsConstructor;
@AllArgsConstructor
public class CustomUserDetails  implements UserDetails{

	/**
	 * 
	 */
	private static final long serialVersionUID = 1L;
	private User user;
	@Override
	public Collection<? extends GrantedAuthority> getAuthorities() {
		
		String role=user.getRole();
		if(!role.startsWith("ROLE_")) {
			role="ROLE_"+role.toUpperCase();
		}
		return List.of(new SimpleGrantedAuthority(role));
	}

	@Override
	public @Nullable String getPassword() {
		
		return user.getPassword();
	}

	public String getEmail() {
		
		return user.getEmail();
	}
	public User domainUser() {
		return user ;
	}

	@Override
	public String getUsername() {
		return user.getUsername();
	}

}
