
# Multi-Agent AI Career Platform

5 AI agents. 1 goal. Accelerate your career.

---

## Agents

| Agent | What it does |
|-------|-------------|
| Skill Gap Agent | Compares your skills vs job requirements, recommends courses to fill the gap |
| Mock Interviewer | Generates role-specific questions, scores every answer out of 10, gives final performance feedback |
| Salary Advisor | Market salary range based on role, location, experience and skills |
| Master Agent | LLM-based intent detection routes your message to the right specialist |

---

## Microservices Architecture

| Service | Description |
|---------|-------------|
| AgentApiGateway | Spring Cloud Gateway, JWT filter, CORS, role-based route security |
| AgentAuthService | JWT access token + refresh token rotation every 15 min, BCrypt passwords |
| AiService | All agents, LangChain4j PromptTemplates, chat history |
| JobService | Job board with search by title, location, experience, skills |
| AgentEurekaServer | Netflix Eureka service registry and discovery |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Java 17 + Spring Boot 3 |
| AI | LangChain4j + Azure OpenAI (GPT) |
| Gateway | Spring Cloud Gateway (WebFlux) |
| Discovery | Netflix Eureka |
| Database | MongoDB |
| Messaging | OpenFeign (inter-service REST calls) |
| Security | Spring Security + JWT |
| Frontend | React.js + Lucide Icons + Axios |

---

## MongoDB Collections

| Collection | Purpose |
|-----------|---------|
| users | Auth and roles |
| chathistory | All AI interactions per user |
| interviewsession | Questions, answers, feedback, scores |
| jobs | Job listings |
| refreshtokens | Token rotation store |

---

## AI and LangChain4j Highlights

- PromptTemplate engineering — structured prompts with variable injection per agent
- LLM intent classification — Master Agent asks the LLM to classify intent, no hardcoded rules
- Interview state machine — MongoDB stores session state across multiple stateless LLM calls
- Per-agent specialization — focused prompts produce more accurate responses than one generic agent

---

## Security

- JWT validation at Gateway level (not in each service)
- Refresh token rotation — old token revoked, new token issued on every refresh call
- Role-based access — ADMIN vs USER routes enforced at Gateway SecurityConfig
- SessionStorage on frontend — tokens cleared on tab close

---

## How to Run

### Prerequisites
- Java 17
- MongoDB running locally
- Azure OpenAI API Key

### Backend Services (run in this order)

1. Start Eureka Server
   cd AgentEurekaServer
   ./mvnw spring-boot:run

2. Start Auth Service
   cd AgentAuthService
   ./mvnw spring-boot:run

3. Start AI Service
   cd AiService
   ./mvnw spring-boot:run

4. Start Job Service
   cd JobService
   ./mvnw spring-boot:run

5. Start API Gateway
   cd AgentApiGateway
   ./mvnw spring-boot:run

### Configure application.yml

Each service needs application.yml configured:

   spring:
     data:
       mongodb:
         uri: YOUR_MONGODB_URI
   
   azure:
     openai:
       api-key: YOUR_AZURE_OPENAI_API_KEY
       endpoint: YOUR_AZURE_OPENAI_ENDPOINT

### Frontend

   cd agent-frontend
   npm install
   npm start

   Frontend runs at: http://localhost:3000

---

## Screenshots


<img width="1380" height="604" alt="word_media_image1" src="https://github.com/user-attachments/assets/76e33cec-7687-4a65-af36-7bebc4dd1a70" />
<img width="1380" height="597" alt="word_media_image4" src="https://github.com/user-attachments/assets/9bfd86ff-1ba4-4bad-892e-d69082cf2bcd" />
<img width="1378" height="597" alt="word_media_image3" src="https://github.com/user-attachments/assets/b3cd8530-8a88-4973-bba9-1eea0dcc35a8" />
<img width="1380" height="596" alt="word_media_image2" src="https://github.com/user-attachments/assets/7a1bab08-30d8-4da3-8b93-ca4f012cac54" />
<img width="1380" height="599" alt="word_media_image5" src="https://github.com/user-attachments/assets/bed17ced-9bfa-40a6-9b23-f52926379cc1" />
<img width="1378" height="592" alt="word_media_image6" src="https://github.com/user-attachments/assets/74148af5-6093-45b4-87b2-25c7516b706e" />
<img width="1380" height="598" alt="word_media_image7" src="https://github.com/user-attachments/assets/c5673047-ce82-4932-a0a9-e85d408000ac" />
<img width="1381" height="602" alt="word_media_image8" src="https://github.com/user-attachments/assets/2ccf5523-567d-47bb-a5cf-edf6181210cf" />
---

## Connect

LinkedIn: https://www.linkedin.com/in/mohammed-junaid-khan/

---

#Java #SpringBoot #Microservices #LangChain4j #AzureOpenAI #GenerativeAI #MultiAgent #MongoDB #SpringSecurity #React #FullStackDeveloper #SpringCloud #NetflixEureka #CareerTech #AI

