# Exemplos de Conexão — API OpenCode Zen

Todos os exemplos usam a variável de ambiente `OPENCODE_ZEN_KEY`.
Obtenha sua chave em https://opencode.ai/auth

```bash
export OPENCODE_ZEN_KEY="sua_chave_aqui"
```

---

## JavaScript / Node.js

```javascript
const response = await fetch('https://opencode.ai/zen/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${process.env.OPENCODE_ZEN_KEY}`
  },
  body: JSON.stringify({
    model: 'kimi-k2.5-free',
    messages: [
      { role: 'user', content: 'Olá, como você está?' }
    ]
  })
});

const data = await response.json();
console.log(data.choices[0].message.content);
```

## Python

```python
import requests
import os

response = requests.post(
    'https://opencode.ai/zen/v1/chat/completions',
    headers={
        'Content-Type': 'application/json',
        'Authorization': f"Bearer {os.environ['OPENCODE_ZEN_KEY']}"
    },
    json={
        'model': 'kimi-k2.5-free',
        'messages': [
            {'role': 'user', 'content': 'Olá, como você está?'}
        ]
    }
)

data = response.json()
print(data['choices'][0]['message']['content'])
```

## OpenAI SDK (Python)

```python
from openai import OpenAI
import os

client = OpenAI(
    api_key=os.environ['OPENCODE_ZEN_KEY'],
    base_url='https://opencode.ai/zen/v1'
)

response = client.chat.completions.create(
    model='kimi-k2.5-free',
    messages=[
        {'role': 'user', 'content': 'Olá, como você está?'}
    ]
)

print(response.choices[0].message.content)
```

## Streaming (JavaScript)

```javascript
const response = await fetch('https://opencode.ai/zen/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${process.env.OPENCODE_ZEN_KEY}`
  },
  body: JSON.stringify({
    model: 'gpt-5-nano',
    messages: [{ role: 'user', content: 'Conte uma história' }],
    stream: true
  })
});

const reader = response.body.getReader();
const decoder = new TextDecoder();

while (true) {
  const { done, value } = await reader.read();
  if (done) break;

  const chunk = decoder.decode(value);
  const lines = chunk.split('\n').filter(line => line.startsWith('data: '));

  for (const line of lines) {
    const data = line.replace('data: ', '');
    if (data === '[DONE]') break;

    const parsed = JSON.parse(data);
    const content = parsed.choices[0]?.delta?.content;
    if (content) process.stdout.write(content);
  }
}
```

## PHP

```php
<?php
$apiKey = getenv('OPENCODE_ZEN_KEY');

$ch = curl_init('https://opencode.ai/zen/v1/chat/completions');

curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Content-Type: application/json',
    "Authorization: Bearer $apiKey"
]);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
    'model' => 'kimi-k2.5-free',
    'messages' => [
        ['role' => 'user', 'content' => 'Olá, como você está?']
    ]
]));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

$response = curl_exec($ch);
$data = json_decode($response, true);

echo $data['choices'][0]['message']['content'];
curl_close($ch);
?>
```

## Configuração via Variável de Ambiente

```bash
export OPENCODE_ZEN_KEY="sua_chave_aqui"
export OPENCODE_MODEL="kimi-k2.5-free"
export OPENCODE_BASE_URL="https://opencode.ai/zen/v1"
```

## Notas

1. **Chave API**: Obtenha sua chave Zen gratuita em https://opencode.ai/auth
2. **Rate Limits**: Modelos gratuitos têm limites por IP
3. **Modelos**: Todos os 6 modelos gratuitos estão disponíveis
4. **Compatibilidade**: API compatível com o formato OpenAI
