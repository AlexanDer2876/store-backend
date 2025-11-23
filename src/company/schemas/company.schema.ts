// src/company/schemas/company.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Company {
  @Prop({ required: true }) name: string;
  @Prop({ unique: true, required: true }) email: string; // login de vendedor
  @Prop({ required: true }) passwordHash: string; // bcrypt
  @Prop() description?: string;
  @Prop() logo?: string;
}
export type CompanyDocument = Company & Document;
export const CompanySchema = SchemaFactory.createForClass(Company);
