import { Injectable, UnauthorizedException } from '@nestjs/common';
import { type NewPharmacist } from '../db/schema';
import { JwtService } from '@nestjs/jwt';
import { PharmacistService } from '../pharmacist/pharmacist.service';
import { hash, compareSync, compare } from 'bcrypt';
import { Role } from '../common/constants/meta-keys';

@Injectable()
export class AuthService {
  constructor(
    private readonly pharmacistService: PharmacistService,
    private readonly jwtService: JwtService,
  ) {}

  async signIn(
    email: string,
    pass: string,
  ): Promise<{ accessToken: string; roles: Role[] }> {
    const { pharmacist, admin } =
      await this.pharmacistService.getByEmail(email);
    const isAdmin = !!admin?.pharmacistId;
    const roles = [Role.pharmacist, ...(isAdmin ? [Role.Admin] : [])];

    if (!compareSync(pass, pharmacist.password)) {
      throw new UnauthorizedException();
    }

    const payload = {
      sub: pharmacist.id,
      email: email,
      roles,
    };

    return { accessToken: await this.jwtService.signAsync(payload), roles };
  }

  async signUp(pharmacist: NewPharmacist): Promise<NewPharmacist> {
    return await this.pharmacistService.create(pharmacist);
  }
}
