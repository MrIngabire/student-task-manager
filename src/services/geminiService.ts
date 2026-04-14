import { GoogleGenerativeAI } from '@google/generative-ai';
import { AITaskAnalysis, BrainDumpInput } from '../types';
import { config } from '../config';

const genAI = new GoogleGenerativeAI(config.geminiApiKey);

export class GeminiService {
  static async analyzeTask(input: BrainDumpInput): Promise<AITaskAnalysis> {
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
      const prompt = this.buildAnalysisPrompt(input.raw_text);
      
      const result = await model.generateContent(prompt);
      const textResponse = result.response.text();

      return this.parseAIResponse(textResponse);
    } catch (error) {
      console.error('Gemini SDK Error:', error);
      throw new Error('Failed to analyze task');
    }
  }

  private static buildAnalysisPrompt(rawText: string): string {
    // Get the exact current date to ground the AI in reality
    const today = new Date().toISOString().split('T')[0];

    return `You are an AI academic task analyzer. 
    IMPORTANT: Today's exact date is ${today}. Calculate all relative dates (like "tomorrow", "next week") based on this date.
    
    Analyze this student task: "${rawText}"

    Return ONLY a raw JSON response (no markdown, no code blocks) with the following exact keys:
    1. "title": String (Clear task title)
    2. "description": String (Detailed description, optional)
    3. "due_date": String (YYYY-MM-DD format. Calculate accurately based on today: ${today})
    4. "estimated_minutes": Number (Integer minutes to complete)
    5. "priority_score": Number (1-100 based on urgency/importance)
    6. "eisenhower_category": String (Must be exact: "DO_FIRST", "SCHEDULE", "DELEGATE", or "ELIMINATE")
    7. "energy_level_required": String (Must be exact: "LOW", "MEDIUM", or "HIGH")
    8. "suggested_schedule": String (When to do this, optional)`;
  }

  private static parseAIResponse(textResponse: string): AITaskAnalysis {
    try {
      if (!textResponse) {
        throw new Error('Empty response from Gemini');
      }

      let cleanedText = textResponse.replace(/```json\n?/gi, '').replace(/```\n?/gi, '').trim();

      const jsonMatch = cleanedText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON object found in response');
      }

      const analysis = JSON.parse(jsonMatch[0]);
      
      return {
        title: analysis.title || 'Untitled Task',
        description: analysis.description || '',
        due_date: analysis.due_date || new Date().toISOString().split('T')[0],
        estimated_minutes: analysis.estimated_minutes || 30,
        priority_score: analysis.priority_score || 50,
        eisenhower_category: ['DO_FIRST', 'SCHEDULE', 'DELEGATE', 'ELIMINATE'].includes(analysis.eisenhower_category) 
          ? analysis.eisenhower_category 
          : 'SCHEDULE',
        energy_level_required: ['LOW', 'MEDIUM', 'HIGH'].includes(analysis.energy_level_required)
          ? analysis.energy_level_required
          : 'MEDIUM',
        suggested_schedule: analysis.suggested_schedule || ''
      };
    } catch (error) {
      console.error('Parse Error:', error);
      throw new Error('Failed to parse AI response safely');
    }
  }

  static async generateSmartSchedule(tasks: any[], userPreferences: any) {
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
      const prompt = this.buildSchedulePrompt(tasks, userPreferences);
      
      const result = await model.generateContent(prompt);
      const textResponse = result.response.text();
      
      return this.parseScheduleResponse(textResponse);
    } catch (error) {
      console.error('Schedule Generation Error:', error);
      throw new Error('Failed to generate schedule');
    }
  }

  private static buildSchedulePrompt(tasks: any[], preferences: any): string {
    const today = new Date().toISOString().split('T')[0];
    return `Create an optimal study schedule. Today is ${today}. 
    Tasks: ${JSON.stringify(tasks)}
    User works best: ${preferences.preferred_working_hours_start} to ${preferences.preferred_working_hours_end}
    Return ONLY a JSON array with: [{ "task_id": string, "scheduled_date": "YYYY-MM-DD", "scheduled_start_time": "HH:MM", "scheduled_end_time": "HH:MM" }]`;
  }

  private static parseScheduleResponse(textResponse: string) {
    let cleanedText = textResponse.replace(/```json\n?/gi, '').replace(/```\n?/gi, '').trim();
    const jsonMatch = cleanedText.match(/\[[\s\S]*\]/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : [];
  }
}