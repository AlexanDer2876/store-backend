// src/auth/dto/inputs.ts
import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class SignUpCompanyInput {
  @Field() name: string;
  @Field() email: string;
  @Field() password: string;
}
@InputType()
export class SignInCompanyInput {
  @Field() email: string;
  @Field() password: string;
}

@InputType()
export class SignUpUserInput {
  @Field() email: string;
  @Field() password: string;
  @Field({ nullable: true }) name?: string;
}
@InputType()
export class SignInUserInput {
  @Field() email: string;
  @Field() password: string;
}
