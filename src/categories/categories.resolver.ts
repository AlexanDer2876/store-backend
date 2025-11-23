import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { CategoriesService } from './categories.service';
import { CreateCategoryInput, UpdateCategoryInput } from './dto/category.input';
import { CategoryOutput } from './dto/category.output';
import { UseGuards } from '@nestjs/common';
import { GqlAuthGuard } from 'src/auth/gql-auth.guard';
import { Roles } from 'src/auth/roles.decorator';
import { RolesGuard } from 'src/auth/roles.guard';
import { UserRole } from 'src/users/schemas/user.schemas';

function mapOut(doc: any): CategoryOutput {
  return {
    id: doc._id.toString(),
    name: doc.name,
    slug: doc.slug ?? null,
    description: doc.description ?? null,
  };
}

@Resolver(() => CategoryOutput)
export class CategoriesResolver {
  constructor(private readonly categories: CategoriesService) {}

  @Query(() => [CategoryOutput])
  categoriesAll(): Promise<CategoryOutput[]> {
    return this.categories.findAll().then((list) => list.map(mapOut));
  }

  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Mutation(() => CategoryOutput)
  createCategory(
    @Args('input') input: CreateCategoryInput,
  ): Promise<CategoryOutput> {
    return this.categories.create(input).then(mapOut);
  }

  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Mutation(() => CategoryOutput)
  updateCategory(
    @Args('input') input: UpdateCategoryInput,
  ): Promise<CategoryOutput> {
    return this.categories.update(input).then(mapOut);
  }

  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Mutation(() => Boolean)
  removeCategory(@Args('id') id: string): Promise<boolean> {
    return this.categories.remove(id);
  }
}
