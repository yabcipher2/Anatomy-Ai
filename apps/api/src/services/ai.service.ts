import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env.js';
import logger from '../utils/logger.js';

export interface AIProvider {
  generateText(prompt: string): Promise<string>;
  generateStructuredOutput<T>(prompt: string, schema: any): Promise<T>;
  checkAvailability(): Promise<boolean>;
}

class GeminiProvider implements AIProvider {
  private client: GoogleGenerativeAI | null = null;
  private model: any = null;

  constructor() {
    if (env.GEMINI_API_KEY) {
      this.client = new GoogleGenerativeAI(env.GEMINI_API_KEY);
      this.model = this.client.getGenerativeModel({ model: 'gemini-pro' });
    }
  }

  async checkAvailability(): Promise<boolean> {
    return this.client !== null && this.model !== null;
  }

  async generateText(prompt: string): Promise<string> {
    if (!this.model) {
      throw new Error('Gemini API key not configured');
    }

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      logger.error('Gemini API error:', error);
      throw new Error('Failed to generate text with Gemini');
    }
  }

  async generateStructuredOutput<T>(prompt: string, schema: any): Promise<T> {
    if (!this.model) {
      throw new Error('Gemini API key not configured');
    }

    try {
      const fullPrompt = `${prompt}\n\nPlease respond with valid JSON matching this schema: ${JSON.stringify(schema)}`;
      const result = await this.model.generateContent(fullPrompt);
      const response = await result.response;
      const text = response.text();
      return JSON.parse(text);
    } catch (error) {
      logger.error('Gemini structured output error:', error);
      throw new Error('Failed to generate structured output with Gemini');
    }
  }
}

class AIService {
  private providers: Map<string, AIProvider> = new Map();
  private activeProvider: string;

  constructor() {
    this.providers.set('gemini', new GeminiProvider());
    this.activeProvider = env.AI_PROVIDER;
  }

  getProvider(): AIProvider {
    const provider = this.providers.get(this.activeProvider);
    if (!provider) {
      throw new Error(`AI provider '${this.activeProvider}' not found`);
    }
    return provider;
  }

  async generateText(prompt: string): Promise<string> {
    const provider = this.getProvider();
    return provider.generateText(prompt);
  }

  async generateStructuredOutput<T>(prompt: string, schema: any): Promise<T> {
    const provider = this.getProvider();
    return provider.generateStructuredOutput<T>(prompt, schema);
  }

  async checkAvailability(): Promise<boolean> {
    const provider = this.getProvider();
    return provider.checkAvailability();
  }
}

export default new AIService();
