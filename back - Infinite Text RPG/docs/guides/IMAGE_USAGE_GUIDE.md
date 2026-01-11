# 🎨 Guia Prático - Image API

**Como usar a geração de imagens no frontend**

---

## 📱 Integração React Native / Frontend

### Hook Customizado

```typescript
// useGameImage.ts
import { useState, useEffect } from 'react';

interface ImageData {
  imageUrl: string;
  cached: boolean;
  prompt: string;
}

export function useGameImage(sessionId: string, token: string) {
  const [image, setImage] = useState<ImageData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) return;

    async function fetchImage() {
      setLoading(true);
      try {
        const res = await fetch(
          `http://localhost:3000/game/session/${sessionId}/image`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const data = await res.json();
        setImage(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchImage();
  }, [sessionId, token]);

  return { image, loading, error };
}
```

### Componente React

```tsx
// GameScene.tsx
import { useGameImage } from './useGameImage';

export function GameScene({ sessionId, token }) {
  const { image, loading, error } = useGameImage(sessionId, token);

  return (
    <div className="scene-container">
      {loading && <Spinner />}
      
      {error && <ErrorMessage text={error} />}
      
      {image && (
        <>
          {/* Mostrar imagem */}
          <Image 
            source={{ uri: image.imageUrl }} 
            style={{ width: '100%', height: 300 }}
          />
          
          {/* Badge de cache */}
          <Text className={image.cached ? 'cached' : 'generated'}>
            {image.cached ? '⚡ Cached' : '🔄 Generated'}
          </Text>
        </>
      )}
    </div>
  );
}
```

---

## 🛠️ Endpoints de Teste

### cURL - Primeira Chamada (Espera Geração)

```bash
# Espera ~30-35 segundos
time curl -X GET \
  http://localhost:3000/game/session/my-session-id/image \
  -H "Authorization: Bearer eyJhbGc..."

# Response:
# {
#   "imageUrl": "https://replicate.delivery/...",
#   "cached": false,
#   "prompt": "A tavern scene...",
#   "generatedAt": "2026-01-11T15:30:00Z",
#   "message": "Image generated successfully (costs ~$0.025)",
#   "sessionId": "my-session-id"
# }

# real    0m32.456s ⏱️
```

### cURL - Segunda Chamada (Instantânea)

```bash
# Retorna imediatamente (~100ms)
time curl -X GET \
  http://localhost:3000/game/session/my-session-id/image \
  -H "Authorization: Bearer eyJhbGc..."

# Response:
# {
#   "imageUrl": "https://replicate.delivery/...",
#   "cached": true,
#   "prompt": "A tavern scene...",
#   "generatedAt": "2026-01-11T15:30:00Z",
#   "message": "✅ Image retrieved from cache (instant)",
#   "sessionId": "my-session-id"
# }

# real    0m0.089s ⚡
```

---

## 🎯 Padrões de UX

### Padrão 1: Lazy Load com Spinner

```tsx
function GameScene({ sessionId, token }) {
  const { image, loading } = useGameImage(sessionId, token);

  return (
    <>
      {loading && (
        <View className="skeleton">
          <ActivityIndicator size="large" />
          <Text>Generating scene... (~30s)</Text>
        </View>
      )}
      
      {image && !loading && (
        <Image source={{ uri: image.imageUrl }} />
      )}
    </>
  );
}
```

### Padrão 2: Progressive Enhancement

```tsx
function SceneWithFallback({ sessionId, token }) {
  const { image } = useGameImage(sessionId, token);

  return (
    <View>
      {/* Mostrar sempre a narração */}
      <Text className="narration">{narration}</Text>

      {/* Imagem como bonus se disponível */}
      {image && (
        <Image 
          source={{ uri: image.imageUrl }}
          style={{ marginTop: 16, opacity: image.cached ? 1 : 0.9 }}
        />
      )}

      {/* Botão para regenerar */}
      <Button 
        title="Regenerate Image"
        onPress={() => refetchImage()}
      />
    </View>
  );
}
```

### Padrão 3: Mostrar Status

```tsx
function ImageWithStatus({ image }) {
  return (
    <View>
      <Image source={{ uri: image.imageUrl }} />
      
      <View className="status-bar">
        {image.cached ? (
          <>
            <Icon name="bolt" color="green" />
            <Text>Cached - Instant Load</Text>
          </>
        ) : (
          <>
            <Icon name="refresh" color="blue" />
            <Text>Generated on-demand</Text>
          </>
        )}
        <Text className="cost">Cost: ~$0.025</Text>
      </View>
    </View>
  );
}
```

---

## 💡 Boas Práticas

### ✅ DO's

```typescript
// 1. Gerar imagem quando usuário pedir
const handleGenerateImage = async () => {
  const img = await fetchImage();  // ✅ Ok
}

// 2. Cachear agressivamente
const { image, loading } = useGameImage(sessionId, token);  // ✅ Auto cache

// 3. Mostrar feedback visual
if (loading) return <Spinner />;  // ✅ Boa UX

// 4. Usar fallback
if (!image) return <Placeholder />;  // ✅ Graceful degradation
```

### ❌ DON'Ts

```typescript
// 1. ❌ NÃO gerar automático em cada ação
useEffect(() => {
  generateImage();  // ❌ Caro! Custa $0.025 por ação
}, [action]);

// 2. ❌ NÃO chamar simultâneas
for (let i = 0; i < 5; i++) {
  fetchImage();  // ❌ Caro! 5 × $0.025
}

// 3. ❌ NÃO ignorar loading state
// <Image source={...} />  ❌ Sem spinner

// 4. ❌ NÃO cache muito agressivo
// Cache expira em 24h, respeite isso
```

---

## 📊 Fluxo Recomendado (Mobile)

```
┌─ User chega na cena
│
├─ 1. Mostrar narração (instant)
├─ 2. Mostrar "Request Image?" button
│
├─ User clica em "Generate Image"
│  │
│  ├─ Mostrar spinner (~30s)
│  ├─ API chama Replicate (gera imagem)
│  ├─ Salva em cache
│  └─ Mostrar imagem
│
└─ Próxima vez:
   ├─ Mesmo botão, mas diz "Load Cached Image"
   ├─ Clica
   ├─ Imagem aparece instant ⚡
   └─ Badge "⚡ Cached"
```

---

## 🔄 Tratamento de Erros

```typescript
async function getGameImage(sessionId: string, token: string) {
  try {
    const response = await fetch(
      `/game/session/${sessionId}/image`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    return data;

  } catch (error) {
    // Replicate API pode estar down
    // Fallback: Usar imagem placeholder
    console.error('Image generation failed:', error);
    
    return {
      imageUrl: 'https://via.placeholder.com/512x512?text=Scene+Unavailable',
      error: true,
      cached: false,
    };
  }
}
```

---

## 📈 Monitoramento

### Ver Cache Stats

```bash
curl http://localhost:3000/game/image/cache/stats \
  -H "Authorization: Bearer TOKEN"

# {
#   "totalCached": 42,
#   "cacheDir": "/app/cache/images",
#   "size": "156.32 MB"
# }
```

### Logs de Sucesso

```
ImageService: Image generated successfully
- sessionId: session-123
- cost: $0.025
- time: 32.4s

ImageService: Image retrieved from cache
- sessionId: session-123
- time: 0.087s
```

---

## 🎮 Exemplo Completo (React Native)

```typescript
import React, { useState, useEffect } from 'react';
import { View, Image, Text, Button, ActivityIndicator } from 'react-native';

interface GameSceneProps {
  sessionId: string;
  narration: string;
  token: string;
}

export function GameScene({ sessionId, narration, token }: GameSceneProps) {
  const [imageData, setImageData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showImage, setShowImage] = useState(false);

  const handleGenerateImage = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `http://localhost:3000/game/session/${sessionId}/image`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = await response.json();
      setImageData(data);
      setShowImage(true);
    } catch (error) {
      console.error('Failed to generate image:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="scene">
      {/* Narração (sempre visível) */}
      <Text className="narration">{narration}</Text>

      {/* Imagem (sob demanda) */}
      {showImage && imageData && (
        <View className="image-container">
          <Image source={{ uri: imageData.imageUrl }} />
          <Text className={imageData.cached ? 'cached' : 'generated'}>
            {imageData.cached ? '⚡ Cached' : '🔄 Generated'}
          </Text>
        </View>
      )}

      {/* Loading */}
      {loading && <ActivityIndicator />}

      {/* Botão */}
      <Button
        title={
          showImage && imageData?.cached
            ? 'Load Cached Image'
            : 'Generate Scene Image'
        }
        onPress={handleGenerateImage}
        disabled={loading}
      />
    </View>
  );
}
```

---

## 🚀 Performance Tips

1. **Lazy load images** - Só gerar quando user pedir
2. **Mostrar spinner** - Feedback visual durante geração
3. **Reusar cache** - Mesma imagem para mesma sessão (24h)
4. **Fallback UI** - Narração sem imagem também é válido
5. **Batch requests** - Se múltiplas, esperar cache hit

---

**Pronto para integrar!** 🎨
