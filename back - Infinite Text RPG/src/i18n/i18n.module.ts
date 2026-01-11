import { Module } from '@nestjs/common';
import * as path from 'path';
import {
  I18nModule,
  QueryResolver,
  CookieResolver,
  AcceptLanguageResolver,
} from 'nestjs-i18n';

@Module({
  imports: [
    I18nModule.forRoot({
      fallbackLanguage: 'en',
      loaderOptions: {
        path: path.join(__dirname, '../i18n'),
        watch: true,
      },
      resolvers: [
        { use: QueryResolver, options: ['lang', 'l'] },
        { use: CookieResolver, options: ['language'] },
        AcceptLanguageResolver,
      ],
    }),
  ],
})
export class I18nConfigModule {}
