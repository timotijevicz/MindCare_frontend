export interface User {
    id: string;
    email: string;
    fullName: string;
    role: 'client' | 'therapist' | 'admin';
    isAnonymous: boolean;
    createdAt: Date;
    lastLogin?: Date;
    profileImage?: string;
    therapistId?: string;
    preferences?: UserPreferences;
}

export interface UserPreferences {
    theme?: 'light' | 'dark' | 'system';
    notificationsEnabled: boolean;
    dailyReminderTime?: string;
    language: string;
    anonymousMode: boolean;
}

export interface LoginRequest {
    email: string;
    password: string;
    rememberMe: boolean;
}

export interface RegisterRequest {
    fullName: string;
    email: string;
    password: string;
    role: 'client' | 'therapist';
    anonymous: boolean;
    terms: boolean;
}

export interface AuthResponse {
    success: boolean;
    user?: User;
    token?: string;
    message?: string;
    errors?: string[];
}
