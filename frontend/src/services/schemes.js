import axios from 'axios';

// Backend API URL
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

/**
 * Fetch government health schemes
 * @param {string} type - 'all', 'curated', or 'news'
 * @returns {Promise<Object>} Schemes data
 */
export const getHealthSchemes = async (type = 'all') => {
  try {
    const apiUrl = `${API_BASE_URL}/api/health-schemes`;
    console.log('Fetching health schemes:', type);

    const response = await axios.get(apiUrl, {
      params: { type },
      timeout: 15000
    });

    console.log('Health schemes response received:', {
      hasCurated: !!response.data?.curated,
      curatedCount: response.data?.curated?.length,
      hasNews: !!response.data?.news,
      newsCount: response.data?.news?.length
    });

    return response.data;
  } catch (error) {
    console.error('Schemes API Error:', error.response?.data || error.message);

    // Return curated list even if API fails
    if (error.code === 'ERR_NETWORK' || error.message.includes('Network Error')) {
      throw new Error('Unable to connect to the server. Please check your connection.');
    } else if (error.response?.data?.curated) {
      // If API returns curated list even on error, use it
      return error.response.data;
    } else {
      throw new Error('Unable to fetch health schemes. Please try again later.');
    }
  }
};




