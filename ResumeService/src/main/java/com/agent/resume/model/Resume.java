package com.agent.resume.model;

import java.time.LocalDateTime;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Data;

@Data
@Document(collection = "resume")
public class Resume {
	@Id
	private String id;
	private String username;
	private String originalFileName;
	private String fileUrl;
	private String parsedText;
	private LocalDateTime uploadedAt= LocalDateTime.now();
}
