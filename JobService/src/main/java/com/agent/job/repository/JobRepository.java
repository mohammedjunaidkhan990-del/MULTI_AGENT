package com.agent.job.repository;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.agent.job.model.Job;
import java.util.*;
public interface JobRepository extends MongoRepository<Job, String> {
	List<Job> findByTitleContainingIgnoreCase(String title);
    List<Job> findByLocationContainingIgnoreCase(String location);
    List<Job> findByRequiredSkillsIn(List<String> skills);
    List<Job> findByExperienceLevel(String experienceLevel);
}
