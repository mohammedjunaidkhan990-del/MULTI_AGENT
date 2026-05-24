package com.agent.ai.agents;

import dev.langchain4j.model.azure.AzureOpenAiChatModel;
import dev.langchain4j.model.input.Prompt;
import dev.langchain4j.model.input.PromptTemplate;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
@RequiredArgsConstructor
public class ResumeAnalyzerAgent {

    private final AzureOpenAiChatModel chatModel;

    public String analyze(String parsedText) {
        PromptTemplate template = PromptTemplate.from(
            "You are an expert resume reviewer and ATS specialist.\n" +
            "Analyze the following resume and provide:\n" +
            "1. ATS Score (out of 100)\n" +
            "2. Strengths (bullet points)\n" +
            "3. Weaknesses (bullet points)\n" +
            "4. Suggestions to improve (bullet points)\n\n" +
            "Resume:\n{{parsedText}}"
        );

        Prompt prompt = template.apply(Map.of("parsedText", parsedText));
        return chatModel.generate(prompt.text());
    }
}
