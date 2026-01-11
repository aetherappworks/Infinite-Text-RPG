import { NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { Observable } from 'rxjs';
export declare class I18nInterceptor implements NestInterceptor {
    private i18nService;
    constructor(i18nService: I18nService);
    intercept(context: ExecutionContext, next: CallHandler): Observable<any>;
    private detectLanguage;
}
