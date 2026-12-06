# 대연 v2 챗봇 API

브라우저 챗봇(`frontend/components/v2/chat/ChatBot.tsx`)이 사이트 안 검색으로 못 찾은 질문만 이 API에 보낸다.
API는 로컬 Ollama 모델(qwen2.5:3b)로 질문을 `{ product, size, topic }`으로 분류해 돌려주고,
챗봇은 그 값으로 사이트 치수표·답변에서 내용을 꺼낸다. 모델이 숫자를 지어내지 않는다.

```
챗봇 (GitHub Pages) → https://daeyeon-chat.duckdns.org/daeyeon-chat/ask
  → nginx (요청 수 제한) → 127.0.0.1:18100 server.mjs (Origin·길이 검사) → 127.0.0.1:11434 Ollama
```

API가 실패하거나 10초 안에 답이 없으면 챗봇은 "찾지 못했어요" 안내로 넘어간다.

## 서버 (hermes-server) 구성

| 파일 | 설치 위치 |
|---|---|
| server.mjs | /srv/daeyeon-chat/server.mjs |
| daeyeon-chat-api.service | /etc/systemd/system/daeyeon-chat-api.service |
| nginx-limits.conf | /etc/nginx/conf.d/daeyeon-chat-limits.conf |
| nginx-location.conf | /etc/nginx/snippets/daeyeon-chat.conf (nginx-site.conf 에서 include) |
| nginx-site.conf | /etc/nginx/sites-available/daeyeon-chat (sites-enabled 에 링크). 인증서는 certbot --cert-name daeyeon-chat |

Ollama 는 공식 설치 스크립트로 설치했고, `/etc/systemd/system/ollama.service.d/limits.conf` 로
127.0.0.1 에만 열고 CPU 3코어·메모리 6GB·낮은 우선순위로 묶었다.

## 고칠 때

- 제품·답변 id 가 바뀌면 server.mjs 의 `PRODUCTS`, `TOPICS` 를 같이 고친다.
- server.mjs 를 고친 뒤: `scp server.mjs hermes-server:/tmp/ && ssh hermes-server 'sudo cp /tmp/server.mjs /srv/daeyeon-chat/ && sudo systemctl restart daeyeon-chat-api'`
- 로그: `ssh hermes-server 'journalctl -u daeyeon-chat-api -n 50'` (질문 내용은 남기지 않는다)
