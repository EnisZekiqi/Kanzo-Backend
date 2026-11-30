import type { JwtPayload } from "jsonwebtoken";

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload & {
        id?: string;
        purpose?: string;
        companyId?: string;
      };
    }
  }
}

export {};
