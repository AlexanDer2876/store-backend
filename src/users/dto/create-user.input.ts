import { Field, InputType } from '@nestjs/graphql';
import { IsEmail, MinLength, IsOptional, IsEnum } from 'class-validator';
import { UserRole } from '../schemas/user.schemas';

@InputType()
export class CreateUserInput {
  @Field({ nullable: true })
  @IsOptional()
  name?: string;

  @Field()
  @IsEmail()
  email!: string;

  @Field()
  @MinLength(6)
  password!: string;

  @Field(() => UserRole, { nullable: true })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}
