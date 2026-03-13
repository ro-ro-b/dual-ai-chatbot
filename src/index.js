#!/usr/bin/env node

/**
 * DUAL AI Chatbot - Main Entry Point
 * Starts an interactive REPL chat session with Claude for token management
 */

import readline from 'readline';
import ChatEngine from './chat.js';

/**
 * Creates a readline interface for user input
 * @returns {readline.Interface} Readline interface
 */
function createInterface() {
  return readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
}

/**
 * Displays the welcome message
 */
function displayWelcome() {
  console.log('\n================================================');
  console.log('  DUAL AI Chatbot - Token Management Assistant');
  console.log('================================================\n');
  console.log('Commands:');
  console.log('  Type your message to chat');
  console.log('  Type "exit" or "quit" to exit');
  console.log('  Type "clear" to clear conversation history');
  console.log('  Type "help" for available commands');
  console.log('\nStarting interactive session...\n');
}

/**
 * Displays help information
 */
function displayHelp() {
  console.log('\nAvailable Commands:');
  console.log('  exit, quit       - Exit the chatbot');
  console.log('  clear            - Clear conversation history');
  console.log('  help             - Show this help message');
  console.log('\nExample Conversations:');
  console.log('  "What tokens do I have?"');
  console.log('  "Show me my gold loyalty badges"');
  console.log('  "Transfer token X to alice@example.com"');
  console.log('  "Search for expired event passes"\n');
}

/**
 * Prompts the user for input
 * @param {readline.Interface} rl - Readline interface
 * @param {string} prompt - Prompt text
 * @returns {Promise<string>} User input
 */
function prompt(rl, promptText = 'You: ') {
  return new Promise((resolve) => {
    rl.question(promptText, (answer) => {
      resolve(answer.trim());
    });
  });
}

/**
 * Main interactive chat loop
 * @param {ChatEngine} chatEngine - Chat engine instance
 * @param {readline.Interface} rl - Readline interface
 */
async function chatLoop(chatEngine, rl) {
  while (true) {
    try {
      const userInput = await prompt(rl);

      // Handle empty input
      if (!userInput) {
        continue;
      }

      // Handle special commands
      if (userInput.toLowerCase() === 'exit' || userInput.toLowerCase() === 'quit') {
        console.log('\nGoodbye!\n');
        rl.close();
        break;
      }

      if (userInput.toLowerCase() === 'clear') {
        chatEngine.clearHistory();
        console.log('Conversation history cleared.\n');
        continue;
      }

      if (userInput.toLowerCase() === 'help') {
        displayHelp();
        continue;
      }

      // Process user message
      console.log('\nAssistant: Thinking...');
      const response = await chatEngine.chat(userInput);
      console.log(`Assistant: ${response}\n`);
    } catch (error) {
      console.error(`\nError: ${error.message}\n`);
      console.log('Please try again or type "help" for assistance.\n');
    }
  }
}

/**
 * Main application entry point
 */
async function main() {
  try {
    displayWelcome();

    const rl = createInterface();
    const chatEngine = new ChatEngine();

    await chatLoop(chatEngine, rl);
  } catch (error) {
    if (error.code === 'ERR_MODULE_NOT_FOUND') {
      console.error(
        'Error: Dependencies not installed. Please run "npm install" first.'
      );
    } else {
      console.error(`Fatal error: ${error.message}`);
    }
    process.exit(1);
  }
}

// Run the main function
main().catch((error) => {
  console.error(`Unexpected error: ${error.message}`);
  process.exit(1);
});
