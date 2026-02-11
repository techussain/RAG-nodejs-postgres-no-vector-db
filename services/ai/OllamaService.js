const AIService = require('./AIService');

class OllamaService extends AIService {
  constructor(baseURL = 'http://localhost:11434') {
    super();
    this.baseURL = baseURL;
  }

  async generateText(prompt, options = {}) {
    try {
      const response = await fetch(`${this.baseURL}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: options.model || process.env.OLLAMA_MODEL || 'llama2',
          prompt: prompt,
          stream: false,
          options: {
            temperature: options.temperature || 0.7,
            num_predict: options.maxTokens || 1000,
          }
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      return {
        text: data.response,
        usage: {
          total_duration: data.total_duration,
          load_duration: data.load_duration,
          prompt_eval_count: data.prompt_eval_count,
          eval_count: data.eval_count,
          eval_duration: data.eval_duration,
        },
        model: data.model,
        provider: 'ollama'
      };
    } catch (error) {
      throw new Error(`Ollama API Error: ${error.message}`);
    }
  }

  async generateChat(messages, options = {}) {
    try {
      // Convert chat messages to a single prompt for Ollama
      const prompt = messages.map(msg => `${msg.role}: ${msg.content}`).join('\n');

      const response = await fetch(`${this.baseURL}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: options.model || 'llama2',
          prompt: prompt,
          stream: false,
          options: {
            temperature: options.temperature || 0.7,
            num_predict: options.maxTokens || 1000,
          }
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      return {
        message: {
          role: 'assistant',
          content: data.response
        },
        usage: {
          total_duration: data.total_duration,
          load_duration: data.load_duration,
          prompt_eval_count: data.prompt_eval_count,
          eval_count: data.eval_count,
          eval_duration: data.eval_duration,
        },
        model: data.model,
        provider: 'ollama'
      };
    } catch (error) {
      throw new Error(`Ollama API Error: ${error.message}`);
    }
  }
}

module.exports = OllamaService;