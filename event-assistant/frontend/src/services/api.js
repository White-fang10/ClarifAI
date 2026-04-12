import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

export const uploadDocument = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await axios.post(`${API_URL}/upload`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export const queryAssistant = async (question) => {
    const response = await axios.post(`${API_URL}/query`, { question });
    return response.data;
};
