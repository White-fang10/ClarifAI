import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

export const uploadDocument = async (files) => {
    const formData = new FormData();
    // Append all files under the 'files' key (matches FastAPI List[UploadFile])
    const fileArray = Array.isArray(files) ? files : [files];
    fileArray.forEach(f => formData.append('files', f));

    const response = await axios.post(`${API_URL}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
};

export const queryAssistant = async (question) => {
    const response = await axios.post(`${API_URL}/query`, { question });
    return response.data;
};

export const getEventInfo = async () => {
    const response = await axios.get(`${API_URL}/event-info`);
    return response.data;
};
