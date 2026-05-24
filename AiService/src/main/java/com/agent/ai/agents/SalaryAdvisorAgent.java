package com.agent.ai.agents;

import dev.langchain4j.model.azure.AzureOpenAiChatModel;
import dev.langchain4j.model.input.Prompt;
import dev.langchain4j.model.input.PromptTemplate;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class SalaryAdvisorAgent {

    private final AzureOpenAiChatModel chatModel;

    public String advise(String jobRole, String location, String experienceLevel, List<String> skills) {
        PromptTemplate template = PromptTemplate.from(
            "You are a salary negotiation expert.\n" +
            "Job Role: {{jobRole}}\n" +
            "Location: {{location}}\n" +
            "Experience Level: {{experienceLevel}}\n" +
            "Skills: {{skills}}\n\n" +
            "Provide:\n" +
            "1. Expected Salary Range (in LPA for India)\n" +
            "2. Factors affecting the salary\n" +
            "3. Negotiation tips\n" +
            "4. Skills that can increase salary"
        );

        Prompt prompt = template.apply(Map.of(
                "jobRole", jobRole,
                "location", location,
                "experienceLevel", experienceLevel,
                "skills", String.join(", ", skills)
        ));
        return chatModel.generate(prompt.text());
    }
}
