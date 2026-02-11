const OpenAI = require('openai');
const AIService = require('./AIService');

class TogetherAIService extends AIService {
  constructor(apiKey) {
    super();
    this.client = new OpenAI({
      apiKey: apiKey,
      baseURL: 'https://api.together.xyz/v1',
    });
  }

  async generateText(prompt, options = {}) {
    try {
      const response = await this.client.chat.completions.create({
        model: options.model || process.env.TOGETHER_MODEL || 'openai/gpt-oss-20b',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: options.maxTokens || 5000,
        temperature: options.temperature || 0.7,
      });

      return {
        text: response.choices[0].message.content,
        usage: response.usage,
        model: response.model,
        provider: 'together'
      };
    } catch (error) {
      throw new Error(`Together AI API Error: ${error.message}`);
    }
  }

  async generateChat(messages, options = {}) {
    try {
      const response = await this.client.chat.completions.create({
        model: options.model || 'meta-llama/Llama-2-70b-chat-hf',
        messages: messages,
        max_tokens: options.maxTokens || 2500,
        temperature: options.temperature || 0.7,
      });

      return {
        message: response.choices[0].message,
        usage: response.usage,
        model: response.model,
        provider: 'together'
      };
    } catch (error) {
      throw new Error(`Together AI API Error: ${error.message}`);
    }
  }
}

module.exports = TogetherAIService;