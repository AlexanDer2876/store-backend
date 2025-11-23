// src/users/dto/user-output.dto.ts
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { UserRole } from '../schemas/user.schemas';

@ObjectType()
export class UserOutputDto {
  @Field(() => ID)
  id!: string;

  @Field(() => String)
  email!: string;

  @Field(() => String, { nullable: true })
  name?: string | null;

  @Field(() => String, { nullable: true })
  phone?: string | null;

  @Field(() => [UserRole])
  roles!: UserRole[];
}
