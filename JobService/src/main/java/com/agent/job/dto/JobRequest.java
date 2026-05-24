package com.agent.job.dto;

import lombok.Data;
import java.util.*;
@Data
public class JobRequest {
	 private String title;
	    private String company;
	    private String location;
	    private String experienceLevel;
	    private String salaryRange;
	    private String jobDescription;
	    private List<String> requiredSkills;
}
