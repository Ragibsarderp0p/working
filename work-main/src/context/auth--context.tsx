
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useToast } from "@/hooks/use-toast";
import { User } from '@/lib/types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signup: (phone: string, password: string, name: string, email: string) => Promise<User | null>;
  login: (phone: string, password: string) => Promise<any>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_URL = 'https://purchase.bdbrain.workers.dev/';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useLocalStorage<User | null>('user', null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    setLoading(false);
  }, []);

  const signup = async (phone: string, password: string, name: string, email: string) => {
    
    // First, check if user already exists
    const searchResponse = await fetch(`${API_URL}?phone=${phone}`);

    if (searchResponse.ok) {
        const responseText = await searchResponse.text();
        if (responseText && responseText !== '0') {
            throw new Error('An account with this phone number already exists. Please log in.');
        }
    }
    
    // If not, proceed with signup
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: "save", email, password, name, phone, purchases: [] }),
    });

    const responseText = await response.text();

    if (responseText !== "1") {
        throw new Error('Signup failed on the server.');
    }
    
    const newUser: User = {
        id: phone,
        name,
        email,
        phone,
    };
    setUser(newUser);
    
    return newUser;
  };

  const login = async (phone: string, password: string) => {
    const response = await fetch(`${API_URL}?phone=${phone}`);
    
    if (!response.ok) {
        if(response.status === 404) {
             throw new Error('No account found with this phone number.');
        }
        throw new Error('Failed to connect to the server. Please try again.');
    }

    const responseText = await response.text();
    if (!responseText || responseText === '0') {
        throw new Error('No account found with this phone number.');
    }

    try {
        const data = JSON.parse(responseText);
        if (data.password !== password) {
            throw new Error('Incorrect password. Please try again.');
        }

        const loggedInUser: User = {
            id: data.phone,
            name: data.name,
            email: data.email,
            phone: data.phone,
        };
        setUser(loggedInUser);
        return loggedInUser;
    } catch(e) {
        console.error("Login data parsing error:", e);
        throw new Error('Failed to process login data. The account may be corrupted.');
    }
  };

  const logout = () => {
    setUser(null);
    toast({ title: 'Logged Out', description: "You have been successfully logged out." });
  };

  const value = {
    user,
    loading,
    signup,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
