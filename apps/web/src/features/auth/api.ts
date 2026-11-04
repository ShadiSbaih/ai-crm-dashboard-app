import type { AuthResult, LoginInput, ProfileInput, RegisterInput, User } from '@crm/contracts';
import { request } from '../../shared/lib/http';
export const authApi = {
  login: (data: LoginInput) => request<AuthResult>({ method: 'POST', url: '/auth/login', data }),
  register: (data: RegisterInput) =>
    request<AuthResult>({ method: 'POST', url: '/auth/register', data }),
  me: () => request<User>({ url: '/auth/me' }),
  updateProfile: (data: ProfileInput) =>
    request<User>({ method: 'PATCH', url: '/auth/profile', data }),
};
