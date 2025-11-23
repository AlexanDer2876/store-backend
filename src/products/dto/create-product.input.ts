import { InputType, Field, Float, Int } from '@nestjs/graphql';
import { Min, IsOptional, IsArray, ArrayMaxSize } from 'class-validator';

@InputType()
export class CreateProductInput {
  @Field() name!: string;

  @Field({ nullable: true })
  @IsOptional()
  description?: string;

  @Field(() => Float)
  @Min(0)
  price!: number;

  @Field(() => Int, { defaultValue: 0 })
  @Min(0)
  stock!: number;

  @Field(() => [String], { defaultValue: [] })
  @IsArray()
  @ArrayMaxSize(10)
  images!: string[];
}
