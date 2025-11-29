import { Role } from '../common/constants/meta-keys';

interface ResponseUser {
  sub: number;
  roles: Role[];
}

declare global {
  namespace Express {
    interface Request {
      user?: ResponseUser;
    }
  }
}
