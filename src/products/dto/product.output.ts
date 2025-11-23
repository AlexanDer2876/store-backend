import { Field, ID, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class ProductOutput {
  @Field(() => ID)
  id!: string;

  @Field()
  name!: string;

  @Field({ nullable: true })
  description?: string;

  @Field(() => Int)
  price!: number;

  @Field(() => Int, { nullable: true })
  stock?: number;

  @Field({ nullable: true })
  imageUrl?: string;

  @Field()
  ownerId!: string;
}
