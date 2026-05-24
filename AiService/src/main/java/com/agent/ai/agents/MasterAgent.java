package com.agent.ai.agents;

import dev.langchain4j.model.azure.AzureOpenAiChatModel;
import dev.langchain4j.model.input.Prompt;
import dev.langchain4j.model.input.PromptTemplate;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
@RequiredArgsConstructor
public class MasterAgent {

    private final AzureOpenAiChatModel chatModel;
    private final ResumeAnalyzerAgent resumeAnalyzerAgent;
    private final JobSkillGapAgent jobSkillGapAgent;
    private final SalaryAdvisorAgent salaryAdvisorAgent;

    public String detectIntent(String message) {
        PromptTemplate template = PromptTemplate.from(
            "You are a career coach assistant.\n" +
            "Based on the user message, detect the intent.\n" +
            "Return ONLY one word from: RESUME, SKILL_GAP, INTERVIEW, SALARY, GENERAL\n\n" +
            "User message: {{message}}"
        );

        Prompt prompt = template.apply(Map.of("message", message));
        return chatModel.generate(prompt.text()).trim();
    }

    public String chat(String message, String resumeText) {
        String intent = detectIntent(message);

        return switch (intent) {
            case "RESUME" -> resumeAnalyzerAgent.analyze(resumeText);
            case "SALARY" -> chatModel.generate(message);
            case "GENERAL" -> chatModel.generate(
                "You are a helpful career coach assistant.\n" + message
            );
            default -> chatModel.generate(
                "You are a helpful career coach assistant.\n" + message
            );
        };
    }
}
