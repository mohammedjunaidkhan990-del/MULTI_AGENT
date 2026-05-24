package com.agent.job.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.*;
@Data
@Document(collection = "job")
public class Job {
	 @Id
	    private String id;

	    private String title;
	    private String company;
	    private String location;
	    private String experienceLevel;   // fresher, junior, mid, senior
	    private String salaryRange;
	    private String jobDescription;
	    private List<String> requiredSkills;
	    private String postedBy;          // username from JWT (admin)
	    private LocalDateTime postedAt = LocalDateTime.now();
}
