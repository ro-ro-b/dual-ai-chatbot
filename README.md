# DUAL Conversational Token Assistant

A production-ready Node.js chatbot that enables natural language interaction with the DUAL platform's token management system. Powered by Claude AI, this assistant makes it easy for users to explore, search, and manage their tokens through intuitive conversation.

## Overview

The DUAL Conversational Token Assistant bridges natural language understanding with token management operations. Users can ask questions and request actions in plain English, and Claude processes those requests by calling the appropriate DUAL API endpoints.

### Key Features

- **Natural Language Interface**: Chat with Claude about your tokens using plain English
- **Token Portfolio Management**: View, search, and transfer tokens effortlessly
- **Safety First**: Built-in confirmation for sensitive operations like transfers
- **Error Handling**: Graceful error handling with clear user feedback
- **Extensible Design**: Easy to add custom tools and functionality

## Architecture

The system follows a modular architecture:

```
User Input
    ↓
Chat Engine (Anthropic SDK)
    ↓
Tool Router (Tool Dispatcher)
    ↓
Tool Handlers (Validation & Processing)
    ↓
DUAL API Client
    ↓
DUAL Platform API
```

### Components

- **Chat Engine** (`src/chat.js`): Manages conversation with Claude and handles tool calls
- **DUAL Client** (`src/dual-client.js`): Authenticated API client for the DUAL platform
- **Tool Handlers** (`src/tool-handlers.js`): Implementation of each tool with input validation
- **Tools Definition** (`src/tools.js`): JSON Schema definitions for Claude's tool calling
- **Configuration** (`src/config.js`): Environment-based configuration management
- **Main Entry** (`src/index.js`): Interactive REPL for chat sessions

## Quick Start

### Prerequisites

- Node.js 18 or higher
- npm or yarn
- DUAL API token
- Anthropic API key

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd dual-ai-chatbot
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your API keys
```

4. Start the chatbot:
```bash
npm start
```

## Configuration

All configuration is managed through environment variables. Create a `.env` file based on `.env.example`:

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `DUAL_TOKEN` | DUAL API authentication token | - | Yes |
| `ANTHROPIC_API_KEY` | Anthropic API key for Claude | - | Yes |
| `DUAL_API_BASE` | DUAL API base URL | `https://blockv-labs.io` | No |
| `MODEL` | Claude model to use | `claude-sonnet-4-5-20250514` | No |
| `MAX_TOKENS` | Maximum response tokens | `1024` | No |
| `NODE_ENV` | Environment (development/production) | `development` | No |

## Available Commands

### Interactive Commands

- `exit` or `quit`: Exit the chatbot
- `clear`: Clear conversation history
- `help`: Display help information

### Example Conversations

#### View Your Token Portfolio
```
You: What tokens do I have?
Assistant: I'll retrieve your token portfolio for you.
→ Using tool: list_my_tokens
Assistant: You have 5 tokens in your portfolio...
```

#### Search for Specific Token Types
```
You: Show me my gold loyalty badges
Assistant: I'll search for your gold loyalty badges.
→ Using tool: search_tokens
Assistant: I found 3 gold loyalty badges in your account...
```

#### Transfer a Token
```
You: Transfer token X to alice@example.com
Assistant: I can help you transfer token X. Let me get the details first.
→ Using tool: get_token_details
Assistant: I'm ready to transfer token X (Gold Badge) to alice@example.com.
→ Using tool: transfer_token
Assistant: Transfer completed successfully!
```

#### Find Expired Items
```
You: Search for expired event passes
Assistant: I'll search for expired event passes in your collection.
→ Using tool: search_tokens
Assistant: I found 2 expired event passes...
```

## Tool Reference

### list_my_tokens

Lists all token objects owned by the user.

**Parameters**: None

**Example**:
```javascript
// Request
{
  "tool": "list_my_tokens"
}

// Response
{
  "success": true,
  "data": {
    "tokens": [
      {
        "id": "token_123",
        "name": "Gold Loyalty Badge",
        "type": "badge",
        "status": "active"
      }
    ]
  }
}
```

### get_token_details

Retrieves detailed information about a specific token.

**Parameters**:
- `token_id` (string, required): The unique identifier of the token

**Example**:
```javascript
// Request
{
  "tool": "get_token_details",
  "token_id": "token_123"
}

// Response
{
  "success": true,
  "data": {
    "id": "token_123",
    "name": "Gold Loyalty Badge",
    "type": "badge",
    "status": "active",
    "metadata": {
      "level": "gold",
      "points": 1000
    },
    "createdAt": "2025-01-15T10:30:00Z"
  }
}
```

### search_tokens

Searches for tokens based on query criteria.

**Parameters**:
- `query` (string, optional): Search query string
- `type` (string, optional): Filter by token type
- `status` (string, optional): Filter by token status

**Example**:
```javascript
// Request
{
  "tool": "search_tokens",
  "query": "badge",
  "type": "badge",
  "status": "active"
}

// Response
{
  "success": true,
  "data": {
    "results": [
      {
        "id": "token_456",
        "name": "Silver Badge",
        "type": "badge",
        "status": "active"
      }
    ],
    "count": 1
  }
}
```

### transfer_token

Transfers a token to another user. Requires proper validation and confirmation.

**Parameters**:
- `token_id` (string, required): The token to transfer
- `recipient_address` (string, required): Recipient wallet address or email
- `memo` (string, optional): Transfer memo

**Example**:
```javascript
// Request
{
  "tool": "transfer_token",
  "token_id": "token_123",
  "recipient_address": "alice@example.com",
  "memo": "Birthday gift"
}

// Response
{
  "success": true,
  "data": {
    "transactionId": "tx_789",
    "tokenId": "token_123",
    "recipient": "alice@example.com",
    "status": "confirmed",
    "timestamp": "2025-03-13T14:22:00Z"
  }
}
```

## Safety Features

### Transfer Confirmation

Before executing token transfers, the assistant will:

1. Display the token details
2. Confirm the recipient address
3. Ask for explicit user confirmation
4. Execute only after user approval

This prevents accidental transfers and ensures user intent.

### Input Validation

All tool handlers include comprehensive input validation:

- Type checking for required parameters
- Format validation for addresses and emails
- Error messages with clear guidance
- Safe error handling without exposing sensitive data

### Rate Limiting

The DUAL API client respects rate limits and includes:

- Exponential backoff for retries
- Clear error messages for rate limit violations
- Request queuing for high-volume operations

## Extending with Custom Tools

To add a new tool:

1. **Define the tool** in `src/tools.js`:
```javascript
{
  name: 'my_tool',
  description: 'Tool description',
  input_schema: {
    type: 'object',
    properties: {
      param1: {
        type: 'string',
        description: 'Parameter description'
      }
    },
    required: ['param1']
  }
}
```

2. **Add a handler** in `src/tool-handlers.js`:
```javascript
export async function handleMyTool(input) {
  // Validate input
  // Call API
  // Return result
  return { success: true, data: result };
}
```

3. **Register in dispatcher** in `src/tool-handlers.js`:
```javascript
case 'my_tool':
  return handleMyTool(input);
```

## Development

### Project Structure

```
dual-ai-chatbot/
├── src/
│   ├── index.js              # Main entry point
│   ├── chat.js               # Chat engine
│   ├── dual-client.js        # DUAL API client
│   ├── tools.js              # Tool definitions
│   ├── tool-handlers.js      # Tool implementations
│   └── config.js             # Configuration
├── package.json              # Dependencies
├── .env.example              # Environment template
├── .gitignore                # Git ignore rules
├── LICENSE                   # MIT license
└── README.md                 # This file
```

### Running Tests

Currently, the project includes manual testing through the interactive REPL. To add automated tests:

```bash
npm install --save-dev jest @testing-library/node
```

## Troubleshooting

### Missing Dependencies

If you see "Cannot find module" errors:
```bash
npm install
```

### Authentication Errors

Ensure your `.env` file has valid credentials:
- `DUAL_TOKEN`: Valid DUAL platform API token
- `ANTHROPIC_API_KEY`: Valid Anthropic API key

### API Connection Issues

Check that:
- `DUAL_API_BASE` is set correctly (default: https://blockv-labs.io)
- Network connectivity is available
- API credentials are not expired

### Token Validation Errors

Ensure:
- Token IDs are valid and owned by the user
- Recipient addresses are properly formatted
- Sufficient balance for transfers

## Performance

The chatbot is optimized for:

- **Low latency**: Streaming responses from Claude
- **Efficient API calls**: Minimal round trips to DUAL API
- **Memory efficiency**: Conversation history management
- **Error recovery**: Graceful degradation and retries

## License

MIT License - Copyright (c) 2026 DUAL Network

See LICENSE file for details.

## Support and Documentation

- **DUAL Documentation**: https://docs.dual.network
- **Anthropic Claude Docs**: https://docs.anthropic.com
- **Issues and Discussions**: GitHub Issues

## Contributing

Contributions are welcome! Please ensure:

- Code follows existing style conventions
- Input validation is included
- Error handling is comprehensive
- Documentation is updated
- Tests are added for new features

## Roadmap

- Voice interface support
- Multi-turn transaction handling
- Advanced analytics and reporting
- Integration with additional platforms
- Custom domain support
