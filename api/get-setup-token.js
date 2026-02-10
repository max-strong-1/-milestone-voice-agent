/**
 * Get Setup Token API
 * Retrieves a signed URL from ElevenLabs for securely initializing
 * the Conversational AI widget.
 *
 * GET /api/get-setup-token
 *
 * Requires environment variables:
 * - ELEVENLABS_API_KEY: Your ElevenLabs API key
 * - ELEVENLABS_AGENT_ID: Your ElevenLabs agent ID
 *
 * Returns:
 * - signed_url: string (the signed URL for widget initialization)
 */

import { logApiRequest, startTimer } from '../lib/logger.js';

export default async function handler(req, res) {
  const getElapsed = startTimer();

  // CORS headers for frontend widget
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Only accept GET
  if (req.method !== 'GET') {
    return res.status(405).json({
      error: 'Method not allowed',
      message: 'This endpoint only accepts GET requests'
    });
  }

  try {
    const apiKey = process.env.ELEVENLABS_API_KEY;
    const agentId = process.env.ELEVENLABS_AGENT_ID;

    if (!apiKey) {
      throw new Error('ELEVENLABS_API_KEY environment variable is not set');
    }
    if (!agentId) {
      throw new Error('ELEVENLABS_AGENT_ID environment variable is not set');
    }

    const url = `https://api.elevenlabs.io/v1/convai/conversation/get_signed_url?agent_id=${encodeURIComponent(agentId)}`;

    const elevenLabsResponse = await fetch(url, {
      method: 'GET',
      headers: {
        'xi-api-key': apiKey,
      },
    });

    if (!elevenLabsResponse.ok) {
      const errorText = await elevenLabsResponse.text();
      throw new Error(`ElevenLabs API error (${elevenLabsResponse.status}): ${errorText}`);
    }

    const data = await elevenLabsResponse.json();

    const response = {
      signed_url: data.signed_url,
    };

    logApiRequest('get-setup-token', {
      request: { agent_id: agentId },
      response,
      status: 200,
      duration_ms: getElapsed()
    });

    return res.status(200).json(response);

  } catch (error) {
    logApiRequest('get-setup-token', {
      request: {},
      status: 500,
      duration_ms: getElapsed(),
      error
    });

    return res.status(500).json({
      error: 'Failed to retrieve setup token',
      message: "Unable to initialize voice agent. Please try again or contact support."
    });
  }
}
