// src/products/products.resolver.ts
import { UseGuards } from '@nestjs/common';
import {
  Query,
  Mutation,
  Args,
  Context,
  Resolver, // 👈 IMPORTANTE
} from '@nestjs/graphql';

import { ProductsService } from './products.service';

import { GqlAuthGuard } from '../auth/gql-auth.guard';
import { CompanyOnlyGuard } from '../common/guards/company-only.guard';
import { ProductOutput } from './dto/product.output';
import { CreateProductInput } from './dto/create-product.input';
import { UpdateProductInput } from './dto/update-product.input';

// Tipo local para el user del contexto
type AuthContext = {
  sub: string;
  email: string;
  kind: 'company' | 'user';
};

@Resolver(() => ProductOutput) // 👈 ESTO ES LO QUE FALTABA
export class ProductsResolver {
  constructor(private readonly svc: ProductsService) {}

  // Catálogo público
  @Query(() => [ProductOutput])
  products() {
    // ahora this.svc ya NO es undefined
    return this.svc.findPublic();
  }

  @UseGuards(GqlAuthGuard, CompanyOnlyGuard)
  @Query(() => [ProductOutput])
  myProducts(@Context() ctx: { req: { user?: AuthContext } }) {
    const auth = ctx.req.user!;
    return this.svc.findByCompany(auth.sub);
  }

  @UseGuards(GqlAuthGuard, CompanyOnlyGuard)
  @Mutation(() => ProductOutput)
  createProduct(
    @Context() ctx: { req: { user?: AuthContext } },
    @Args('input') input: CreateProductInput,
  ) {
    const auth = ctx.req.user!;
    return this.svc.create(auth.sub, input);
  }

  @UseGuards(GqlAuthGuard, CompanyOnlyGuard)
  @Mutation(() => ProductOutput)
  updateProduct(
    @Context() ctx: { req: { user?: AuthContext } },
    @Args('id') id: string,
    @Args('input') input: UpdateProductInput,
  ) {
    const auth = ctx.req.user!;
    return this.svc.update(auth.sub, id, input);
  }

  @UseGuards(GqlAuthGuard, CompanyOnlyGuard)
  @Mutation(() => Boolean)
  deleteProduct(
    @Context() ctx: { req: { user?: AuthContext } },
    @Args('id') id: string,
  ) {
    const auth = ctx.req.user!;
    return this.svc.remove(auth.sub, id);
  }
}
