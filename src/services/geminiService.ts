import type { ResumeData, AIFeedbackData } from '@/types';
import { Type, GenerateContentResponse } from "@google/genai";

const API_BASE_URL = '/api';

const AI_SYSTEM_INSTRUCTION = "You are an expert career coach and senior hiring manager with 30 years of experience in the software engineering industry. Your feedback must be professional, insightful, and highly actionable. Adopt a supportive and encouraging tone, aiming to empower the user to improve their resume and land their dream job.";


async function generateContent(model: string, contents: any, config = {}): Promise<GenerateContentResponse> {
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
    
    if (!response.ok) {
        const errorBody = await response.json();
        throw new Error(errorBody.error || `Request failed with status ${response.status}`);
    }
    
    return response.json();
  } catch (error: any) {
      if (error.name === 'AbortError') {
          throw new Error('The request timed out after 60 seconds. The server may be busy, please try again.');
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
