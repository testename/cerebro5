# Exemplos de Conexão - Modelos MiMo

## JavaScript / Node.js

```javascript
const response = await fetch('https://api.gitlawb.com/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer SUA_CHAVE_API'
  },
  body: JSON.stringify({
    model: 'mimo-v2.5-pro',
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

response = requests.post(
    'https://api.gitlawb.com/v1/chat/completions',
    headers={
        'Content-Type': 'application/json',
        'Authorization': 'Bearer SUA_CHAVE_API'
    },
    json={
        'model': 'mimo-v2.5-pro',
        'messages': [
            {'role': 'user', 'content': 'Olá, como você está?'}
        ]
    }
)

data = response.json()
print(data['choices'][0]['message']['content'])
```

## Usando OpenAI SDK (Compatível)

```python
from openai import OpenAI

client = OpenAI(
    api_key='SUA_CHAVE_API',
    base_url='https://api.gitlawb.com/v1'
)

response = client.chat.completions.create(
    model='mimo-v2.5-pro',
    messages=[
        {'role': 'user', 'content': 'Olá, como você está?'}
    ]
)

print(response.choices[0].message.content)
```

## Streaming (Server-Sent Events)

```javascript
const response = await fetch('https://api.gitlawb.com/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer SUA_CHAVE_API'
  },
  body: JSON.stringify({
    model: 'mimo-v2-flash',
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
$ch = curl_init('https://api.gitlawb.com/v1/chat/completions');

curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Content-Type: application/json',
    'Authorization: Bearer SUA_CHAVE_API'
]);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
    'model' => 'mimo-v2.5-pro',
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
export MIMO_API_KEY="sua_chave_aqui"
export MIMO_MODEL="mimo-v2.5-pro"
export MIMO_BASE_URL="https://api.gitlawb.com/v1"
```

## Notas Importantes

1. **Chave API**: Obtenha sua chave no painel do Gitlawb Opengateway
2. **Rate Limits**: Consulte os limites do seu plano
3. **Modelos Disponíveis**: Todos os 5 modelos MiMo estão disponíveis
4. **Compatibilidade**: A API é compatível com o formato OpenAI
