/**
 * Tool handler implementations
 * Maps tool calls to DUAL API client methods with input validation
 */

import * as dualClient from './dual-client.js';

/**
 * Validates a string is not empty
 * @private
 * @param {string} value - Value to validate
 * @param {string} fieldName - Field name for error messages
 * @throws {Error} If validation fails
 */
function validateString(value, fieldName) {
  if (!value || typeof value !== 'string' || value.trim() === '') {
    throw new Error(`${fieldName} must be a non-empty string`);
  }
}

/**
 * Lists all tokens owned by the user
 * @param {Object} input - Tool input parameters (empty)
 * @returns {Promise<Object>} List of tokens
 * @throws {Error} If the API call fails
 */
export async function handleListMyTokens(input) {
  try {
    const result = await dualClient.listObjects();
    return {
      success: true,
      data: result,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Gets detailed information about a specific token
 * @param {Object} input - Tool input parameters
 * @param {string} input.token_id - The token ID to retrieve
 * @returns {Promise<Object>} Token details
 * @throws {Error} If validation fails or API call fails
 */
export async function handleGetTokenDetails(input) {
  try {
    validateString(input.token_id, 'Token ID');

    const result = await dualClient.getObject(input.token_id);
    return {
      success: true,
      data: result,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Searches for tokens based on criteria
 * @param {Object} input - Tool input parameters
 * @param {string} [input.query] - Search query
 * @param {string} [input.type] - Token type filter
 * @param {string} [input.status] - Token status filter
 * @returns {Promise<Object>} Search results
 * @throws {Error} If API call fails
 */
export async function handleSearchTokens(input) {
  try {
    const params = {};

    if (input.query) {
      validateString(input.query, 'Query');
      params.query = input.query;
    }

    if (input.type) {
      validateString(input.type, 'Type');
      params.type = input.type;
    }

    if (input.status) {
      validateString(input.status, 'Status');
      params.status = input.status;
    }

    const result = await dualClient.searchObjects(params);
    return {
      success: true,
      data: result,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Transfers a token to another user
 * NOTE: This handler requires explicit user confirmation
 * @param {Object} input - Tool input parameters
 * @param {string} input.token_id - The token to transfer
 * @param {string} input.recipient_address - Recipient address or email
 * @param {string} [input.memo] - Optional transfer memo
 * @returns {Promise<Object>} Transfer result (may require confirmation)
 * @throws {Error} If validation fails
 */
export async function handleTransferToken(input) {
  try {
    validateString(input.token_id, 'Token ID');
    validateString(input.recipient_address, 'Recipient address');

    // Validate email or address format
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.recipient_address);
    const isAddress = /^0x[a-fA-F0-9]{40}$/.test(input.recipient_address);

    if (!isEmail && !isAddress) {
      return {
        success: false,
        error: 'Recipient address must be a valid email or Ethereum address (0x...)',
        requiresConfirmation: true,
      };
    }

    const transfer = {
      tokenId: input.token_id,
      recipientAddress: input.recipient_address,
    };

    if (input.memo) {
      validateString(input.memo, 'Memo');
      transfer.memo = input.memo;
    }

    const result = await dualClient.transferObject(transfer);
    return {
      success: true,
      data: result,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      requiresConfirmation: true,
    };
  }
}

/**
 * Dispatcher function to handle tool calls
 * Routes to the appropriate handler based on tool name
 * @param {string} toolName - The name of the tool being called
 * @param {Object} input - The input parameters for the tool
 * @returns {Promise<Object>} Result from the tool handler
 * @throws {Error} If tool name is unknown
 */
export async function dispatchTool(toolName, input) {
  switch (toolName) {
    case 'list_my_tokens':
      return handleListMyTokens(input);
    case 'get_token_details':
      return handleGetTokenDetails(input);
    case 'search_tokens':
      return handleSearchTokens(input);
    case 'transfer_token':
      return handleTransferToken(input);
    default:
      throw new Error(`Unknown tool: ${toolName}`);
  }
}

export default {
  handleListMyTokens,
  handleGetTokenDetails,
  handleSearchTokens,
  handleTransferToken,
  dispatchTool,
};
