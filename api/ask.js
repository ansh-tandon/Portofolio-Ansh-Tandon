// Vercel serverless function. Set ANTHROPIC_API_KEY (and optionally ASK_MODEL) in the project's environment variables.
import { createAskHandler } from '../server/ask-handler.js'

export default createAskHandler()
