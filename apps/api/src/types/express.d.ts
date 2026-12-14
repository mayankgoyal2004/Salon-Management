import type { Request } from 'express';

export type AuthUser = {
  id: string;
  email: string | null;
  fullName: string;
  role: string;
  salonId: string;
  branchIds: string[];
  permissions: string[];
};

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export {};
