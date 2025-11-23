import { UserRole } from 'src/users/schemas/user.schemas';

export interface CurrentUserPayload {
  sub: string;
  email: string;
  name?: string | null;
  roles: UserRole[];
}
