import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ObjectType, Field, ID } from '@nestjs/graphql';

export type CategoryDocument = Category & Document;

@ObjectType()
@Schema({ timestamps: true })
export class Category {
  @Field(() => ID)
  _id!: Types.ObjectId;

  @Prop({ required: true, unique: true, trim: true })
  @Field()
  name!: string;

  @Prop({ trim: true })
  @Field({ nullable: true })
  slug?: string;

  @Prop({ trim: true })
  @Field({ nullable: true })
  description?: string;
}

export const CategorySchema = SchemaFactory.createForClass(Category);
