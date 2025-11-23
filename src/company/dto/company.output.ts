import { Field, ID, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class CompanyOutput {
  @Field(() => ID)
  id!: string;

  @Field()
  name!: string;

  @Field()
  email!: string;
}
