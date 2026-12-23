/**
 * OPTIONAL JWT AUTH GUARD — optional-jwt-auth.guard.ts
 *
 * Pour les routes publiques qui affichent un petit plus aux utilisateurs
 * connectés (ex : le cœur rouge sur les recettes déjà en favoris).
 *
 * - Pas de token → la requête passe, req.user reste vide (visiteur)
 * - Token présent → vérification normale, comme JwtAuthGuard
 *   (un token expiré renvoie 401, et le frontend le renouvelle tout seul)
 */

import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    if (!request.headers.authorization) return true;
    return super.canActivate(context);
  }
}
