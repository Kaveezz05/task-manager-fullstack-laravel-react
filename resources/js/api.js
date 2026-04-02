import axios from 'axios';

const TOKEN_STORAGE_KEY = 'task_manager_token';

const api = axios.create({
    baseURL: '/api',
    headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
    },
});

export function getStoredToken() {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setAuthToken(token) {
    if (token) {
        window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
        api.defaults.headers.common.Authorization = `Bearer ${token}`;
        return;
    }

    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    delete api.defaults.headers.common.Authorization;
}

setAuthToken(getStoredToken());

export default api;
