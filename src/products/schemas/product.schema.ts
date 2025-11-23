import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ObjectType, Field, ID, Float, Int } from '@nestjs/graphql';

export type ProductDocument = Product & Document;

@Schema({ timestamps: true })
@ObjectType()
export class Product {
  @Field(() => ID)
  _id: string; // GraphQL lo expone como string

  @Prop({ required: true, trim: true })
  @Field()
  name!: string;

  @Prop({ default: '' })
  @Field({ nullable: true })
  description?: string;

  @Prop({ type: Number, required: true, min: 0 })
  @Field(() => Float)
  price!: number;

  @Prop({ type: Number, default: 0, min: 0 })
  @Field(() => Int)
  stock!: number;

  @Prop({ type: [String], default: [] })
  @Field(() => [String])
  images!: string[];

  // dueño (el admin que crea el producto)
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  @Field(() => ID)
  ownerId!: string;

  // opcional: si más adelante ligas a “empresa/tienda”
  @Prop({ type: Types.ObjectId, ref: 'Company', required: false })
  @Field(() => ID, { nullable: true })
  companyId?: string;

  @Field(() => Date)
  createdAt!: Date;

  @Field(() => Date)
  updatedAt!: Date;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
