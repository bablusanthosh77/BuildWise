const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

async function parseErrorResponse(response) {
  try {
    const data = await response.json();
    if (data?.detail) {
      return typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail);
    }
  } catch {
    // Ignore JSON parse failures on non-JSON error responses
  }
  return `Request failed with status ${response.status}. Ensure the Python backend is running on port 8000.`;
}

export async function checkBackendHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`);
    if (!response.ok) {
      return { reachable: false, groq_configured: false, model: null };
    }
    const data = await response.json();
    return {
      reachable: true,
      groq_configured: Boolean(data.groq_configured),
      model: data.model || null,
    };
  } catch {
    return { reachable: false, groq_configured: false, model: null };
  }
}

export async function sendChatMessage({ message, history, projectContext }) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        history,
        project_context: projectContext || null,
      }),
    });
  } catch {
    throw new Error(
      'Unable to reach the BuildWise Python backend. Start FastAPI with uvicorn on port 8000 and try again.'
    );
  }

  if (!response.ok) {
    const errorMessage = await parseErrorResponse(response);
    throw new Error(errorMessage);
  }

  return response.json();
}
