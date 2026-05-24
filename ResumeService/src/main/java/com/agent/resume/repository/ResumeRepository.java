package com.agent.resume.repository;

import java.util.*;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.agent.resume.model.Resume;

public interface ResumeRepository extends MongoRepository<Resume, String> {
		List<Resume> findByUsername(String username);
		Optional<Resume> findTopByUsernameOrderByUploadedAtDesc(String username);
}
