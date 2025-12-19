/**
 * File processing utilities for chat file uploads
 */
import axios from 'axios';

/**
 * Convert image file to base64 string
 * @param {File} file - Image file
 * @returns {Promise<string>} Base64 encoded string
 */
export const imageToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result.split(',')[1]; // Remove data:image/...;base64, prefix
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};

/**
 * Extract text from PDF file using backend API
 * @param {File} file - PDF file
 * @returns {Promise<string>} Extracted text
 */
export const extractTextFromPDF = async (file) => {
  try {
    const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await axios.post(`${API_BASE_URL}/api/extract-text`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      timeout: 60000 // 60 seconds for large files
    });
    
    return response.data.text || 'No text content found in PDF.';
  } catch (error) {
    console.error('Error extracting text from PDF:', error);
    throw new Error('Failed to extract text from PDF. Please ensure the file is a valid PDF.');
  }
};

/**
 * Extract text from DOC/DOCX file using backend API
 * @param {File} file - DOC/DOCX file
 * @returns {Promise<string>} Extracted text
 */
export const extractTextFromDOC = async (file) => {
  try {
    const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await axios.post(`${API_BASE_URL}/api/extract-text`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      timeout: 60000 // 60 seconds for large files
    });
    
    return response.data.text || 'No text content found in document.';
  } catch (error) {
    console.error('Error extracting text from DOC:', error);
    throw new Error('Failed to extract text from document. Please ensure the file is a valid Word document.');
  }
};

/**
 * Read text file content
 * @param {File} file - Text file
 * @returns {Promise<string>} File content
 */
export const readTextFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
    reader.readAsText(file);
  });
};

/**
 * Process uploaded file and extract content
 * @param {File} file - File to process
 * @returns {Promise<{type: string, content: string, fileName: string, mimeType: string, fileSize: number}>}
 */
export const processFile = async (file) => {
  const fileName = file.name;
  const fileType = file.type;
  const fileExtension = fileName.split('.').pop()?.toLowerCase();
  const fileSize = file.size;

  // Image files
  if (fileType.startsWith('image/')) {
    const base64 = await imageToBase64(file);
    return {
      type: 'image',
      content: base64,
      fileName,
      mimeType: fileType,
      fileExtension,
      fileSize
    };
  }

  // PDF files
  if (fileType === 'application/pdf' || fileExtension === 'pdf') {
    const text = await extractTextFromPDF(file);
    return {
      type: 'pdf',
      content: text,
      fileName,
      mimeType: fileType,
      fileExtension,
      fileSize
    };
  }

  // DOC/DOCX files
  if (
    fileType === 'application/msword' ||
    fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    fileExtension === 'doc' ||
    fileExtension === 'docx'
  ) {
    const text = await extractTextFromDOC(file);
    return {
      type: 'doc',
      content: text,
      fileName,
      mimeType: fileType,
      fileExtension,
      fileSize
    };
  }

  // Text files
  if (fileType.startsWith('text/') || fileExtension === 'txt') {
    const text = await readTextFile(file);
    return {
      type: 'text',
      content: text,
      fileName,
      mimeType: fileType,
      fileExtension,
      fileSize
    };
  }

  // Unsupported file type
  throw new Error(`Unsupported file type: ${fileType}. Supported formats: Images (JPG, PNG, etc.), PDF, DOC, DOCX, TXT.`);
};

/**
 * Get file size in human-readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} Formatted file size
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

