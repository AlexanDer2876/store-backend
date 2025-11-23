// import { Resolver, Mutation, Args } from '@nestjs/graphql';
// import { AuthService } from './auth.service';
// import { SignUpInput, SignInInput } from './dto/auth.input';
// import { AuthPayload } from './dto/auth.output';

// @Resolver()
// export class AuthResolver {
//   constructor(private readonly auth: AuthService) {}

//   @Mutation(() => AuthPayload)
//   signUp(@Args('input') input: SignUpInput): Promise<AuthPayload> {
//     return this.auth.signUp(input);
//   }

//   @Mutation(() => AuthPayload)
//   signIn(@Args('input') input: SignInInput): Promise<AuthPayload> {
//     return this.auth.signIn(input.email, input.password);
//   }
// }
// src/auth/auth.resolver.ts
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { AuthService } from './auth.service';

import { UseGuards } from '@nestjs/common';

import { CurrentAuth } from '../common/decorators/current-auth.decorator';
import { AuthPayload } from './dto/auth.output';
import {
  SignUpCompanyInput,
  SignInCompanyInput,
  SignUpUserInput,
  SignInUserInput,
} from './dto/auth.input';
import { GqlAuthGuard } from './gql-auth.guard';

@Resolver()
export class AuthResolver {
  constructor(private auth: AuthService) {}

  @Mutation(() => AuthPayload)
  signUpCompany(@Args('input') input: SignUpCompanyInput) {
    return this.auth.signUpCompany(input);
  }

  @Mutation(() => AuthPayload)
  signInCompany(@Args('input') input: SignInCompanyInput) {
    return this.auth.signInCompany(input);
  }

  @Mutation(() => AuthPayload)
  signUpUser(@Args('input') input: SignUpUserInput) {
    return this.auth.signUpUser(input);
  }

  @Mutation(() => AuthPayload)
  signInUser(@Args('input') input: SignInUserInput) {
    return this.auth.signInUser(input);
  }

  @UseGuards(GqlAuthGuard)
  @Query(() => String)
  whoAmI(@CurrentAuth() auth: any) {
    return `${auth.kind}:${auth.email}`;
  }
}
