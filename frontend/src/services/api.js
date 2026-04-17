import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:4000"
});

// Interceptor to track rate limits and debug connection issues
API.interceptors.response.use(
  (response) => {
    console.log(`[API success] ${response.config.method.toUpperCase()} ${response.config.url}`, response.data);
    
    // Extract rate limit info from headers (Axios lowercases these)
    const remaining = response.headers["ratelimit-remaining"] || response.headers["x-ratelimit-remaining"];
    const limit = response.headers["ratelimit-limit"] || response.headers["x-ratelimit-limit"];
    
    if (remaining !== undefined) {
      window.dispatchEvent(new CustomEvent("ratelimit-update", { 
        detail: { remaining, limit } 
      }));
    }
    return response;
  },
  (error) => {
    const method = error.config?.method?.toUpperCase() || "REQ";
    const url = error.config?.url || "URL";

    console.error(`[API Error] ${method} ${url}:`, {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });

    if (error.response && error.response.status === 429) {
      const message = error.response.data.message || "Too many requests. Please wait.";
      alert(`🚩 RATE LIMIT TRIGGERED!\n\n${message}\n\nThis is the dynamic rate limiter in action on the API Gateway.`);
    }
    
    // If we can't connect at all
    if (!error.response) {
      console.warn("❌ CRITICAL: The API Gateway (localhost:4000) seems unreachable. Is the backend running?");
    }

    return Promise.reject(error);
  }

);

export default API;
