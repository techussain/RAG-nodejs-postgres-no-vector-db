const OpenAIService = require('./OpenAIService');
const TogetherAIService = require('./TogetherAIService');
const OllamaService = require('./OllamaService');

class AIServiceFactory {
  constructor() {
    this.service = null;
  }

  getService() {
    if (this.service) {
      return this.service;
    }

    const provider = process.env.AI_PROVIDER || 'openai';

    switch (provider.toLowerCase()) {
      case 'openai':
        if (!process.env.OPENAI_API_KEY) {
          throw new Error('OPENAI_API_KEY is required for OpenAI provider');
        }
        this.service = new OpenAIService(process.env.OPENAI_API_KEY);
        break;

      case 'together':
        if (!process.env.TOGETHER_API_KEY) {
          throw new Error('TOGETHER_API_KEY is required for Together AI provider');
        }
        this.service = new TogetherAIService(process.env.TOGETHER_API_KEY);
        break;

      case 'ollama':
        this.service = new OllamaService(process.env.OLLAMA_BASE_URL || 'http://localhost:11434');
        break;

      default:
        throw new Error(`Unsupported AI provider: ${provider}. Supported providers: openai, together, ollama`);
    }

    return this.service;
  }

  // Method to switch providers dynamically
  setProvider(provider, config = {}) {
    switch (provider.toLowerCase()) {
      case 'openai':
        if (!config.apiKey && !process.env.OPENAI_API_KEY) {
          throw new Error('API key is required for OpenAI provider');
        }
        this.service = new OpenAIService(config.apiKey || process.env.OPENAI_API_KEY);
        break;

      case 'together':
        if (!config.apiKey && !process.env.TOGETHER_API_KEY) {
          throw new Error('API key is required for Together AI provider');
        }
        this.service = new TogetherAIService(config.apiKey || process.env.TOGETHER_API_KEY);
        break;

      case 'ollama':
        this.service = new OllamaService(config.baseURL || process.env.OLLAMA_BASE_URL || 'http://localhost:11434');
        break;

      default:
        throw new Error(`Unsupported AI provider: ${provider}`);
    }

    return this.service;
  }

  // Get current provider info
  getCurrentProvider() {
    if (!this.service) {
      return { provider: process.env.AI_PROVIDER || 'openai', configured: false };
    }

    return {
      provider: process.env.AI_PROVIDER || 'openai',
      configured: true,
      service: this.service.constructor.name
    };
  }
}

// Export singleton instance
const aiServiceFactory = new AIServiceFactory();

module.exports = aiServiceFactory;