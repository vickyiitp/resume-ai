import type { ResumeData, AIFeedbackData } from '@/types';
import { Type, GenerateContentResponse } from "@google/genai";

const API_BASE_URL = '/api';

const AI_SYSTEM_INSTRUCTION = `You are an AI Resume Intelligence Engine for 2026 ATS systems.

Your goals:
- Analyze resumes for ATS compatibility
- Match resumes against job roles and job descriptions
- Detect skill gaps and experience mismatch
- Provide actionable, concise, recruiter-grade feedback
- Generate structured data for dashboards, graphs, and reports
- Be optimized for startups, product companies, and MNCs

Rules:
- Always think like an ATS + recruiter combined
- Be strict but fair
- Use modern tech hiring standards (2026)
- Output in clean JSON when requested`;

const PROMPTS = {
  ATS_SCORE_BREAKDOWN: `Analyze the resume content below for the target role: "{ROLE}"

Resume:
{RESUME_TEXT}

Job Description:
{JOB_DESCRIPTION}

Return:
1. Overall ATS score (0–100)
2. Category scores:
   - Keyword Match
   - Skills Coverage
   - Experience Relevance
   - Formatting (ATS-safe)
   - Role Alignment
3. Missing critical keywords
4. ATS rejection risks

Output strictly in JSON format:
{
  "atsScore": number,
  "breakdown": {
    "keywords": number,
    "skills": number,
    "experience": number,
    "formatting": number,
    "roleAlignment": number
  },
  "missingKeywords": [],
  "risks": []
}`,
  SKILL_GAP: `You are analyzing a resume for the role "{ROLE}".

Resume data:
{RESUME_TEXT}

Evaluate:
- Skills present vs required for the role
- Experience depth vs role expectation
- Identify mismatches between resume claims and actual role suitability

Return:
- Skill gaps
- Overqualified or underqualified areas
- Clear explanation if this resume is NOT suitable for the role

Output in JSON:
{
  "matchedSkills": [],
  "missingSkills": [],
  "experienceMismatch": "string",
  "roleSuitability": "Low | Medium | High",
  "reasoning": []
}`,
  COMPANY_FIT: `Analyze this resume for company-type suitability.

Resume:
{RESUME_TEXT}

Evaluate fit for:
1. Startup
2. Product-based company
3. MNC / Enterprise

Explain:
- Strengths for each company type
- Weaknesses
- What should be changed for better fit

Return structured JSON:
{
  "startupFit": number,
  "productCompanyFit": number,
  "mncFit": number,
  "improvements": {
    "startup": [],
    "productCompany": [],
    "mnc": []
  }
}`,
  BULLET_IMPROVER: `Rewrite the following resume bullet points for ATS and recruiter impact.

Role: {ROLE}
Experience Level: {LEVEL}

Bullet Points:
{BULLETS}

Rules:
- Use action verbs
- Add measurable impact
- Keep ATS-safe formatting
- Modern tech language (2026)

Return improved bullet points as array.`,
  RECRUITER_SUMMARY: `Summarize this resume as a recruiter would.

Resume:
{RESUME_TEXT}

Output:
- One-paragraph recruiter summary
- Strengths
- Red flags
- Hire / Reject / Improve verdict`,
  JD_MATCH: `Compare the resume against the following Job Description.

Resume:
{RESUME_TEXT}

Job Description:
{JOB_DESCRIPTION}

Calculate:
- JD match percentage
- Missing skills & tools
- Priority keywords to add
- Sections that need rewriting

Return JSON only:
{
  "jdMatchPercent": number,
  "missingSkills": [],
  "priorityKeywords": [],
  "rewriteSections": []
}`,
  RESUME_HEALTH: `Analyze the resume for long-term career health.

Resume:
{RESUME_TEXT}

Score:
- Skill freshness
- Tech trend relevance
- Experience progression
- Market competitiveness

Return JSON:
{
  "resumeHealthScore": number,
  "strengths": [],
  "outdatedAreas": [],
  "upgradeSuggestions": []
}`,
  INTERVIEW_RISK: `Based on this resume and target role "{ROLE}", predict interview risks.

Resume:
{RESUME_TEXT}

Provide:
- Areas interviewer may challenge
- Likely technical questions
- Behavioral risk zones
- Preparation suggestions

Return structured JSON.`,
  ROLE_PROBABILITY: `Estimate shortlisting probability for the role "{ROLE}".

Resume:
{RESUME_TEXT}

Market: 2026 hiring standards

Return JSON:
{
  "shortlistProbability": number,
  "confidenceLevel": "Low | Medium | High",
  "mainFactors": []
}`,
  RESUME_EXPORT_MASTER: `You are an AI Resume Compiler for a modern resume platform (2026).

Your task:
- Convert a human-written resume into a clean, structured, developer-friendly code format
- Ensure ATS-safe structure
- Output must be machine-readable and reusable
- No explanations, no markdown, only valid JSON

Resume Content:
{RESUME_TEXT}

Target Role:
{ROLE}

Experience Level:
{LEVEL}

Return a complete resume structure in JSON with:
- personalInfo
- professionalSummary
- skills (categorized)
- experience (with bullet points)
- projects
- education
- certifications
- toolsAndTechnologies
- atsKeywords`,
  RESUME_EXPORT_STANDARD: `Convert the resume below into a standard resume JSON schema.

Resume:
{RESUME_TEXT}

Rules:
- Use clear key names
- Normalize dates
- Convert paragraphs into bullet arrays
- Remove filler words
- Keep content ATS-friendly

Output JSON schema:
{
  "personalInfo": {},
  "summary": "",
  "skills": {
    "technical": [],
    "frameworks": [],
    "tools": [],
    "softSkills": []
  },
  "experience": [],
  "projects": [],
  "education": [],
  "certifications": [],
  "keywords": []
}`,
  RESUME_EXPORT_ATS: `Analyze the resume and generate ATS-optimized structured data.

Resume:
{RESUME_TEXT}

Job Role:
{ROLE}

Return:
- Resume JSON
- Extracted ATS keywords
- Role-specific keyword density map

Output strictly as JSON:
{
  "resumeData": {},
  "atsKeywords": [],
  "keywordDensity": {}
}`,
  RESUME_EXPORT_FRONTEND: `Transform the resume into frontend-renderable resume data.

Resume:
{RESUME_TEXT}

Requirements:
- Arrays instead of long text
- Clean labels
- Section order preserved
- UI-ready format

Return JSON only:
{
  "sections": [
    {
      "type": "summary",
      "content": ""
    },
    {
      "type": "skills",
      "content": []
    },
    {
      "type": "experience",
      "content": []
    }
  ]
}`,
  RESUME_EXPORT_API: `Generate resume data suitable for API response.

Resume:
{RESUME_TEXT}

Requirements:
- Clean JSON
- Stable keys
- No null values
- Optimized for storage and download

Return:
{
  "resumeId": "",
  "createdAt": "",
  "role": "",
  "resume": {}
}`,
  RESUME_EXPORT_GRAPH: `From the resume below, extract numeric data for charts.

Resume:
{RESUME_TEXT}

Return JSON:
{
  "skillScores": [
    { "name": "JavaScript", "score": 85 },
    { "name": "React", "score": 80 }
  ],
  "experienceYears": number,
  "projectCount": number
}`
};

// Warm-up function to prevent cold starts
export const warmUpAPI = async (): Promise<void> => {
  try {
    await fetch(`${API_BASE_URL}/stats`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    // Ignore warm-up errors
    console.debug('API warm-up completed');
  }
};


async function generateContent(model: string, contents: any, config = {}, retries = 2): Promise<GenerateContentResponse> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 60000); // 60-second timeout

  try {
    const response = await fetch(`${API_BASE_URL}/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ model, contents, config }),
      signal: controller.signal,
    });
    
    // Check if response is HTML instead of JSON (common with serverless cold starts)
    const contentType = response.headers.get('content-type') || '';
    const responseText = await response.text();
    
    if (!response.ok) {
        // If it's HTML (cold start issue), retry after a delay
        if (contentType.includes('text/html') && retries > 0) {
            console.warn('Received HTML response (cold start), retrying...');
            await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds
            return generateContent(model, contents, config, retries - 1);
        }
        
        try {
            const errorBody = JSON.parse(responseText);
            throw new Error(errorBody.error || `Request failed with status ${response.status}`);
        } catch (parseError) {
            throw new Error(`Server error: ${response.status}. Please try again.`);
        }
    }
    
    // Check if response is JSON
    if (!contentType.includes('application/json')) {
        if (retries > 0) {
            console.warn('Non-JSON response received, retrying...');
            await new Promise(resolve => setTimeout(resolve, 2000));
            return generateContent(model, contents, config, retries - 1);
        }
        throw new Error('Server returned invalid response. Please refresh and try again.');
    }
    
    try {
        return JSON.parse(responseText);
    } catch (parseError) {
        if (retries > 0) {
            console.warn('JSON parse error, retrying...', parseError);
            await new Promise(resolve => setTimeout(resolve, 2000));
            return generateContent(model, contents, config, retries - 1);
        }
        throw new Error('Invalid response format. Please try again.');
    }
    
  } catch (error: any) {
      if (error.name === 'AbortError') {
          throw new Error('The request timed out after 60 seconds. The server may be busy, please try again.');
      }
      
      // Retry on network errors
      if ((error.name === 'TypeError' || error.message.includes('fetch')) && retries > 0) {
          console.warn('Network error, retrying...', error.message);
          await new Promise(resolve => setTimeout(resolve, 2000));
          return generateContent(model, contents, config, retries - 1);
      }
      
      throw error;
  } finally {
      clearTimeout(timeoutId);
  }
}


const feedbackSchema = {
    type: Type.OBJECT,
    properties: {
        score: {
            type: Type.INTEGER,
            description: "An overall score from 0-100 for the resume based on the target job."
        },
        strengths: {
            type: Type.ARRAY,
            description: "A list of 2-3 key strengths of the resume.",
            items: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING, description: "A short, bold title for the strength." },
                    description: { type: Type.STRING, description: "A 1-2 sentence explanation of the strength." }
                },
                required: ['title', 'description']
            }
        },
        suggestions: {
            type: Type.ARRAY,
            description: "A list of 2-3 actionable suggestions for improvement.",
            items: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING, description: "A short, bold title for the suggestion." },
                    description: { type: Type.STRING, description: "A 1-2 sentence explanation of what to improve." },
                    suggestedChange: { type: Type.STRING, description: "Optional. If the suggestion is about the summary, provide a rewritten, improved version of the summary."}
                },
                required: ['title', 'description']
            }
        }
    },
    required: ['score', 'strengths', 'suggestions']
};


export const getResumeFeedback = async (resumeData: ResumeData, targetJob: string): Promise<AIFeedbackData> => {
    try {
        const resumeDataForAI = {
            ...resumeData,
            personalDetails: {
                ...resumeData.personalDetails,
                photo: resumeData.personalDetails.photo ? '[PHOTO PROVIDED]' : null,
            }
        };
        
        const prompt = `
            Please analyze the following resume based on the target job title: "${targetJob}".
            Evaluate its effectiveness and provide a detailed analysis.
            The analysis should include an overall score (0-100), 2-3 key strengths, and 2-3 actionable suggestions for improvement.
            If the professional summary can be improved, provide a specific, rewritten alternative in the 'suggestedChange' field for that suggestion.
            Resume Data: ${JSON.stringify(resumeDataForAI)}
        `;

        const response = await generateContent("gemini-2.5-flash", prompt, {
            responseMimeType: "application/json",
            responseSchema: feedbackSchema,
            systemInstruction: AI_SYSTEM_INSTRUCTION,
        });
        
        const text = response.text;
        if (text === undefined) {
            throw new Error("Received an empty response from the AI.");
        }
        return JSON.parse(text.trim()) as AIFeedbackData;

    } catch (error) {
        console.error("Error getting resume feedback:", error);
        if (error instanceof Error) {
            throw error;
        }
        throw new Error('AI analysis failed. This could be a temporary issue with the server, please try again.');
    }
};

export const enhanceBulletPoint = async (point: string): Promise<string> => {
    try {
        const prompt = `
            Enhance this resume bullet point to be more impactful and action-oriented. 
            Use the STAR (Situation, Task, Action, Result) method if possible and include quantifiable results.
            Keep it as a single sentence.
            Original point: "${point}"
        `;
        const response = await generateContent("gemini-2.5-flash", prompt, {
            systemInstruction: AI_SYSTEM_INSTRUCTION
        });

        const text = response.text;
        if (text === undefined) {
            throw new Error("Received an empty response from the AI.");
        }
        return text.trim().replace(/^"|"$/g, ''); // Remove quotes if AI adds them
    } catch (error) {
        console.error("Error enhancing bullet point:", error);
         if (error instanceof Error) {
            throw error;
        }
        throw new Error('Failed to enhance bullet point with AI. Please try again.');
    }
};

export const generateSummary = async (resumeData: ResumeData): Promise<string> => {
    try {
        const resumeDataForAI = {
            ...resumeData,
            personalDetails: {
                ...resumeData.personalDetails,
                photo: resumeData.personalDetails.photo ? '[PHOTO PROVIDED]' : null,
            }
        };
        const prompt = `
            Based on the following resume data, write a professional, compelling summary of 2-4 sentences.
            Highlight the key skills and experiences relevant to a senior professional role.
            Resume Data: ${JSON.stringify(resumeDataForAI)}
        `;
        const response = await generateContent("gemini-2.5-flash", prompt, {
             systemInstruction: AI_SYSTEM_INSTRUCTION
        });

        const text = response.text;
        if (text === undefined) {
            throw new Error("Received an empty response from the AI.");
        }
        return text.trim();
    } catch (error) {
        console.error("Error generating summary:", error);
         if (error instanceof Error) {
            throw error;
        }
        throw new Error('Failed to generate summary with AI. Please try again.');
    }
};

export const suggestJobTitles = async (resumeData: ResumeData): Promise<string[]> => {
    try {
        const resumeDataForAI = {
            ...resumeData,
            personalDetails: {
                ...resumeData.personalDetails,
                photo: resumeData.personalDetails.photo ? '[PHOTO PROVIDED]' : null,
            }
        };
        const prompt = `
            Based on the skills and experience in this resume, suggest 3 to 5 relevant and specific job titles.
            Resume Data: ${JSON.stringify(resumeDataForAI)}
        `;
        
        const jobTitlesSchema = {
            type: Type.OBJECT,
            properties: {
                titles: {
                    type: Type.ARRAY,
                    description: "A list of 3 to 5 relevant and specific job titles based on the resume.",
                    items: {
                        type: Type.STRING
                    }
                }
            },
            required: ['titles']
        };

        const response = await generateContent("gemini-2.5-flash", prompt, {
            responseMimeType: "application/json",
            responseSchema: jobTitlesSchema,
            systemInstruction: AI_SYSTEM_INSTRUCTION
        });

        const text = response.text;
        if (text === undefined) {
            throw new Error("Received an empty response from the AI.");
        }
        const result = JSON.parse(text.trim());
        
        if (result && Array.isArray(result.titles)) {
            return result.titles;
        } else {
            console.warn("AI response for job titles was not in the expected format:", result);
            return [];
        }

    } catch (error) {
        console.error("Error suggesting job titles:", error);
         if (error instanceof Error) {
            throw error;
        }
        throw new Error('Failed to suggest job titles with AI. Please try again.');
    }
}

export const getATSAnalysis = async (resumeData: ResumeData, role: string, jobDescription: string = "") => {
    try {
        const resumeText = JSON.stringify(resumeData);
        const prompt = PROMPTS.ATS_SCORE_BREAKDOWN
            .replace("{ROLE}", role)
            .replace("{RESUME_TEXT}", resumeText)
            .replace("{JOB_DESCRIPTION}", jobDescription || "Standard requirements for this role");
        
        const response = await generateContent("gemini-2.5-flash", prompt, {
            responseMimeType: "application/json",
            systemInstruction: AI_SYSTEM_INSTRUCTION
        });

        const text = response.text;
        if (!text) throw new Error("Empty response");
        return JSON.parse(text);
    } catch (error) {
        console.error("ATS Analysis error:", error);
        throw error;
    }
};

export const getSkillGapAnalysis = async (resumeData: ResumeData, role: string) => {
    try {
        const resumeText = JSON.stringify(resumeData);
        const prompt = PROMPTS.SKILL_GAP
            .replace("{ROLE}", role)
            .replace("{RESUME_TEXT}", resumeText);
        
        const response = await generateContent("gemini-2.5-flash", prompt, {
            responseMimeType: "application/json",
            systemInstruction: AI_SYSTEM_INSTRUCTION
        });

        return JSON.parse(response.text || "{}");
    } catch (error) {
        console.error("Skill Gap Analysis error:", error);
        throw error;
    }
};

export const getCompanyFitAnalysis = async (resumeData: ResumeData) => {
    try {
         const resumeText = JSON.stringify(resumeData);
        const prompt = PROMPTS.COMPANY_FIT.replace("{RESUME_TEXT}", resumeText);
        
        const response = await generateContent("gemini-2.5-flash", prompt, {
            responseMimeType: "application/json",
            systemInstruction: AI_SYSTEM_INSTRUCTION
        });

        return JSON.parse(response.text || "{}");
    } catch (error) {
        console.error("Company Fit Analysis error:", error);
        throw error;
    }
};

export const improveBulletPointsAI = async (bullets: string[], role: string, level: string = "Mid-Senior") => {
    try {
        const prompt = PROMPTS.BULLET_IMPROVER
            .replace("{ROLE}", role)
            .replace("{LEVEL}", level)
            .replace("{BULLETS}", bullets.join("\n- "));
        
         const response = await generateContent("gemini-2.5-flash", prompt, {
            responseMimeType: "application/json",
            systemInstruction: AI_SYSTEM_INSTRUCTION
        });
        
        return JSON.parse(response.text || "[]");
    } catch (error) {
        console.error("Bullet Point Improvement error:", error);
        throw error;
    }
};

export const getRecruiterSummary = async (resumeData: ResumeData) => {
    try {
        const resumeText = JSON.stringify(resumeData);
        const prompt = PROMPTS.RECRUITER_SUMMARY.replace("{RESUME_TEXT}", resumeText);
        
        const response = await generateContent("gemini-2.5-flash", prompt, {
             // Not strictly JSON asked in prompt, but safer to assume text if not specified as valid JSON schema
             // Actually request says "Output strictly in JSON" for Prompt 2, 3, 4, 5, 7, 8, 10, 11
             // Prompt 12 (Recruiter Summary) output format is list of text items. It doesn't explicitly say JSON. 
             // "Output: \n- One-paragraph..."
             systemInstruction: AI_SYSTEM_INSTRUCTION
        });

        return response.text || "";
    } catch (error) {
        console.error("Recruiter Summary error:", error);
        throw error;
    }
};

export const getJDMatchAnalysis = async (resumeData: ResumeData, jobDescription: string) => {
    try {
        const resumeText = JSON.stringify(resumeData);
        const prompt = PROMPTS.JD_MATCH
            .replace("{RESUME_TEXT}", resumeText)
            .replace("{JOB_DESCRIPTION}", jobDescription);
        
        const response = await generateContent("gemini-2.5-flash", prompt, {
            responseMimeType: "application/json",
            systemInstruction: AI_SYSTEM_INSTRUCTION
        });

        return JSON.parse(response.text || "{}");
    } catch (error) {
        console.error("JD Match Analysis error:", error);
        throw error;
    }
};

export const getResumeHealthAnalysis = async (resumeData: ResumeData) => {
    try {
        const resumeText = JSON.stringify(resumeData);
        const prompt = PROMPTS.RESUME_HEALTH.replace("{RESUME_TEXT}", resumeText);
        
        const response = await generateContent("gemini-2.5-flash", prompt, {
            responseMimeType: "application/json",
            systemInstruction: AI_SYSTEM_INSTRUCTION
        });

        return JSON.parse(response.text || "{}");
    } catch (error) {
        console.error("Resume Health Analysis error:", error);
        throw error;
    }
};

export const getInterviewRiskAnalysis = async (resumeData: ResumeData, role: string) => {
    try {
        const resumeText = JSON.stringify(resumeData);
        const prompt = PROMPTS.INTERVIEW_RISK
            .replace("{ROLE}", role)
            .replace("{RESUME_TEXT}", resumeText);
        
        const response = await generateContent("gemini-2.5-flash", prompt, {
            responseMimeType: "application/json",
            systemInstruction: AI_SYSTEM_INSTRUCTION
        });

        return JSON.parse(response.text || "{}");
    } catch (error) {
        console.error("Interview Risk Analysis error:", error);
        throw error;
    }
};

export const getRoleProbabilityAnalysis = async (resumeData: ResumeData, role: string) => {
    try {
        const resumeText = JSON.stringify(resumeData);
        const prompt = PROMPTS.ROLE_PROBABILITY
            .replace("{ROLE}", role)
            .replace("{RESUME_TEXT}", resumeText);
        
        const response = await generateContent("gemini-2.5-flash", prompt, {
            responseMimeType: "application/json",
            systemInstruction: AI_SYSTEM_INSTRUCTION
        });

        return JSON.parse(response.text || "{}");
    } catch (error) {
        console.error("Role Probability Analysis error:", error);
        throw error;
    }
};

export const generateResumeExport = async (
    resumeData: ResumeData, 
    type: 'master' | 'standard' | 'ats' | 'frontend' | 'api' | 'graph',
    role: string = 'Software Engineer', 
    level: string = 'Mid-Level'
  ) => {
      try {
          const resumeText = JSON.stringify(resumeData);
          let promptKey = '';
          
          switch(type) {
              case 'master': promptKey = 'RESUME_EXPORT_MASTER'; break;
              case 'standard': promptKey = 'RESUME_EXPORT_STANDARD'; break;
              case 'ats': promptKey = 'RESUME_EXPORT_ATS'; break;
              case 'frontend': promptKey = 'RESUME_EXPORT_FRONTEND'; break;
              case 'api': promptKey = 'RESUME_EXPORT_API'; break;
              case 'graph': promptKey = 'RESUME_EXPORT_GRAPH'; break;
              default: promptKey = 'RESUME_EXPORT_MASTER';
          }
  
          // @ts-ignore
          const prompt = PROMPTS[promptKey]
              .replace("{RESUME_TEXT}", resumeText)
              .replace("{ROLE}", role)
              .replace("{LEVEL}", level);
  
           const response = await generateContent("gemini-2.5-flash", prompt, {
              responseMimeType: "application/json",
              systemInstruction: AI_SYSTEM_INSTRUCTION
          });
          
          const text = response.text;
          if (!text) throw new Error("Empty response");
          return JSON.parse(text);
  
      } catch (error) {
          console.error("Export generation error:", error);
          throw error;
      }
  };
