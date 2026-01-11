"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.I18nInterceptor = void 0;
const common_1 = require("@nestjs/common");
const nestjs_i18n_1 = require("nestjs-i18n");
let I18nInterceptor = class I18nInterceptor {
    i18nService;
    constructor(i18nService) {
        this.i18nService = i18nService;
    }
    intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        const lang = this.detectLanguage(request);
        request.i18nLang = lang;
        return next.handle();
    }
    detectLanguage(request) {
        if (request.query?.lang) {
            return request.query.lang;
        }
        if (request.cookies?.language) {
            return request.cookies.language;
        }
        const acceptLanguage = request.headers['accept-language'];
        if (acceptLanguage) {
            const language = acceptLanguage.split(',')[0].split('-')[0].toLowerCase();
            const supportedLanguages = ['en', 'pt', 'es', 'de'];
            if (supportedLanguages.includes(language)) {
                return language;
            }
        }
        return 'en';
    }
};
exports.I18nInterceptor = I18nInterceptor;
exports.I18nInterceptor = I18nInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [nestjs_i18n_1.I18nService])
], I18nInterceptor);
//# sourceMappingURL=i18n.interceptor.js.map