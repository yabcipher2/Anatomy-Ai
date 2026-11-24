import { UserRole } from '@prisma/client';

export interface RegisterUserDto {
  fullName: string;
  email: string;
  password: string;
  preferredLanguage?: string;
}

export interface LoginUserDto {
  email: string;
  password: string;
}

export interface UserResponse {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  preferredLanguage: string;
  profileImage: string | null;
  isActive: boolean;
  createdAt: Date;
}

export interface AuthResponse {
  user: UserResponse;
  token: string;
}
