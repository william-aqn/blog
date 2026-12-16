---
layout: post
title: "Собственное зеркало майнинг-пула"
description: "Stratum proxy своими руками"
tags: mining stratum traefik docker vps
llms: true
---

# Собственное зеркало майнинг-пула

## Примерная схема stratum proxy:

```text
ASIC → TLS → pool.example.com:9996 → TLS → india.mining-dutch.nl:9996
ASIC → TLS → pool.example.com:7015 → TCP → bch.kryptex.network:7015
ASIC → TCP → pool.example.com:7015 → TCP → bch.kryptex.network:7015
```

## Подготовка

* Самый [дешёвый VPS]({% post_url 2022-10-22-hosting-promo-codes-referral-links %}) со свободными портами `80/tcp` и `9996/tcp`.
* Свой домен, которому нужно установить DNS-запись `A` для `pool.example.com` → IPv4 VPS. В Cloudflare выберите **DNS only**.

## compose.yaml

Замените `pool.example.com` и `admin@example.com` во всём файле. Traefik автоматически выпустит и продлит сертификат.

```yaml
services:
  traefik:
    image: traefik:v3.8.1
    restart: unless-stopped
    ports:
      - "80:80"
      - "9996:9996"
      - "7015:7015"
    command:
      - --entrypoints.web.address=:80
      - --entrypoints.stratum.address=:9996
      - --entrypoints.kryptex.address=:7015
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
          kryptex-tls:
            entryPoints: [kryptex]
            rule: "HostSNI(`pool.example.com`)"
            service: kryptex
            tls:
              certResolver: le
          kryptex-tcp:
            entryPoints: [kryptex]
            rule: "HostSNI(`*`)"
            service: kryptex
        services:
          pool:
            loadBalancer:
              serversTransport: upstream
              servers:
                - address: "india.mining-dutch.nl:9996"
                  tls: true
          kryptex:
            loadBalancer:
              servers:
                - address: "bch.kryptex.network:7015"
                  tls: false
        serversTransports:
          upstream:
            tls:
              serverName: india.mining-dutch.nl

volumes:
  acme:
```

Чтобы сменить пул без TLS, замените `address` в сервисе `kryptex`. Для смены TLS-пула замените `address` в сервисе `pool` и `serverName` без порта в `serversTransports.upstream`.

## Запуск

```sh
docker compose config --quiet
docker compose up -d
```

## Настройки ASIC

| Параметр | Mining-Dutch | [Kryptex BCH](https://pool.kryptex.com/ru/articles/bitaxe-miner-ru) |
| --- | --- | --- |
| Port | `9996` | `7015` |
| TLS | `On` | `On` или `Off` |
| Username | `login.worker1` | `BCH_WALLET_ADDRESS.worker1` |
| Password | пароль воркера | `x` |
