import { Types } from 'mongoose';
import { UserRole, type User } from '../schemas/user.schemas';
import { UserOutputDto } from '../dto/user-output.dto';

type LeanUser = Omit<User, keyof Document> & { _id: Types.ObjectId } & {
  email: string;
  name?: string | null;
  phone?: string | null;
  roles: UserRole[];
};

export function mapUserToDto(user: LeanUser | any): UserOutputDto {
  const id =
    user._id instanceof Types.ObjectId ? user._id.toString() : String(user._id);

  return {
    id,
    email: user.email,
    name: user.name ?? null,
    phone: user.phone ?? null,
    roles: (user.roles ?? []) as UserRole[],
  };
}
