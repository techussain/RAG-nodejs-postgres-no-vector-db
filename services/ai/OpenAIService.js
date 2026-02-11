const OpenAI = require('openai');
const AIService = require('./AIService');

class OpenAIService extends AIService {
  constructor(apiKey) {
    super();
    this.client = new OpenAI({
      apiKey: apiKey,
    });
  }

  async generateText(prompt, options = {}) {
    try {
      const response = await this.client.chat.completions.create({
        model: options.model || process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: options.maxTokens || 5000,
        temperature: options.temperature || 0.7,
      });

      return {
        text: response.choices[0].message.content,
        usage: response.usage,
        model: response.model,
        provider: 'openai'
      };
    } catch (error) {
      throw new Error(`OpenAI API Error: ${error.message}`);
    }
  }

  async generateChat(messages, options = {}) {
    try {
      const response = await this.client.chat.completions.create({
        model: options.model || 'gpt-3.5-turbo',
        messages: messages,
        max_tokens: options.maxTokens || 1000,
        temperature: options.temperature || 0.7,
      });

      return {
        message: response.choices[0].message,
        usage: response.usage,
        model: response.model,
        provider: 'openai'
      };
    } catch (error) {
      throw new Error(`OpenAI API Error: ${error.message}`);
    }
  }
}

module.exports = OpenAIService;