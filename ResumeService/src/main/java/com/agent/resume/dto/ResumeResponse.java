package com.agent.resume.dto;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class ResumeResponse {
	private String id;
	private String username;
	private String originalFileName;
	private String fileUrl;
	private String parsedText;
	private LocalDateTime uploadedAt;
	//getUploadedAt
}
