import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { Types } from 'mongoose';

import { UsersService } from './users.service';
import { UserOutputDto } from './dto/user-output.dto';

import { CurrentUser } from 'src/auth/current-user.decorator';
import type { CurrentUserPayload } from 'src/auth/current-user-payload.interface'; // ← type import

import { GqlAuthGuard } from 'src/auth/gql-auth.guard';
import { Roles } from 'src/auth/roles.decorator';
import { RolesGuard } from 'src/auth/roles.guard';
import { UserRole, type User, type UserDocument } from './schemas/user.schemas';
import { mapUserToDto } from './mappers/user.mapper';
import { UpdateMyProfileInput } from './dto/update-my-profile.input';

type LeanUser = Omit<User, keyof Document> & { _id: Types.ObjectId };

@Resolver(() => UserOutputDto)
export class UsersResolver {
  constructor(private readonly usersService: UsersService) {}

  @Query(() => String)
  usersPing(): string {
    return 'users ok';
  }

  /** Perfil propio (requiere login) */
  @UseGuards(GqlAuthGuard)
  @Query(() => UserOutputDto, { name: 'me' })
  async me(@CurrentUser() user: CurrentUserPayload): Promise<UserOutputDto> {
    const found = await this.usersService.findById(user.sub);
    // si no existe en DB, igual devolvemos payload mínimo
    return (
      found ?? {
        id: user.sub,
        email: user.email,
        name: user.name ?? null,
        phone: null,
        roles: (user.roles ?? [UserRole.USER]) as UserRole[],
      }
    );
  }

  /** Buscar usuario por email (solo ADMIN) */
  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Query(() => UserOutputDto, { nullable: true })
  async user(@Args('email') email: string): Promise<UserOutputDto | null> {
    const found = await this.usersService.findByEmail(email);
    if (!found) return null;
    // found es Document; pásalo por mapper
    return mapUserToDto(found as unknown as LeanUser | UserDocument);
  }

  /** Listar usuarios (USER o ADMIN). Ajusta la lógica en service según rol si quieres filtrar. */
  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles(UserRole.USER, UserRole.ADMIN)
  @Query(() => [UserOutputDto])
  async users(): Promise<UserOutputDto[]> {
    const all = await this.usersService.findAll({} as any); // si tu service no usa el current, puedes quitar el arg
    return all.map((u) =>
      mapUserToDto(u as unknown as LeanUser | UserDocument),
    );
  }

  /** Actualizar mi perfil (requiere login) */
  @UseGuards(GqlAuthGuard)
  @Mutation(() => UserOutputDto)
  async updateMyProfile(
    @CurrentUser() current: CurrentUserPayload,
    @Args('input') input: UpdateMyProfileInput,
  ): Promise<UserOutputDto> {
    const updated = await this.usersService.update(current.sub, input, current);
    return mapUserToDto(updated as unknown as LeanUser | UserDocument);
  }

  /** Actualizar otro usuario (solo ADMIN) */
  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Mutation(() => UserOutputDto)
  async updateUser(
    @Args('id') id: string,
    @Args('input') input: UpdateMyProfileInput,
    @CurrentUser() current: CurrentUserPayload,
  ): Promise<UserOutputDto> {
    const updated = await this.usersService.update(id, input, current);
    return mapUserToDto(updated as unknown as LeanUser | UserDocument);
  }

  /** Eliminar usuario (solo ADMIN) */
  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Mutation(() => Boolean)
  async removeUser(
    @Args('id') id: string,
    @CurrentUser() current: CurrentUserPayload,
  ): Promise<boolean> {
    await this.usersService.remove(id, current);
    return true;
  }
}
