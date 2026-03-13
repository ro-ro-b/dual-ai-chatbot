/**
 * Configuration module
 * Loads and validates environment variables for the DUAL AI Chatbot
 */

import dotenv from 'dotenv';

dotenv.config();

/**
 * Validates that all required environment variables are set
 * @throws {Error} If any required variable is missing
 */
function validateConfig() {
  const required = ['ANTHROPIC_API_KEY', 'DUAL_TOKEN'];
  const missing = required.filter(key => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}. ` +
      `Please check your .env file.`
    );
  }
}

const config = {
  // Anthropic API Configuration
  anthropicApiKey: process.env.ANTHROPIC_API_KEY || '',
  model: process.env.MODEL || 'claude-sonnet-4-5-20250514',
  maxTokens: parseInt(process.env.MAX_TOKENS || '1024', 10),

  // DUAL API Configuration
  dualToken: process.env.DUAL_TOKEN || '',
  dualApiBase: process.env.DUAL_API_BASE || 'https://blockv-labs.io',

  // Application Configuration
  environment: process.env.NODE_ENV || 'development',
};

// Validate on import
validateConfig();

export default config;
