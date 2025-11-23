import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Category, CategoryDocument } from './schemas/category.schema';
import { CreateCategoryInput, UpdateCategoryInput } from './dto/category.input';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name) private readonly cat: Model<CategoryDocument>,
  ) {}

  async create(input: CreateCategoryInput): Promise<CategoryDocument> {
    const exists = await this.cat.findOne({ name: input.name }).lean();
    if (exists) throw new ConflictException('Category name already exists');

    return this.cat.create({
      name: input.name,
      slug: input.slug ?? input.name.toLowerCase().replace(/\s+/g, '-'),
      description: input.description ?? null,
    });
  }

  findAll(): Promise<CategoryDocument[]> {
    return this.cat.find().sort({ name: 1 }).lean().exec();
  }

  async update(input: UpdateCategoryInput): Promise<CategoryDocument> {
    const { id, ...rest } = input;
    const updated = await this.cat
      .findByIdAndUpdate(new Types.ObjectId(id), rest, { new: true })
      .lean();
    if (!updated) throw new NotFoundException('Category not found');
    return updated as any;
  }

  async remove(id: string): Promise<boolean> {
    const res = await this.cat
      .deleteOne({ _id: new Types.ObjectId(id) })
      .exec();
    return res.deletedCount === 1;
  }
}
