// API Configuration - Works with Vite proxy setup
export const apiConfig = {
  endpoints: {
    chat: '/api/chat',
    health: '/api/health',
    auth: '/api/auth'
  }
};

// API Request utility with error handling - compatible with existing queryClient
export async function makeApiRequest(endpoint: string, options: RequestInit = {}) {
  try {
    const response = await fetch(endpoint, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      credentials: 'include', // Include cookies for session management
    });
    
    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API request error:', error);
    throw error;
  }
}

export default apiConfig;