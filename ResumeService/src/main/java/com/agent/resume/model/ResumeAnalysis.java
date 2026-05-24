package com.agent.resume.model;

import java.time.LocalDateTime;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Data;

@Data
@Document(collection = "resumeanalysis")
public class ResumeAnalysis {
		@Id
		private String id;
		private String resumeId;
		private Integer atsScore;
		private String strengths;
		private String weaknesses;
		private String suggestions;
		private LocalDateTime analyzedAt=LocalDateTime.now();
}
