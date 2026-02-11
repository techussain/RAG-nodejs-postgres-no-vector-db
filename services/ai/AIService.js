// Base AI Service Interface
class AIService {
  async generateText(prompt, options = {}) {
    throw new Error('generateText method must be implemented');
  }

  async generateChat(messages, options = {}) {
    throw new Error('generateChat method must be implemented');
  }
}

module.exports = AIService;