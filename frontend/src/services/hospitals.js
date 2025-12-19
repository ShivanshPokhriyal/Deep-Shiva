import axios from 'axios';

// Backend API URL
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

/**
 * Fetch nearby hospitals from the backend
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @param {number} radius - Search radius in meters (default: 5000)
 * @returns {Promise<Object>} Response with hospitals array
 */
export const getNearbyHospitals = async (lat, lon, radius = 5000) => {
  if (typeof lat !== 'number' || typeof lon !== 'number') {
    throw new Error('Invalid coordinates. Latitude and longitude must be numbers.');
  }

  if (isNaN(lat) || isNaN(lon)) {
    throw new Error('Invalid coordinates. Latitude and longitude cannot be NaN.');
  }

  try {
    const apiUrl = `${API_BASE_URL}/api/hospitals`;
    console.log('Fetching hospitals:', { lat, lon, radius });

    const response = await axios.get(apiUrl, {
      params: {
        lat: lat,
        lon: lon,
        radius: radius
      },
      timeout: 35000 // 35 second timeout
    });

    console.log('Hospitals response received:', {
      count: response.data?.count,
      success: response.data?.success
    });

    if (!response.data || !response.data.success) {
      throw new Error('Invalid response from server.');
    }

    return response.data;
  } catch (error) {
    console.error('Hospitals API Error:', error.response?.data || error.message);

    // Handle different error types
    if (error.code === 'ECONNABORTED') {
      throw new Error('Request timeout. Please try again.');
    } else if (error.code === 'ERR_NETWORK' || error.message.includes('Network Error')) {
      throw new Error('Unable to connect to the server. Please make sure the backend server is running.');
    } else if (error.response?.status === 400) {
      throw new Error(error.response.data.error || 'Invalid request parameters.');
    } else if (error.response?.status === 503) {
      throw new Error('Service temporarily unavailable. Please try again.');
    } else if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    } else {
      throw new Error('Unable to fetch hospitals. Please try again later.');
    }
  }
};

/**
 * Get user's current location using browser geolocation API
 * @returns {Promise<{lat: number, lon: number}>} User's coordinates
 */
export const getUserLocation = () => {
  // Try browser geolocation with a retry and fallback to IP-based lookup
  return new Promise(async (resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser.'));
      return;
    }

    const geolocationAttempt = (opts) => new Promise((res, rej) => {
      navigator.geolocation.getCurrentPosition(
        (position) => res({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
          accuracy: position.coords.accuracy
        }),
        (error) => rej(error),
        opts
      );
    });

    // First attempt: high accuracy, 10s timeout
    try {
      const first = await geolocationAttempt({ enableHighAccuracy: true, timeout: 10000, maximumAge: 0 });
      resolve(first);
      return;
    } catch (err) {
      // If permission denied, do not try further automatic fallbacks
      if (err && err.code === err.PERMISSION_DENIED) {
        reject(new Error('Unable to get your location. Please allow location access in your browser settings.'));
        return;
      }

      // If timed out or position unavailable, try a softer second attempt
      try {
        const second = await geolocationAttempt({ enableHighAccuracy: false, timeout: 20000, maximumAge: 60000 });
        resolve(second);
        return;
      } catch (err2) {
        // If still failing, attempt an IP-based fallback (approximate)
        try {
          const ipResp = await axios.get('https://ipapi.co/json/');
          const data = ipResp.data || {};
          if (data && typeof data.latitude === 'number' && typeof data.longitude === 'number') {
            resolve({ lat: data.latitude, lon: data.longitude, accuracy: null, source: 'ip' });
            return;
          }

          // ipapi sometimes returns strings
          if (data && data.latitude && data.longitude) {
            const lat = parseFloat(data.latitude);
            const lon = parseFloat(data.longitude);
            if (!isNaN(lat) && !isNaN(lon)) {
              resolve({ lat, lon, accuracy: null, source: 'ip' });
              return;
            }
          }
        } catch (ipErr) {
          // ignore and fall through to final error
        }

        // Build a helpful final message based on last error
        let finalMessage = 'Unable to get your location. ';
        if (err2 && err2.code === err2.TIMEOUT) {
          finalMessage += 'Location request timed out.';
        } else if (err2 && err2.code === err2.POSITION_UNAVAILABLE) {
          finalMessage += 'Location information is unavailable.';
        } else {
          finalMessage += 'Please check your device location settings and browser permissions.';
        }

        reject(new Error(finalMessage));
        return;
      }
    }
  });
};





