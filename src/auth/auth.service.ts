// import {
//   Injectable,
//   BadRequestException,
//   UnauthorizedException,
//   ForbiddenException,
// } from '@nestjs/common';
// import { JwtService } from '@nestjs/jwt';
// import * as bcrypt from 'bcrypt';

// import { UsersService } from 'src/users/users.service';
// import { SignUpInput } from './dto/auth.input';
// import { AuthPayload } from './dto/auth.output';
// import { UserRole } from 'src/users/schemas/user.schemas';
// import { mapUserToDto } from 'src/users/mappers/user.mapper';
// import { CompanyService } from 'src/company/company.service';

// @Injectable()
// export class AuthService {
//   constructor(
//     private readonly users: UsersService,
//     private readonly jwt: JwtService,
//     private readonly companyService: CompanyService,
//   ) {}

//   async signUp(input: SignUpInput): Promise<AuthPayload> {
//     const role: UserRole = (input.role as UserRole) ?? UserRole.USER;

//     if (role === UserRole.ADMIN) {
//       const code = process.env.ADMIN_SIGNUP_CODE;
//       if (!code || input.adminCode !== code) {
//         throw new ForbiddenException('Invalid admin code');
//       }
//     }

//     const exists = await this.users.findByEmail(input.email);
//     if (exists) throw new BadRequestException('Email already registered');

//     const passwordHash = await bcrypt.hash(input.password, 10);

//     const created = await this.users.create({
//       email: input.email,
//       name: input.name,
//       password: input.password, // UsersService hará el hash o aceptará passwordHash; abajo muestro opción
//       // si tu UsersService espera passwordHash, cambia la firma del create
//       // y pásale { passwordHash } en lugar de password.
//       role, // opcional si tu create ya inicializa con USER
//     });
//     if (role === UserRole.ADMIN) {
//       const storeName = input.storeName?.trim() || (input.name ?? 'My Store');
//       const company = await this.companyService.create(storeName, created.id);
//       await this.users.attachCompany(created.id, company.id);
//     }
//     // Si ‘create’ ya devuelve DTO, usa created; si devuelve doc/lean, mapea:
//     const dto = mapUserToDto(created as any);

//     const accessToken = await this.signToken({
//       sub: dto.id,
//       email: dto.email,
//       roles: dto.roles,
//       name: dto.name ?? undefined,
//     });

//     return { accessToken, user: dto };
//   }

//   async signIn(email: string, password: string): Promise<AuthPayload> {
//     const found = await this.users.findByEmailWithPassword(email);
//     if (!found) throw new UnauthorizedException('Invalid credentials');

//     const ok = await bcrypt.compare(password, (found as any).passwordHash);
//     if (!ok) throw new UnauthorizedException('Invalid credentials');

//     const dto = mapUserToDto(found as any);

//     const accessToken = await this.signToken({
//       sub: dto.id,
//       email: dto.email,
//       roles: dto.roles,
//       name: dto.name ?? undefined,
//     });

//     return { accessToken, user: dto };
//   }

//   private signToken(payload: {
//     sub: string;
//     email: string;
//     roles: UserRole[];
//     name?: string;
//   }): Promise<string> {
//     return this.jwt.signAsync(payload, {
//       secret: process.env.JWT_SECRET!,
//       expiresIn: '7d',
//     });
//   }
// }

// src/auth/auth.service.ts
import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Company, CompanyDocument } from '../company/schemas/company.schema';
import { User, UserDocument } from 'src/users/schemas/user.schemas';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(Company.name) private companyModel: Model<CompanyDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  private issue(payload: any) {
    const accessToken = jwt.sign(payload, process.env.JWT_SECRET!, {
      expiresIn: process.env.JWT_EXPIRES ?? '7d',
    });
    return { accessToken };
  }

  // Company
  async signUpCompany(input: {
    name: string;
    email: string;
    password: string;
  }) {
    const exists = await this.companyModel.findOne({ email: input.email });
    if (exists) throw new BadRequestException('Email already used');
    const passwordHash = await bcrypt.hash(input.password, 10);
    await this.companyModel.create({
      name: input.name,
      email: input.email,
      passwordHash,
    });
    return this.signInCompany({ email: input.email, password: input.password });
  }
  async signInCompany(input: { email: string; password: string }) {
    const company = await this.companyModel.findOne({ email: input.email });
    if (!company) throw new UnauthorizedException();
    const ok = await bcrypt.compare(input.password, company.passwordHash);
    if (!ok) throw new UnauthorizedException();
    return this.issue({
      sub: company.id,
      email: company.email,
      kind: 'company',
    });
  }

  // User (cliente)
  async signUpUser(input: { email: string; password: string; name?: string }) {
    const email = input.email.trim().toLowerCase();
    if (!input.password) throw new BadRequestException('Password required');

    const exists = await this.userModel.findOne({ email }).lean();
    if (exists) throw new BadRequestException('Email already used');

    const passwordHash = await bcrypt.hash(input.password, 10);

    await this.userModel.create({
      email,
      passwordHash, // 👈 asegúrate que el schema se llame así
      name: input.name,
    });

    // opcional: auto-login
    return this.signInUser({ email, password: input.password });
  }

  async signInUser(input: { email: string; password: string }) {
    const email = input.email.trim().toLowerCase();
    if (!input.password) throw new UnauthorizedException('Password required');

    // 👇 si en el schema pusiste select:false en passwordHash, PÍDELO
    const user = await this.userModel
      .findOne({ email })
      .select('+passwordHash'); // <-- clave

    if (!user) throw new UnauthorizedException('Invalid credentials');

    // por si acaso, valida que realmente venga el hash
    if (!user.passwordHash) {
      throw new UnauthorizedException('Password not set');
    }

    const ok = await bcrypt.compare(input.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    return this.issue({ sub: user.id, email: user.email, kind: 'user' });
  }
}
