const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');

// AI routes
router.post('/generate', aiController.generateText);
router.post('/chat', aiController.generateChat);
router.get('/providers', aiController.getProviders);
router.post('/switch-provider', aiController.switchProvider);

// RAG routes
router.post('/rag', aiController.processRAGQuery);

module.exports = router;