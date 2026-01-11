# 🌐 Internacionalização (i18n)

## 📍 Suporte a Idiomas

O projeto agora suporta **4 idiomas**:

| Idioma | Código | Região |
|--------|--------|--------|
| 🇺🇸 English | `en` | Global (Padrão) |
| 🇧🇷 Português | `pt` | Brasil/Portugal |
| 🇪🇸 Español | `es` | Espanha/América Latina |
| 🇩🇪 Deutsch | `de` | Alemanha/Áustria |

## 🚀 Como Usar

### 1. Query Parameter (Recomendado)

```bash
# Usar português
curl -X POST http://localhost:3000/auth/register?lang=pt \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# Usar espanhol
curl -X POST http://localhost:3000/auth/register?lang=es \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'
```

### 2. Header Accept-Language (Automático)

```bash
# Navegador em português detecta automaticamente
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -H "Accept-Language: pt-BR,pt;q=0.9" \
  -d '{"email":"user@example.com","password":"password123"}'
```

### 3. Cookie

```bash
# Cookie com preferência de idioma
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -H "Cookie: language=es" \
  -d '{"email":"user@example.com","password":"password123"}'
```

## 📝 Estrutura de Traduções

```
src/i18n/
├── en/                    # English
│   ├── auth.json         # Auth messages
│   ├── game.json         # Game messages
│   └── energy.json       # Energy messages
├── pt/                    # Português
│   ├── auth.json
│   ├── game.json
│   └── energy.json
├── es/                    # Español
│   ├── auth.json
│   ├── game.json
│   └── energy.json
└── de/                    # Deutsch
    ├── auth.json
    ├── game.json
    └── energy.json
```

## 🔧 Implementação no Código

### AuthService (Exemplo)

```typescript
import { I18nService } from 'nestjs-i18n';

@Injectable()
export class AuthService {
  constructor(
    private i18n: I18nService,
  ) {}

  async register(registerDto: RegisterDto, lang: string = 'en') {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: registerDto.email },
    });

    if (existingUser) {
      throw new BadRequestException(
        await this.i18n.t('auth.register.error_email_exists', { lang }),
      );
    }
    // ... resto do código
  }
}
```

### Controller (Exemplo)

```typescript
@Post('register')
@ApiQuery({
  name: 'lang',
  required: false,
  description: 'Language (en, pt, es, de)',
})
async register(
  @Body() registerDto: RegisterDto,
  @Query('lang') lang: string = 'en',
): Promise<AuthResponseDto> {
  return this.authService.register(registerDto, lang);
}
```

## 📋 Mensagens Disponíveis

### Auth Module (`auth.json`)

```json
{
  "register": {
    "success": "Account created successfully",
    "error_email_exists": "Email already exists",
    "error_invalid_email": "Invalid email format",
    "error_weak_password": "Password must be at least 8 characters"
  },
  "login": {
    "success": "Login successful",
    "error_invalid_credentials": "Invalid email or password",
    "error_user_not_found": "User not found"
  }
}
```

### Game Module (`game.json`)

```json
{
  "session": {
    "created": "Game session started successfully",
    "not_found": "Game session not found",
    "ended": "Game session has ended"
  },
  "action": {
    "processed": "Action processed successfully",
    "invalid": "Invalid action",
    "error_no_energy": "Not enough energy to perform this action"
  }
}
```

### Energy Module (`energy.json`)

```json
{
  "energy": {
    "insufficient": "Insufficient energy",
    "restored": "Energy restored successfully",
    "current": "Current energy: {{current}}/{{max}}"
  }
}
```

## 🎯 Prioridade de Detecção

A detecção de idioma segue esta ordem:

1. **Query Parameter** (`?lang=pt`) - Mais específico
2. **Cookie** (`language=es`) - Preferência persistida
3. **Header Accept-Language** - Padrão do navegador
4. **Fallback** - `en` (English)

## ✨ Próximos Passos

- ✅ Idiomas implementados: EN, PT, ES, DE
- ⏳ Frontend adaptado para seletor de idioma
- ⏳ Conteúdo de jogo traduzido (narrativas da IA)
- ⏳ Suporte a mais idiomas (FR, RU, JA, etc)

## 🔄 Adicionar Novo Idioma

1. Criar pasta `src/i18n/{code}/`
2. Copiar JSONs de outro idioma
3. Traduzir as mensagens
4. Atualizar resolvers se necessário

```typescript
// src/i18n/i18n.module.ts
resolvers: [
  { use: QueryResolver, options: ['lang', 'l'] },
  AcceptLanguageResolver,
],
```
