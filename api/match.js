// Vercel serverless function for the job-description matcher. Uses the same env vars as api/ask.js.
import { createMatchHandler } from '../server/match-handler.js'

export default createMatchHandler()
