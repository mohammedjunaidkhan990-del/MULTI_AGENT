package com.agent.ai.repository;

import com.agent.ai.model.InterviewSession;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface InterviewSessionRepository extends MongoRepository<InterviewSession, String> {
    List<InterviewSession> findByUsernameOrderByCreatedAtDesc(String username);
    Optional<InterviewSession> findByIdAndUsername(String id, String username);
    Optional<InterviewSession> findTopByUsernameAndStatusOrderByCreatedAtDesc(String username, String status);
}
