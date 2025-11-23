import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Company, CompanyDocument } from './schemas/company.schema';

@Injectable()
export class CompanyService {
  constructor(
    @InjectModel(Company.name)
    private readonly companyModel: Model<CompanyDocument>,
  ) {}

  // Acepta ownerId como string o ObjectId para simplificar llamadas desde Auth
  async create(
    name: string,
    ownerId: string | Types.ObjectId,
  ): Promise<CompanyDocument> {
    const _ownerId =
      typeof ownerId === 'string' ? new Types.ObjectId(ownerId) : ownerId;
    return this.companyModel.create({ name, ownerId: _ownerId });
  }
}
