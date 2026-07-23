import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export const api = axios.create({
  baseURL: API_BASE_URL,
});

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    return;
  }

  delete api.defaults.headers.common.Authorization;
}

export function getErrorMessage(error, fallbackMessage) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    fallbackMessage
  );
}

export function resolveImageUrl(imageUrl) {
  if (!imageUrl) {
    return 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=clean%20minimal%20product%20placeholder%20for%20e-commerce%20catalog%2C%20neutral%20background%2C%20realistic%20studio%20lighting&image_size=square_hd';
  }

  return imageUrl.startsWith('http') ? imageUrl : `${API_BASE_URL}${imageUrl}`;
}
