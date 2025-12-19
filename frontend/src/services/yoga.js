import axios from 'axios';

// Backend API URL - use environment variable, or default to backend server
// In development, use the full backend URL to ensure requests reach the backend
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Function to remove markdown formatting from text
const cleanMarkdown = (text) => {
  if (!text) return text;
  
  // Remove markdown bold (**text**)
  let cleaned = text.replace(/\*\*(.*?)\*\*/g, '$1');
  
  // Remove markdown italic (*text* or _text_)
  cleaned = cleaned.replace(/\*(.*?)\*/g, '$1');
  cleaned = cleaned.replace(/_(.*?)_/g, '$1');
  
  // Remove markdown headers (# ## ###)
  cleaned = cleaned.replace(/^#{1,6}\s+/gm, '');
  
  // Remove markdown code blocks (```code```)
  cleaned = cleaned.replace(/```[\s\S]*?```/g, '');
  
  // Remove markdown inline code (`code`)
  cleaned = cleaned.replace(/`([^`]+)`/g, '$1');
  
  return cleaned;
};

export const getYogaRecommendation = async (problem) => {
  if (!problem || !problem.trim()) {
    throw new Error('Please provide a health concern or problem.');
  }

  try {
    // Always use the full backend URL to ensure requests reach the backend server
    const apiUrl = `${API_BASE_URL}/api/yoga-recommendation`;
    console.log('Making request to:', apiUrl);
    console.log('Request payload:', { problem });
    
    const response = await axios.post(
      apiUrl,
      { problem },
      {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 60000 // 60 second timeout (API responses can take time)
      }
    );

    console.log('Response received:', {
      status: response.status,
      hasData: !!response.data,
      hasRecommendation: !!response.data?.recommendation,
      recommendationType: typeof response.data?.recommendation,
      recommendationLength: response.data?.recommendation?.length
    });

    if (!response.data || !response.data.recommendation) {
      console.error('Invalid response structure:', response.data);
      throw new Error('Invalid response from server. Please try again.');
    }

    // Clean markdown formatting from the response
    const cleanedRecommendation = cleanMarkdown(response.data.recommendation);
    return cleanedRecommendation;
  } catch (error) {
    console.error('API Error:', error.response?.data || error.message);
    
    // Handle different error types
    if (error.code === 'ECONNABORTED') {
      throw new Error('Request timeout. Please try again.');
    } else if (error.code === 'ERR_NETWORK' || error.message.includes('Network Error')) {
      throw new Error('Unable to connect to the server. Please make sure the backend server is running.');
    } else if (error.response?.status === 400) {
      throw new Error(error.response.data.error || 'Invalid request. Please provide a valid health concern.');
    } else if (error.response?.status === 401) {
      throw new Error('Invalid API key. Please check your server configuration.');
    } else if (error.response?.status === 429) {
      throw new Error('Rate limit exceeded. Please try again in a few moments.');
    } else if (error.response?.status === 503) {
      throw new Error('Service temporarily unavailable. Please try again.');
    } else if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    } else {
      throw new Error('Unable to fetch recommendations. Please try again later.');
    }
  }
};

// Check if API is configured (backend handles this)
export const isAPIConfigured = () => {
  return true; // Backend will handle API key validation
};

// Get available models info
export const getAvailableModels = () => {
  return [
    {
      id: 'llama-3.1-70b-versatile',
      name: 'Llama 3.1 70B',
      description: 'Best for complex reasoning and detailed responses',
      speed: 'Medium'
    },
    {
      id: 'llama-3.1-8b-instant',
      name: 'Llama 3.1 8B',
      description: 'Faster responses, good for quick queries',
      speed: 'Fast'
    },
    {
      id: 'mixtral-8x7b-32768',
      name: 'Mixtral 8x7B',
      description: 'Great for handling long context',
      speed: 'Medium'
    }
  ];
};