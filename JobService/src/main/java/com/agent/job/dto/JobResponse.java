package com.agent.job.dto;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.*;

@Data
public class JobResponse {
	 private String id;
	    private String title;
	    private String company;
	    private String location;
	    private String experienceLevel;
	    private String salaryRange;
	    private String jobDescription;
	    private List<String> requiredSkills;
	    private String postedBy;
	    private LocalDateTime postedAt;
}
