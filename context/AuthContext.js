import React, { createContext, use, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';


export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [userData, setUserData] = useState(null);
    const [Loading, setLoading] = useState(true);

    useEffect(() => {
        const loadUserData = async () => {
            const data = await AsyncStorage.getItem("userData");
            if (data) setUserData(JSON.parse(data));
            setLoading(false);
        };
        loadUserData();
    }, []);

    const login = async (data) => {
        if (!data) return;
        setUserData(data);
        await AsyncStorage.setItem("userData", JSON.stringify(data));
    };
    const logout = async () => {
        setUserData(null);
        await AsyncStorage.removeItem("userData");
    };

    return (
        <AuthContext.Provider value={{ userData, login, logout, Loading }}>
            {children}
        </AuthContext.Provider>
    );
};