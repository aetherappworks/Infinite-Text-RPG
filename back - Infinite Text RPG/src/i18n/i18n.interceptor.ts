import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { Observable } from 'rxjs';

@Injectable()
export class I18nInterceptor implements NestInterceptor {
  constructor(private i18nService: I18nService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();

    // Detectar idioma da request e armazenar no request
    const lang = this.detectLanguage(request);
    request.i18nLang = lang;

    return next.handle();
  }

  private detectLanguage(request: any): string {
    // 1. Query parameter
    if (request.query?.lang) {
      return request.query.lang;
    }

    // 2. Cookie
    if (request.cookies?.language) {
      return request.cookies.language;
    }

    // 3. Header Accept-Language
    const acceptLanguage = request.headers['accept-language'];
    if (acceptLanguage) {
      const language = acceptLanguage.split(',')[0].split('-')[0].toLowerCase();
      const supportedLanguages = ['en', 'pt', 'es', 'de'];
      if (supportedLanguages.includes(language)) {
        return language;
      }
    }

    // Default
    return 'en';
  }
}
