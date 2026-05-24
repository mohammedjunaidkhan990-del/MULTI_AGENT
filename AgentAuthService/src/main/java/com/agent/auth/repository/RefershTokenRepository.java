package com.agent.auth.repository;

import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.agent.auth.model.RefreshToken;

@Repository
public interface RefershTokenRepository extends MongoRepository<RefreshToken, String> {
	Optional<RefreshToken> findByToken(String token);
	void deleteByEmail(String email);
}
