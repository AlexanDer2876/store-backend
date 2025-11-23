import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class UpdateMyProfileInput {
  @Field({ nullable: true })
  name?: string;

  @Field({ nullable: true })
  phone?: string;
}
