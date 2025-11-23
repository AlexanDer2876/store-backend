import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { CreateUserInput } from './dto/create-user.input';
import { User, UserDocument, UserRole } from './schemas/user.schemas';
import { mapUserToDto } from './mappers/user.mapper';
import { UserOutputDto } from './dto/user-output.dto';
import type { CurrentUserPayload } from 'src/auth/current-user-payload.interface';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  /** usado por AuthService.signUp */
  async create(input: CreateUserInput): Promise<UserOutputDto> {
    const exists = await this.userModel.findOne({ email: input.email }).lean();
    if (exists) throw new ConflictException('Email already registered');

    const passwordHash = await bcrypt.hash(input.password, 10);

    const created = await this.userModel.create({
      email: input.email,
      name: input.name,
      passwordHash,
      roles: [UserRole.USER], // por defecto USER
    });

    // created es un Document; conviértelo a objeto plano para el mapper
    return mapUserToDto(created.toObject());
  }

  findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  findByEmailWithPassword(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).select('+passwordHash').exec();
  }

  async findById(id: string): Promise<UserOutputDto | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    const doc = await this.userModel.findById(id).lean();
    return doc ? mapUserToDto(doc as any) : null;
  }

  async findAll(current: CurrentUserPayload): Promise<UserDocument[]> {
    // para ahora, retorna todos (ajusta luego por rol)
    return this.userModel.find().exec();
  }

  async update(
    id: string,
    input: Partial<User>,
    _current: CurrentUserPayload,
  ): Promise<UserDocument> {
    const updated = await this.userModel
      .findByIdAndUpdate(id, input, { new: true })
      .exec();
    if (!updated) throw new ConflictException('User not found');
    return updated;
  }

  async remove(id: string, _current: CurrentUserPayload): Promise<void> {
    const removed = await this.userModel.findByIdAndDelete(id).exec();
    if (!removed) throw new ConflictException('User not found');
  }

  async attachCompany(
    userId: string,
    companyId: string | Types.ObjectId,
  ): Promise<void> {
    const _companyId =
      typeof companyId === 'string' ? new Types.ObjectId(companyId) : companyId;
    await this.userModel.updateOne(
      { _id: new Types.ObjectId(userId) },
      { $set: { companyId: _companyId } },
    );
  }
}
