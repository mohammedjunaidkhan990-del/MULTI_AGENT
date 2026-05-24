package com.agent.auth.security;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.agent.auth.repository.UserRepository;

import lombok.AllArgsConstructor;
@Service
@AllArgsConstructor

public class CustomUserDetailsService implements UserDetailsService {
	private UserRepository userRepository;
	@Override
	public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
		
		return userRepository.findByEmail(email).map(CustomUserDetails::new)
				.orElseThrow(()->  new UsernameNotFoundException("User Not Found With Email "+ email));
	}

}
