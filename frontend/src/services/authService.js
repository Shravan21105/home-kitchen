import axios from 'axios';

const API_URL = 'http://localhost:8080/auth';

export const loginAdmin = async (username, password) => {

    const response = await axios.post(
        `${API_URL}/login`,
        {
            username,
            password,
        }
    );

    if (response.data.token) {

        localStorage.setItem(
            'token',
            response.data.token
        );

        localStorage.setItem(
            'admin',
            JSON.stringify(response.data)
        );
    }

    return response.data;
};

export const logoutAdmin = () => {

    localStorage.removeItem('token');
    localStorage.removeItem('admin');
};

export const getToken = () => {

    return localStorage.getItem('token');
};

export const isAuthenticated = () => {

    return !!localStorage.getItem('token');
};