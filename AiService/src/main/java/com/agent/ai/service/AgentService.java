package com.agent.ai.service;

import com.agent.ai.agents.*;
import com.agent.ai.client.JobClient;
import com.agent.ai.client.ResumeClient;
import com.agent.ai.dto.*;
import com.agent.ai.model.ChatHistory;
import com.agent.ai.model.InterviewSession;
import com.agent.ai.repository.ChatHistoryRepository;
import com.agent.ai.repository.InterviewSessionRepository;
import com.agent.ai.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AgentService {

    private final MasterAgent masterAgent;
    private final ResumeAnalyzerAgent resumeAnalyzerAgent;
    private final JobSkillGapAgent jobSkillGapAgent;
    private final MockInterviewAgent mockInterviewAgent;
    private final SalaryAdvisorAgent salaryAdvisorAgent;
    private final ResumeClient resumeClient;
    private final JobClient jobClient;
    private final ChatHistoryRepository chatHistoryRepository;
    private final InterviewSessionRepository interviewSessionRepository;
    private final JwtUtil jwtUtil;

    // Master chat - routes to correct agent
    public ChatResponse chat(String authHeader, ChatRequest request) {
        String username = jwtUtil.extractUsername(jwtUtil.extractTokenFromHeader(authHeader));

        // get latest resume text for context
        String resumeData = resumeClient.getLatestResume(authHeader);

        String response = masterAgent.chat(request.getMessage(), resumeData);

        saveChatHistory(username, "MASTER", request.getMessage(), response);

        return buildResponse("MASTER", response);
    }

    // Resume analysis
    public ChatResponse analyzeResume(String authHeader) {
        String username = jwtUtil.extractUsername(jwtUtil.extractTokenFromHeader(authHeader));

        String resumeData = resumeClient.getLatestResume(authHeader);
        String response = resumeAnalyzerAgent.analyze(resumeData);

        saveChatHistory(username, "RESUME", "Analyze my resume", response);

        return buildResponse("RESUME", response);
    }

    // Skill gap analysis
    public ChatResponse analyzeSkillGap(String authHeader, SkillGapRequest request) {
        String username = jwtUtil.extractUsername(jwtUtil.extractTokenFromHeader(authHeader));

        String response = jobSkillGapAgent.analyze(
                request.getUserSkills(),
                request.getRequiredSkills(),
                request.getJobTitle()
        );

        saveChatHistory(username, "SKILL_GAP", "Analyze skill gap for " + request.getJobTitle(), response);

        return buildResponse("SKILL_GAP", response);
    }

    // Start mock interview - generates questions
    public ChatResponse startInterview(String authHeader, InterviewRequest request) {
        String username = jwtUtil.extractUsername(jwtUtil.extractTokenFromHeader(authHeader));

        String questionsText = mockInterviewAgent.generateQuestions(request.getJobRole());

        // parse questions into list
        List<String> questions = List.of(questionsText.split("\n"))
                .stream()
                .filter(q -> !q.isBlank())
                .toList();

        // save session
        InterviewSession session = new InterviewSession();
        session.setUsername(username);
        session.setJobRole(request.getJobRole());
        session.setQuestions(questions);
        session.setAnswers(new ArrayList<>());
        session.setFeedbacks(new ArrayList<>());
        session.setStatus("ONGOING");
        interviewSessionRepository.save(session);

        saveChatHistory(username, "INTERVIEW", "Start interview for " + request.getJobRole(), questionsText);

        ChatResponse response = buildResponse("INTERVIEW", questionsText);
        response.setSessionId(session.getId());
        return response;
    }

    // Submit answer for interview question
    public ChatResponse submitAnswer(String authHeader, InterviewRequest request) {
        String username = jwtUtil.extractUsername(jwtUtil.extractTokenFromHeader(authHeader));

        InterviewSession session = interviewSessionRepository.findByIdAndUsername(request.getSessionId(), username)
                .orElseThrow(() -> new RuntimeException("Session not found"));

        String question = session.getQuestions().get(request.getQuestionIndex());
        String feedback = mockInterviewAgent.evaluateAnswer(question, request.getAnswer(), session.getJobRole());

        session.getAnswers().add(request.getAnswer());
        session.getFeedbacks().add(feedback);

        // check if interview is complete
        if (session.getAnswers().size() == session.getQuestions().size()) {
            int totalScore = session.getFeedbacks().size() * 7; // approximate score
            String finalFeedback = mockInterviewAgent.getFinalFeedback(
                    session.getJobRole(), totalScore, session.getQuestions().size()
            );
            session.setFinalScore(totalScore);
            session.setStatus("COMPLETED");
            interviewSessionRepository.save(session);
            saveChatHistory(username, "INTERVIEW", "Interview completed", finalFeedback);
            return buildResponse("INTERVIEW", "Interview Completed!\n\n" + finalFeedback);
        }

        interviewSessionRepository.save(session);
        saveChatHistory(username, "INTERVIEW", request.getAnswer(), feedback);

        return buildResponse("INTERVIEW", feedback);
    }

    // Salary advice
    public ChatResponse getSalaryAdvice(String authHeader, SalaryRequest request) {
        String username = jwtUtil.extractUsername(jwtUtil.extractTokenFromHeader(authHeader));

        String response = salaryAdvisorAgent.advise(
                request.getJobRole(),
                request.getLocation(),
                request.getExperienceLevel(),
                request.getSkills()
        );

        saveChatHistory(username, "SALARY", "Salary advice for " + request.getJobRole(), response);

        return buildResponse("SALARY", response);
    }

    // Get chat history
    public List<ChatHistory> getChatHistory(String authHeader) {
        String username = jwtUtil.extractUsername(jwtUtil.extractTokenFromHeader(authHeader));
        return chatHistoryRepository.findByUsernameOrderByTimestampDesc(username);
    }

    // Get interview sessions
    public List<InterviewSession> getInterviewSessions(String authHeader) {
        String username = jwtUtil.extractUsername(jwtUtil.extractTokenFromHeader(authHeader));
        return interviewSessionRepository.findByUsernameOrderByCreatedAtDesc(username);
    }

    private void saveChatHistory(String username, String agentType, String message, String response) {
        ChatHistory history = new ChatHistory();
        history.setUsername(username);
        history.setAgentType(agentType);
        history.setUserMessage(message);
        history.setAgentResponse(response);
        history.setTimestamp(LocalDateTime.now());
        chatHistoryRepository.save(history);
    }

    private ChatResponse buildResponse(String agentType, String response) {
        ChatResponse chatResponse = new ChatResponse();
        chatResponse.setAgentType(agentType);
        chatResponse.setResponse(response);
        chatResponse.setTimestamp(LocalDateTime.now().toString());
        return chatResponse;
    }
}
