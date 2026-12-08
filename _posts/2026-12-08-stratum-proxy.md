---
layout: post
title: "Собственное зеркало майнинг-пула"
description: "Stratum proxy своими руками"
tags: mining stratum traefik docker vps
llms: true
---

# Собственное зеркало майнинг-пула

## Примерная схема stratum proxy:

`ASIC → TLS → pool.example.com:9996 → TLS → india.mining-dutch.nl:9996`

## Подготовка

* Самый [дешёвый VPS]({% post_url 2022-10-22-hosting-promo-codes-referral-links %}) со свободными портами `80/tcp` и `9996/tcp`.
* Свой домен, которому нужно установить DNS-запись `A` для `pool.example.com` → IPv4 VPS. В Cloudflare выберите **DNS only**.

## compose.yaml

Замените `pool.example.com` и `admin@example.com`. Для другого пула укажите его TLS-адрес в `address` и имя хоста без порта в `serverName`. 
_p.s. Traefik автоматически создаёт и продлевает сертификат._

```yaml
services:
  traefik:
    image: traefik:v3.8.1
    restart: unless-stopped
    ports:
      - "80:80"
      - "9996:9996"
    command:
      - --entrypoints.web.address=:80
      - --entrypoints.stratum.address=:9996
      - --providers.file.filename=/pool.yml
      - --certificatesresolvers.le.acme.email=admin@example.com
      - --certificatesresolvers.le.acme.storage=/acme/acme.json
      - --certificatesresolvers.le.acme.httpchallenge.entrypoint=web
    volumes:
      - acme:/acme
    configs:
      - source: pool
        target: /pool.yml

configs:
  pool:
    content: |
      tcp:
        routers:
          stratum:
            entryPoints: [stratum]
            rule: "HostSNI(`pool.example.com`)"
            service: pool
            tls:
              certResolver: le
        services:
          pool:
            loadBalancer:
              serversTransport: upstream
              servers:
                - address: "india.mining-dutch.nl:9996"
                  tls: true
        serversTransports:
          upstream:
            tls:
              serverName: india.mining-dutch.nl

volumes:
  acme:
```

## Запуск

```sh
docker compose config --quiet
docker compose up -d
```

## Настройки ASIC

```text
Protocol       Stratum V1
Host           pool.example.com
Port           9996
TLS / SNI      On
Username       login.worker1
Password       пароль воркера
```
