import axios from "axios";

// Backend API URL
const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

// Function to clean markdown formatting from text
const cleanMarkdown = (text) => {
  if (!text) return text;

  // Remove markdown bold (**text**)
  let cleaned = text.replace(/\*\*(.*?)\*\*/g, "$1");

  // Remove markdown italic (*text* or _text_)
  cleaned = cleaned.replace(/\*(.*?)\*/g, "$1");
  cleaned = cleaned.replace(/_(.*?)_/g, "$1");

  // Remove markdown headers (# ## ###)
  cleaned = cleaned.replace(/^#{1,6}\s+/gm, "");

  // Remove markdown code blocks (```code```)
  cleaned = cleaned.replace(/```[\s\S]*?```/g, "");

  // Remove markdown inline code (`code`)
  cleaned = cleaned.replace(/`([^`]+)`/g, "$1");

  return cleaned;
};

/**
 * Send a chat message to the backend
 * @param {string} message - User's message
 * @param {string} mode - 'normal' or 'ayurveda'
 * @param {Array} conversationHistory - Previous messages for context
 * @param {Object} fileContent - Processed file content (optional)
 * @returns {Promise<string>} AI response
 */
export const sendChatMessage = async (
  message,
  mode = "normal",
  conversationHistory = [],
  fileContent = null
) => {
  if (!message || !message.trim()) {
    throw new Error("Please enter a message.");
  }

  try {
    const apiUrl = `${API_BASE_URL}/api/chat`;
    console.log("Sending chat message:", {
      message,
      mode,
      hasFile: !!fileContent,
    });

    // If the processed file contains the original raw File (rawFile), send multipart/form-data
    if (fileContent && fileContent.rawFile) {
      const form = new FormData();
      form.append("file", fileContent.rawFile);
      form.append("message", message.trim());
      form.append("mode", mode);
      form.append("conversationHistory", JSON.stringify(conversationHistory.slice(-10)));

      const response = await axios.post(apiUrl, form, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        timeout: 120000,
      });

      console.log("Chat response received (multipart):", {
        status: response.status,
        hasResponse: !!response.data?.response,
      });

      if (!response.data || !response.data.response) {
        throw new Error("Invalid response from server. Please try again.");
      }

      const cleanedResponse = cleanMarkdown(response.data.response);
      return cleanedResponse;
    }

    const requestBody = {
      message: message.trim(),
      mode: mode,
      conversationHistory: conversationHistory.slice(-10), // Send last 10 messages for context
    };

    // Add file content if available (no raw file)
    if (fileContent) {
      requestBody.fileContent = {
        type: fileContent.type,
        content: fileContent.content,
        fileName: fileContent.fileName,
        mimeType: fileContent.mimeType,
      };
    }

    const response = await axios.post(apiUrl, requestBody, {
      headers: {
        "Content-Type": "application/json",
      },
      timeout: 120000, // 120 second timeout for file processing
    });

    console.log("Chat response received:", {
      status: response.status,
      hasResponse: !!response.data?.response,
    });

    if (!response.data || !response.data.response) {
      throw new Error("Invalid response from server. Please try again.");
    }

    // Clean markdown formatting from the response
    const cleanedResponse = cleanMarkdown(response.data.response);
    return cleanedResponse;
  } catch (error) {
    console.error("Chat API Error:", error.response?.data || error.message);

    // Handle different error types
    if (error.code === "ECONNABORTED") {
      throw new Error("Request timeout. Please try again.");
    } else if (
      error.code === "ERR_NETWORK" ||
      error.message.includes("Network Error")
    ) {
      throw new Error(
        "Unable to connect to the server. Please make sure the backend server is running."
      );
    } else if (error.response?.status === 400) {
      throw new Error(
        error.response.data.error ||
          "Invalid request. Please provide a valid message."
      );
    } else if (error.response?.status === 401) {
      throw new Error(
        "Invalid API key. Please check your server configuration."
      );
    } else if (error.response?.status === 429) {
      throw new Error(
        "Rate limit exceeded. Please try again in a few moments."
      );
    } else if (error.response?.status === 503) {
      throw new Error("Service temporarily unavailable. Please try again.");
    } else if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    } else {
      throw new Error("Unable to get response. Please try again later.");
    }
  }
};
