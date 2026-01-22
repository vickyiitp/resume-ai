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
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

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
    
    // Find the next available key that hasn't failed
    let attempts = 0;
    while (attempts < this.apiKeys.length) {
      const keyObj = this.apiKeys[this.currentIndex];
      
      // Check if key is in failed list
      if (!this.failedKeys.has(keyObj.key)) {
        // Increment usage count
        this.keyUsageCount.set(keyObj.key, (this.keyUsageCount.get(keyObj.key) || 0) + 1);
        
        // Move to next key for round-robin
        this.currentIndex = (this.currentIndex + 1) % this.apiKeys.length;
        
        console.log(`Using ${keyObj.id} (Usage: ${this.keyUsageCount.get(keyObj.key)})`);
        return keyObj;
      }
      
      this.currentIndex = (this.currentIndex + 1) % this.apiKeys.length;
      attempts++;
    }
    
    // If all keys have failed, log warning, reset and return the current one anyway as last resort
    console.warn('All API keys have temporarily failed or reached quotas. Resetting failed keys list to try again.');
    this.failedKeys.clear();
    
    const keyObj = this.apiKeys[this.currentIndex];
    this.keyUsageCount.set(keyObj.key, (this.keyUsageCount.get(keyObj.key) || 0) + 1);
    this.currentIndex = (this.currentIndex + 1) % this.apiKeys.length;
    return keyObj;
  }
  
  markKeyAsFailed(apiKey) {
    if (!apiKey) return;
    this.failedKeys.add(apiKey);
    const keyData = this.apiKeys.find(k => k.key === apiKey);
    console.warn(`Marking API key as failed: ${keyData?.id || 'Unknown'}`);
    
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
    let keyObj;
    try {
      keyObj = apiKeyManager.getNextAPIKey();
      const ai = new GoogleGenAI({ apiKey: keyObj.key });
      
      console.log(`🔑 Attempting request with ${keyObj.id} (Attempt ${attemptedKeys + 1}/${maxAttempts})`);
      
      // Add timeout and more detailed error handling
      const response = await Promise.race([
        ai.models.generateContent({
          model,
          contents,
          config,
        }),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Request timeout after 60 seconds')), 60000)
        )
      ]);
      
      // Success!
      // In @google/genai, response.text is a property.
      // We manually construct our JSON response to ensure all needed data is included.
      let responseText = '';
      try {
        responseText = response.text;
      } catch (e) {
        console.warn('Could not extract text from response (likely blocked by safety filters):', e.message);
      }

      console.log(`✅ Request successful with ${keyObj.id}`);
      res.json({
        ...response,
        text: responseText
      });
      return;
      
    } catch (error) {
      attemptedKeys++;
      lastError = error;
      
      console.error(`❌ API error (attempt ${attemptedKeys}):`, error.message);
      
      // Check if this is a rate limiting, quota or invalid key error
      const isQuotaError = error.message && (
        error.message.includes('quota') || 
        error.message.includes('rate') ||
        error.message.includes('limit') ||
        error.message.includes('429') ||
        error.message.includes('RESOURCE_EXHAUSTED')
      );
      
      const isAuthError = error.status === 401 || error.status === 403 || (error.message && (
        error.message.includes('API_KEY_INVALID') || 
        error.message.includes('invalid') ||
        error.message.includes('key')
      ));

      if (isQuotaError || isAuthError) {
        console.warn(`⚠️ Key ${keyObj?.id} issue detected (${isQuotaError ? 'Quota' : 'Auth'}), marking as failed and trying next...`);
        if (keyObj) apiKeyManager.markKeyAsFailed(keyObj.key);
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