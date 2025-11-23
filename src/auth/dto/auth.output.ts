import { Field, ObjectType } from '@nestjs/graphql';
import { CompanyOutput } from 'src/company/dto/company.output';
import { UserOutputDto } from 'src/users/dto/user-output.dto';

@ObjectType()
export class AuthPayload {
  @Field()
  accessToken!: string;

  @Field(() => UserOutputDto, { nullable: true })
  user?: UserOutputDto;

  @Field(() => CompanyOutput, { nullable: true })
  company?: CompanyOutput; // 👈 nuevo campo
}
