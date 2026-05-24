package com.agent.resume.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.*;
import com.agent.resume.model.ResumeAnalysis;

public interface ResumeAnalysisRepository extends MongoRepository<ResumeAnalysis, String> {
	 Optional<ResumeAnalysis> findByResumeId(String resumeId);
}
