const aiServiceFactory = require('../services/ai/AIServiceFactory');
const RAGService = require('../services/ai/RAGService');

// Generate text using the configured AI service
const generateText = async (req, res) => {
  try {
    const { prompt, model, maxTokens, temperature } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const aiService = aiServiceFactory.getService();
    const options = {
      model,
      maxTokens: parseInt(maxTokens) || 1000,
      temperature: parseFloat(temperature) || 0.7
    };

    const result = await aiService.generateText(prompt, options);

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('AI Text Generation Error:', error);
    res.status(500).json({
      error: 'Failed to generate text',
      message: error.message
    });
  }
};

// Generate chat response using the configured AI service
const generateChat = async (req, res) => {
  try {
    const { messages, model, maxTokens, temperature } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const aiService = aiServiceFactory.getService();
    const options = {
      model,
      maxTokens: parseInt(maxTokens) || 1000,
      temperature: parseFloat(temperature) || 0.7
    };

    const result = await aiService.generateChat(messages, options);

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('AI Chat Generation Error:', error);
    res.status(500).json({
      error: 'Failed to generate chat response',
      message: error.message
    });
  }
};

// Get available AI providers and current configuration
const getProviders = async (req, res) => {
  try {
    const currentProvider = aiServiceFactory.getCurrentProvider();

    const providers = {
      available: ['openai', 'together', 'ollama'],
      current: currentProvider,
      configuration: {
        openai: {
          configured: !!process.env.OPENAI_API_KEY,
          model: 'gpt-3.5-turbo'
        },
        together: {
          configured: !!process.env.TOGETHER_API_KEY,
          model: 'meta-llama/Llama-2-70b-chat-hf'
        },
        ollama: {
          configured: true, // Local service
          baseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
          model: 'llama2'
        }
      }
    };

    res.status(200).json({
      success: true,
      data: providers
    });
  } catch (error) {
    console.error('Get Providers Error:', error);
    res.status(500).json({
      error: 'Failed to get providers',
      message: error.message
    });
  }
};

// Switch AI provider dynamically
const switchProvider = async (req, res) => {
  try {
    const { provider, config } = req.body;

    if (!provider) {
      return res.status(400).json({ error: 'Provider is required' });
    }

    const supportedProviders = ['openai', 'together', 'ollama'];
    if (!supportedProviders.includes(provider.toLowerCase())) {
      return res.status(400).json({
        error: `Unsupported provider. Supported: ${supportedProviders.join(', ')}`
      });
    }

    const aiService = aiServiceFactory.setProvider(provider, config || {});

    res.status(200).json({
      success: true,
      message: `Switched to ${provider} provider`,
      data: {
        provider,
        service: aiService.constructor.name
      }
    });
  } catch (error) {
    console.error('Switch Provider Error:', error);
    res.status(500).json({
      error: 'Failed to switch provider',
      message: error.message
    });
  }
};

// Process RAG (Retrieval-Augmented Generation) queries
const processRAGQuery = async (req, res) => {
  try {
    const { query } = req.body;

    if (!query || typeof query !== 'string') {
      return res.status(400).json({
        error: 'Query is required and must be a string'
      });
    }

    const ragService = new RAGService();
    const response = await ragService.processQuery(query);

    res.status(200).json({
      success: true,
      query: query,
      response: response,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('RAG Query Error:', error);
    res.status(500).json({
      error: 'Failed to process RAG query',
      message: error.message
    });
  }
};

module.exports = {
  generateText,
  generateChat,
  getProviders,
  switchProvider,
  processRAGQuery
};