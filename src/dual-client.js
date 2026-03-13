/**
 * DUAL API Client
 * Provides methods for interacting with the DUAL platform token management API
 */

import config from './config.js';

/**
 * Makes an authenticated request to the DUAL API
 * @private
 * @param {string} endpoint - API endpoint path
 * @param {Object} options - Fetch options
 * @returns {Promise<Object>} API response data
 * @throws {Error} If the request fails
 */
async function makeRequest(endpoint, options = {}) {
  const url = `${config.dualApiBase}${endpoint}`;

  const headers = {
    'Authorization': `Bearer ${config.dualToken}`,
    'Content-Type': 'application/json',
    ...options.headers,
  };

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        `DUAL API Error ${response.status}: ${errorData.message || response.statusText}`
      );
    }

    return await response.json();
  } catch (error) {
    throw new Error(`DUAL API request failed: ${error.message}`);
  }
}

/**
 * Lists all token objects for the user
 * @returns {Promise<Object>} List of token objects
 */
export async function listObjects() {
  return makeRequest('/api/tokens', {
    method: 'GET',
  });
}

/**
 * Retrieves detailed information about a specific token
 * @param {string} tokenId - The token ID to retrieve
 * @returns {Promise<Object>} Token object details
 */
export async function getObject(tokenId) {
  if (!tokenId || typeof tokenId !== 'string') {
    throw new Error('Token ID must be a non-empty string');
  }

  return makeRequest(`/api/tokens/${encodeURIComponent(tokenId)}`, {
    method: 'GET',
  });
}

/**
 * Searches for tokens based on query parameters
 * @param {Object} params - Search parameters
 * @param {string} [params.query] - Search query string
 * @param {string} [params.type] - Token type filter
 * @param {string} [params.status] - Token status filter
 * @returns {Promise<Object>} Search results
 */
export async function searchObjects(params = {}) {
  const queryParams = new URLSearchParams();

  if (params.query) queryParams.append('q', params.query);
  if (params.type) queryParams.append('type', params.type);
  if (params.status) queryParams.append('status', params.status);

  const queryString = queryParams.toString();
  const endpoint = queryString ? `/api/tokens/search?${queryString}` : '/api/tokens/search';

  return makeRequest(endpoint, {
    method: 'GET',
  });
}

/**
 * Transfers a token to another user
 * @param {Object} transfer - Transfer details
 * @param {string} transfer.tokenId - The token ID to transfer
 * @param {string} transfer.recipientAddress - Recipient wallet or email address
 * @param {string} [transfer.memo] - Optional transfer memo
 * @returns {Promise<Object>} Transfer transaction details
 */
export async function transferObject(transfer) {
  if (!transfer.tokenId || typeof transfer.tokenId !== 'string') {
    throw new Error('Token ID must be a non-empty string');
  }

  if (!transfer.recipientAddress || typeof transfer.recipientAddress !== 'string') {
    throw new Error('Recipient address must be a non-empty string');
  }

  const payload = {
    tokenId: transfer.tokenId,
    recipientAddress: transfer.recipientAddress,
  };

  if (transfer.memo) {
    payload.memo = transfer.memo;
  }

  return makeRequest('/api/tokens/transfer', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/**
 * Retrieves account balance and token statistics
 * @returns {Promise<Object>} Balance and statistics data
 */
export async function getBalance() {
  return makeRequest('/api/account/balance', {
    method: 'GET',
  });
}

/**
 * Export all client methods
 */
export default {
  listObjects,
  getObject,
  searchObjects,
  transferObject,
  getBalance,
};
