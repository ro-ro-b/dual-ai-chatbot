/**
 * Chat engine using Anthropic Claude
 * Manages conversation history, processes tool calls, and maintains chat state
 */

import Anthropic from '@anthropic-ai/sdk';
import config from './config.js';
import { tools } from './tools.js';
import { dispatchTool } from './tool-handlers.js';

const SYSTEM_PROMPT = `You are a helpful assistant for the DUAL platform, specializing in token management and user assistance.

Your primary responsibilities:
1. Help users understand and manage their token portfolio
2. Provide clear, concise information about tokens
3. Assist with token transfers when requested
4. Search for specific tokens or groups of tokens

Guidelines:
- Always explain what you're doing before executing tool calls
- For token transfers, always confirm the details with the user before proceeding
- Provide helpful context about tokens (type, status, metadata)
- If an error occurs, explain it clearly and suggest next steps
- Be professional but friendly in your communication
- Only execute transfers after explicit user confirmation
- Handle API errors gracefully and provide useful feedback

Available tools:
- list_my_tokens: View all tokens in the user's portfolio
- get_token_details: Get detailed information about a specific token
- search_tokens: Search for tokens by name, type, or status
- transfer_token: Transfer a token to another user (requires confirmation)

Always prioritize user safety and data security.`;

/**
 * Chat engine class for managing conversations with Claude
 */
export class ChatEngine {
  /**
   * Initialize the chat engine
   */
  constructor() {
    this.client = new Anthropic({
      apiKey: config.anthropicApiKey,
    });

    this.conversationHistory = [];
    this.pendingTransfer = null;
  }

  /**
   * Adds a message to the conversation history
   * @private
   * @param {string} role - Message role ('user' or 'assistant')
   * @param {string|Object} content - Message content
   */
  addToHistory(role, content) {
    this.conversationHistory.push({
      role,
      content,
    });
  }

  /**
   * Processes a tool use block and executes the tool
   * @private
   * @param {Object} toolUse - Tool use block from Claude
   * @returns {Promise<Object>} Tool result
   */
  async processTool(toolUse) {
    const { name, input, id } = toolUse;

    console.log(`\n→ Using tool: ${name}`);

    try {
      const result = await dispatchTool(name, input);

      // Handle transfers specially for confirmation
      if (name === 'transfer_token' && result.success) {
        this.pendingTransfer = {
          toolUseId: id,
          tokenId: input.token_id,
          recipient: input.recipient_address,
          result,
        };
      }

      return result;
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Processes assistant response and handles tool calls recursively
   * @private
   * @param {Array} contentBlocks - Content blocks from Claude response
   * @returns {Promise<string>} Final text response
   */
  async processResponse(contentBlocks) {
    let finalText = '';
    const toolResults = [];

    // Process all content blocks
    for (const block of contentBlocks) {
      if (block.type === 'text') {
        finalText = block.text;
      } else if (block.type === 'tool_use') {
        const toolResult = await this.processTool(block);
        toolResults.push({
          type: 'tool_result',
          tool_use_id: block.id,
          content: JSON.stringify(toolResult),
        });
      }
    }

    // If tools were used, get a follow-up response
    if (toolResults.length > 0) {
      this.addToHistory('assistant', contentBlocks);
      this.addToHistory('user', toolResults);

      const followUpResponse = await this.client.messages.create({
        model: config.model,
        max_tokens: config.maxTokens,
        system: SYSTEM_PROMPT,
        tools,
        messages: this.conversationHistory,
      });

      // Recursively process the follow-up response
      return this.processResponse(followUpResponse.content);
    }

    return finalText;
  }

  /**
   * Sends a message and gets a response
   * @param {string} userMessage - User's message
   * @returns {Promise<string>} Assistant's response
   * @throws {Error} If the API call fails
   */
  async chat(userMessage) {
    try {
      this.addToHistory('user', userMessage);

      const response = await this.client.messages.create({
        model: config.model,
        max_tokens: config.maxTokens,
        system: SYSTEM_PROMPT,
        tools,
        messages: this.conversationHistory,
      });

      const assistantResponse = await this.processResponse(response.content);
      this.addToHistory('assistant', assistantResponse);

      return assistantResponse;
    } catch (error) {
      throw new Error(`Chat error: ${error.message}`);
    }
  }

  /**
   * Confirms a pending transfer
   * @param {boolean} confirmed - Whether user confirmed the transfer
   * @returns {Promise<Object>} Confirmation result
   */
  async confirmTransfer(confirmed) {
    if (!this.pendingTransfer) {
      return {
        success: false,
        message: 'No pending transfer to confirm',
      };
    }

    const transfer = this.pendingTransfer;
    this.pendingTransfer = null;

    if (!confirmed) {
      return {
        success: false,
        message: 'Transfer cancelled by user',
      };
    }

    return {
      success: true,
      message: `Transfer of token ${transfer.tokenId} to ${transfer.recipient} confirmed`,
      data: transfer.result,
    };
  }

  /**
   * Gets the current conversation history
   * @returns {Array} Conversation history
   */
  getHistory() {
    return this.conversationHistory;
  }

  /**
   * Clears the conversation history
   */
  clearHistory() {
    this.conversationHistory = [];
    this.pendingTransfer = null;
  }
}

export default ChatEngine;
