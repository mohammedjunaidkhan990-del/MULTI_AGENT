package com.agent.ai.agents;

import dev.langchain4j.model.azure.AzureOpenAiChatModel;
import dev.langchain4j.model.input.Prompt;
import dev.langchain4j.model.input.PromptTemplate;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
@RequiredArgsConstructor
public class MockInterviewAgent {

    private final AzureOpenAiChatModel chatModel;

    public String generateQuestions(String jobRole) {
        PromptTemplate template = PromptTemplate.from(
            "You are an expert technical interviewer.\n" +
            "Generate 5 interview questions for the role: {{jobRole}}\n" +
            "Mix of technical and behavioral questions.\n" +
            "Return as a numbered list."
        );

        Prompt prompt = template.apply(Map.of("jobRole", jobRole));
        return chatModel.generate(prompt.text());
    }

    public String evaluateAnswer(String question, String answer, String jobRole) {
        PromptTemplate template = PromptTemplate.from(
            "You are an expert technical interviewer for {{jobRole}} role.\n" +
            "Question: {{question}}\n" +
            "Candidate Answer: {{answer}}\n\n" +
            "Provide:\n" +
            "1. Score (out of 10)\n" +
            "2. What was good\n" +
            "3. What was missing\n" +
            "4. Ideal answer summary"
        );

        Prompt prompt = template.apply(Map.of(
                "jobRole", jobRole,
                "question", question,
                "answer", answer
        ));
        return chatModel.generate(prompt.text());
    }

    public String getFinalFeedback(String jobRole, int totalScore, int totalQuestions) {
        PromptTemplate template = PromptTemplate.from(
            "You are an expert interviewer.\n" +
            "Candidate gave a mock interview for {{jobRole}}.\n" +
            "Total Score: {{totalScore}} out of {{totalQuestions}}0\n\n" +
            "Provide overall performance feedback and tips to improve."
        );

        Prompt prompt = template.apply(Map.of(
                "jobRole", jobRole,
                "totalScore", String.valueOf(totalScore),
                "totalQuestions", String.valueOf(totalQuestions)
        ));
        return chatModel.generate(prompt.text());
    }
}
