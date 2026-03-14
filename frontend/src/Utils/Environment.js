const environments = {
  local: {
    url: "http://localhost:8080", // set you local url here
    socketUrl: "http://localhost:8060", // Socket base
    audioFileUrl: "http://localhost:8080/common-service/uploads" // Socket base

  },
  staging: {
    url: "https://meanstack.smartdatainc.com:9319", // Set your staging URL here
    socketUrl: "https://meanstack.smartdatainc.com:9336",
    audioFileUrl: "https://meanstack.smartdatainc.com:9319/common-service/uploads"

  },
  production: {
    url: "" // Set your production URL here
  }
};

const currentEnv = process.env.REACT_APP_ENV; // Default to local if not set

export const apiUrl = environments[currentEnv].url;
export const socketUrl = environments[currentEnv].socketUrl;
export const audioFileUrl = environments[currentEnv].audioFileUrl;

