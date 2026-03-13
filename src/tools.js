/**
 * Tool definitions for Claude's tool-use feature
 * Defines the available tools and their JSON Schema parameters
 */

/**
 * Tool definitions array for Claude
 * Each tool includes name, description, and JSON Schema for parameters
 */
export const tools = [
  {
    name: 'list_my_tokens',
    description:
      'Retrieves a list of all token objects owned by the user. ' +
      'Use this to see what tokens the user has in their portfolio.',
    input_schema: {
      type: 'object',
      properties: {},
      required: [],
    },
  },
  {
    name: 'get_token_details',
    description:
      'Retrieves detailed information about a specific token by its ID. ' +
      'Returns properties such as name, type, status, metadata, and creation date.',
    input_schema: {
      type: 'object',
      properties: {
        token_id: {
          type: 'string',
          description: 'The unique identifier of the token to retrieve',
        },
      },
      required: ['token_id'],
    },
  },
  {
    name: 'search_tokens',
    description:
      'Searches for tokens based on query criteria. ' +
      'Supports filtering by search query, token type, and status. ' +
      'Useful for finding specific tokens or grouping by type.',
    input_schema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search query string (name, description, or properties)',
        },
        type: {
          type: 'string',
          description: 'Filter by token type (e.g., badge, loyalty, event_pass)',
        },
        status: {
          type: 'string',
          description: 'Filter by token status (e.g., active, expired, archived)',
        },
      },
      required: [],
    },
  },
  {
    name: 'transfer_token',
    description:
      'Transfers a token to another user by their address or email. ' +
      'Requires explicit user confirmation before execution. ' +
      'Include an optional memo to document the transfer.',
    input_schema: {
      type: 'object',
      properties: {
        token_id: {
          type: 'string',
          description: 'The unique identifier of the token to transfer',
        },
        recipient_address: {
          type: 'string',
          description: 'The recipient wallet address or email address',
        },
        memo: {
          type: 'string',
          description: 'Optional memo to include with the transfer',
        },
      },
      required: ['token_id', 'recipient_address'],
    },
  },
];

export default tools;
