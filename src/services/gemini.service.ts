
import { Injectable } from '@angular/core';
import { GoogleGenAI, GenerateContentResponse } from '@google/genai';

@Injectable({
  providedIn: 'root',
})
export class GeminiService {
  private genAI: GoogleGenAI | null = null;

  constructor() {
    // The API key is expected to be available in the execution environment via process.env.API_KEY
    if (typeof process === 'undefined' || !process.env || !process.env.API_KEY) {
        console.error("API_KEY environment variable not set. Gemini Service will not be available.");
        return;
    }
    this.genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async generateContent(prompt: string): Promise<string> {
    if (!this.genAI) {
      return Promise.reject('Gemini Service is not initialized. API_KEY might be missing.');
    }

    try {
      const response: GenerateContentResponse = await this.genAI.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          thinkingConfig: { thinkingBudget: 0 },
          temperature: 0.2,
          maxOutputTokens: 2048,
        }
      });
      return response.text;
    } catch (error) {
      console.error('Gemini API Error:', error);
      throw new Error('An error occurred while communicating with the Gemini API.');
    }
  }
}
