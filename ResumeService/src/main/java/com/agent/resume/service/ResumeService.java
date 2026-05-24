package com.agent.resume.service;

import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.Loader;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.agent.resume.dto.AnalysisResponse;
import com.agent.resume.dto.ResumeResponse;
import com.agent.resume.model.Resume;
import com.agent.resume.model.ResumeAnalysis;
import com.agent.resume.repository.ResumeAnalysisRepository;
import com.agent.resume.repository.ResumeRepository;
import com.agent.resume.util.JwtUtil;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final ResumeAnalysisRepository analysisRepository;
    private final JwtUtil jwtUtil;

    @Value("${file.upload-dir}")
    private String uploadDir;

    public ResumeResponse uploadResume(String authHeader, MultipartFile file) throws IOException {
        String username = jwtUtil.extractUsername(jwtUtil.extractTokenFromHeader(authHeader));
        validateFile(file);

        String fileName = username + "_" + System.currentTimeMillis() + "_" + file.getOriginalFilename();
        Path uploadPath = Paths.get(uploadDir);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }
        Path filePath = uploadPath.resolve(fileName);
        Files.copy(file.getInputStream(), filePath);

        String parsedText = extractText(file);

        Resume resume = new Resume();
        resume.setUsername(username);
        resume.setOriginalFileName(file.getOriginalFilename());
        resume.setFileUrl(filePath.toString());
        resume.setParsedText(parsedText);
        resumeRepository.save(resume);

        return mapToResponse(resume);
    }

    public ResumeResponse getLatestResume(String authHeader) {
        String username = jwtUtil.extractUsername(jwtUtil.extractTokenFromHeader(authHeader));
        Resume resume = resumeRepository.findTopByUsernameOrderByUploadedAtDesc(username)
                .orElseThrow(() -> new RuntimeException("No resume found for user: " + username));
        return mapToResponse(resume);
    }

    public List<ResumeResponse> getResumeHistory(String authHeader) {
        String username = jwtUtil.extractUsername(jwtUtil.extractTokenFromHeader(authHeader));
        return resumeRepository.findByUsername(username)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public void deleteResume(String resumeId) {
        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new RuntimeException("Resume not found: " + resumeId));
        new File(resume.getFileUrl()).delete();
        resumeRepository.deleteById(resumeId);
    }

    public AnalysisResponse getAnalysis(String authHeader) {
        String username = jwtUtil.extractUsername(jwtUtil.extractTokenFromHeader(authHeader));

        // return null-safe empty response if no resume or analysis exists yet
        Resume resume = resumeRepository.findTopByUsernameOrderByUploadedAtDesc(username)
                .orElse(null);
        if (resume == null) return new AnalysisResponse();

        ResumeAnalysis analysis = analysisRepository.findByResumeId(resume.getId())
                .orElse(null);
        if (analysis == null) return new AnalysisResponse();

        return mapToAnalysisResponse(analysis);
    }

    public AnalysisResponse saveAnalysis(String authHeader, AnalysisResponse request) {
        String username = jwtUtil.extractUsername(jwtUtil.extractTokenFromHeader(authHeader));

        Resume resume = resumeRepository.findTopByUsernameOrderByUploadedAtDesc(username)
                .orElseThrow(() -> new RuntimeException("No resume found for user: " + username));

        // upsert — update existing analysis for this resume if it exists
        ResumeAnalysis analysis = analysisRepository.findByResumeId(resume.getId())
                .orElse(new ResumeAnalysis());

        analysis.setResumeId(resume.getId());
        analysis.setAtsScore(request.getAtsScore());
        analysis.setStrengths(request.getStrengths());
        analysis.setWeaknesses(request.getWeaknesses());
        analysis.setSuggestions(request.getSuggestions());
        analysis.setAnalyzedAt(java.time.LocalDateTime.now());
        analysisRepository.save(analysis);

        return mapToAnalysisResponse(analysis);
    }

    private String extractText(MultipartFile file) throws IOException {
        String fileName = file.getOriginalFilename();
        if (fileName != null && fileName.endsWith(".pdf")) {
            try (PDDocument doc = Loader.loadPDF(file.getBytes())) {  // ✅ fixed
                return new PDFTextStripper().getText(doc);
            }
        } else if (fileName != null && fileName.endsWith(".docx")) {
            try (XWPFDocument doc = new XWPFDocument(file.getInputStream())) {
                return doc.getParagraphs().stream()
                        .map(XWPFParagraph::getText)
                        .collect(Collectors.joining("\n"));
            }
        }
        throw new RuntimeException("Unsupported file type");
    }


    private void validateFile(MultipartFile file) {
        String fileName = file.getOriginalFilename();
        if (fileName == null || (!fileName.endsWith(".pdf") && !fileName.endsWith(".docx"))) {
            throw new RuntimeException("Only PDF and DOCX files are allowed");
        }
        if (file.getSize() > 10 * 1024 * 1024) {
            throw new RuntimeException("File size exceeds 10MB limit");
        }
    }

    private ResumeResponse mapToResponse(Resume resume) {
        ResumeResponse response = new ResumeResponse();
        response.setId(resume.getId());
        response.setUsername(resume.getUsername());
        response.setOriginalFileName(resume.getOriginalFileName());
        response.setFileUrl(resume.getFileUrl());
        response.setParsedText(resume.getParsedText());
        response.setUploadedAt(resume.getUploadedAt());
        return response;
    }

    private AnalysisResponse mapToAnalysisResponse(ResumeAnalysis analysis) {
        AnalysisResponse response = new AnalysisResponse();
        response.setId(analysis.getId());
        response.setResumeId(analysis.getResumeId());
        response.setAtsScore(analysis.getAtsScore());
        response.setStrengths(analysis.getStrengths());
        response.setWeaknesses(analysis.getWeaknesses());
        response.setSuggestions(analysis.getSuggestions());
        response.setAnalyzedAt(analysis.getAnalyzedAt());
        return response;
    }
}
