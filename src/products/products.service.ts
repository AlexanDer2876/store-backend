// src/products/products.service.ts
import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Product, ProductDocument } from './schemas/product.schema';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private model: Model<ProductDocument>,
  ) {}

  findPublic() {
    return this.model.find().sort({ createdAt: -1 });
  }

  findByCompany(companyId: string) {
    return this.model.find({ companyId }).sort({ createdAt: -1 });
  }

  create(companyId: string, input: any) {
    return this.model.create({
      ...input,
      ownerId: companyId,
    });
  }

  async update(companyId: string, id: string, input: any) {
    const prod = await this.model.findById(id);
    if (!prod) throw new NotFoundException();
    if (String(prod.companyId) !== String(companyId))
      throw new ForbiddenException();
    Object.assign(prod, input);
    return prod.save();
  }

  async remove(companyId: string, id: string) {
    const prod = await this.model.findById(id);
    if (!prod) throw new NotFoundException();
    if (String(prod.companyId) !== String(companyId))
      throw new ForbiddenException();
    await prod.deleteOne();
    return true;
  }
}
