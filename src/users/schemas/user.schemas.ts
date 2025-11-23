import { Field, ObjectType, ID, registerEnumType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
}
registerEnumType(UserRole, { name: 'UserRole' });

@Schema({ timestamps: true })
@ObjectType()
export class User {
  @Field(() => ID)
  _id!: string;

  @Prop({ required: true, unique: true, index: true })
  @Field()
  email!: string;

  @Prop({ required: false })
  @Field({ nullable: true })
  name?: string;

  @Prop({ required: false })
  @Field({ nullable: true })
  phone?: string;

  /** hash guardado; no se expone en GraphQL */
  @Prop({ required: true, select: false })
  passwordHash!: string;

  @Prop({ type: [String], enum: UserRole, default: [UserRole.USER] })
  @Field(() => [UserRole])
  roles!: UserRole[];

  @Prop({ type: Types.ObjectId, ref: 'Company', required: false })
  @Field(() => ID, { nullable: true })
  companyId?: Types.ObjectId;
}

export type UserDocument = User & Document;
export const UserSchema = SchemaFactory.createForClass(User);
