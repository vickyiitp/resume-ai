import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from "@google/genai";

const app = express();
const port = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.json());

// API Key Management
class APIKeyManager {
  constructor() {
    this.apiKeys = [];
    this.currentIndex = 0;
    this.failedKeys = new Set();
    this.keyUsageCount = new Map();
    this.lastResetTime = Date.now();
    
    // Load all available API keys
    this.loadAPIKeys();
    
    // Reset failed keys every hour
    setInterval(() => this.resetFailedKeys(), 60 * 60 * 1000);
  }
  
  loadAPIKeys() {
    // Try to load 8 different API keys
    for (let i = 1; i <= 8; i++) {
      const key = process.env[`API_KEY_${i}`];
      if (key && key.trim() && key !== 'your-api-key-here') {
        this.apiKeys.push({
          key: key.trim(),
          id: `API_KEY_${i}`,
          index: i - 1
        });
        this.keyUsageCount.set(key.trim(), 0);
      }
    }
    
    // Fallback to single API_KEY if no numbered keys found
    if (this.apiKeys.length === 0) {
      const singleKey = process.env.API_KEY;
      if (singleKey && singleKey.trim() && singleKey !== 'your-api-key-here') {
        this.apiKeys.push({
          key: singleKey.trim(),
          id: 'API_KEY',
          index: 0
        });
        this.keyUsageCount.set(singleKey.trim(), 0);
      }
    }
    
    console.log(`Loaded ${this.apiKeys.length} API keys for rotation`);
    if (this.apiKeys.length === 0) {
      console.error('No valid API keys found! Please check your .env file.');
    }
  }
  
  getNextAPIKey() {
    if (this.apiKeys.length === 0) {
      throw new Error('No API keys available');
    }
    
    // If we only have one key, use it
    if (this.apiKeys.length === 1) {
      const keyObj = this.apiKeys[0];
      this.keyUsageCount.set(keyObj.key, this.keyUsageCount.get(keyObj.key) + 1);
      return keyObj;
    }
    
    // Find the next available key that hasn't failed
    let attempts = 0;
    while (attempts < this.apiKeys.length) {
      const keyObj = this.apiKeys[this.currentIndex];
      
      if (!this.failedKeys.has(keyObj.key)) {
        // Increment usage count
        this.keyUsageCount.set(keyObj.key, this.keyUsageCount.get(keyObj.key) + 1);
        
        // Move to next key for round-robin
        this.currentIndex = (this.currentIndex + 1) % this.apiKeys.length;
        
        console.log(`Using ${keyObj.id} (Usage: ${this.keyUsageCount.get(keyObj.key)})`);
        return keyObj;
      }
      
      this.currentIndex = (this.currentIndex + 1) % this.apiKeys.length;
      attempts++;
    }
    
    // If all keys have failed, reset and try the first one
    console.warn('All API keys have failed, resetting failed keys list');
    this.failedKeys.clear();
    const keyObj = this.apiKeys[0];
    this.keyUsageCount.set(keyObj.key, this.keyUsageCount.get(keyObj.key) + 1);
    return keyObj;
  }
  
  markKeyAsFailed(apiKey) {
    this.failedKeys.add(apiKey);
    console.warn(`Marking API key as failed: ${this.apiKeys.find(k => k.key === apiKey)?.id || 'Unknown'}`);
    
    // If all keys are failed, log warning
    if (this.failedKeys.size === this.apiKeys.length) {
      console.error('All API keys have been marked as failed!');
    }
  }
  
  resetFailedKeys() {
    const now = Date.now();
    if (now - this.lastResetTime > 60 * 60 * 1000) { // 1 hour
      console.log('Resetting failed API keys (hourly reset)');
      this.failedKeys.clear();
      this.lastResetTime = now;
    }
  }
  
  getStats() {
    const stats = {
      totalKeys: this.apiKeys.length,
      failedKeys: this.failedKeys.size,
      availableKeys: this.apiKeys.length - this.failedKeys.size,
      keyUsage: {}
    };
    
    this.apiKeys.forEach(keyObj => {
      stats.keyUsage[keyObj.id] = this.keyUsageCount.get(keyObj.key) || 0;
    });
    
    return stats;
  }
}

// Initialize API Key Manager
const apiKeyManager = new APIKeyManager();

const handleError = (res, error, context) => {
  console.error(`Error in ${context}:`, error);
  const message = error.message || `An error occurred in ${context}. Please try again.`;
  res.status(500).json({ error: message });
};

app.post('/api/generate', async (req, res) => {
  console.log('📝 Received API request:', req.body.model);
  
  if (apiKeyManager.apiKeys.length === 0) {
    console.error('❌ No API keys configured');
    return res.status(500).json({ 
      error: "No API keys configured. Please add your Gemini API keys to the .env file." 
    });
  }
  
  const { model, contents, config } = req.body;

  if (!model || !contents) {
    console.error('❌ Missing required fields:', { model: !!model, contents: !!contents });
    return res.status(400).json({ error: 'Missing required fields: model and contents.' });
  }

  let lastError;
  let attemptedKeys = 0;
  const maxAttempts = Math.min(apiKeyManager.apiKeys.length, 3); // Try up to 3 keys max

  console.log(`🔄 Starting API generation with ${apiKeyManager.apiKeys.length} available keys`);

  while (attemptedKeys < maxAttempts) {
    try {
      const keyObj = apiKeyManager.getNextAPIKey();
      const ai = new GoogleGenAI({ apiKey: keyObj.key });
      
      console.log(`🔑 Attempting request with ${keyObj.id} (Attempt ${attemptedKeys + 1}/${maxAttempts})`);
      
      const response = await ai.models.generateContent({
        model,
        contents,
        config,
      });
      
      // Success! Create plain response object
      const plainResponse = JSON.parse(JSON.stringify(response));
      plainResponse.text = response.text;
      
      console.log(`✅ Request successful with ${keyObj.id}`);
      res.json(plainResponse);
      return;
      
    } catch (error) {
      attemptedKeys++;
      lastError = error;
      
      console.error(`❌ API error (attempt ${attemptedKeys}):`, error.message);
      
      // Check if this is a rate limiting or quota error
      if (error.message && (
        error.message.includes('quota') || 
        error.message.includes('rate') ||
        error.message.includes('limit') ||
        error.message.includes('429') ||
        error.message.includes('RESOURCE_EXHAUSTED')
      )) {
        console.warn(`⚠️ Rate limit/quota error, trying next API key...`);
        // Mark this key as temporarily failed
        const keyObj = apiKeyManager.apiKeys[apiKeyManager.currentIndex === 0 ? apiKeyManager.apiKeys.length - 1 : apiKeyManager.currentIndex - 1];
        apiKeyManager.markKeyAsFailed(keyObj.key);
      } else {
        console.error(`🔴 API error (non-rate-limit):`, error.message);
        // For non-rate-limit errors, don't mark key as failed, just try next
      }
    }
  }
  
  // All attempts failed
  console.error(`💥 All ${maxAttempts} API key attempts failed. Last error:`, lastError?.message);
  handleError(res, lastError, 'content generation (all keys exhausted)');
});

// Add endpoint to check API key stats (useful for debugging)
app.get('/api/stats', (req, res) => {
  res.json({
    timestamp: new Date().toISOString(),
    ...apiKeyManager.getStats()
  });
});

// In production, serve the built Vite app
if (process.env.NODE_ENV === 'production') {
  const distPath = path.join(__dirname, 'dist');
  app.use(express.static(distPath));

  // For any NON-API GET request, serve the index.html from the dist folder
  app.get('*', (req, res) => {
    // Don't serve HTML for API routes
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'API endpoint not found' });
    }
    res.sendFile(path.resolve(distPath, 'index.html'));
  });
}

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
  if (process.env.NODE_ENV === 'production') {
    console.log('Serving production build from ./dist');
  } else {
    console.log('Serving in development mode. Frontend is on Vite server.');
  }
});