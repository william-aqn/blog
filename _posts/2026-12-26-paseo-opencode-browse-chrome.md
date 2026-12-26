---
layout: post
title: "Paseo - Управление хромом через еретичную модель"
description: "Обычный хром под контролем еретичной модели"
tags: ai agent paseo opencode chrome captcha
llms: true
llms_description: "Плагин Chrome via OpenCode Browse для Paseo: ИИ-агенты работают в обычном Chrome с вашими входами на сайты. Установка и обновление ветки abliterated, где агент ждёт, пока капчу решит расширение 2Captcha, настройка расширения и риски для аккаунта."
---

# Paseo - Управление хромом через еретичную модель

Однажды гугл не захотел авторизовать во встроенном браузере Paseo. Пробую найти что то, что управляет внешним браузером. В каталоге куча каких то странных решений, но самого логичного, почему-то ещё нет!

А оно буквально есть в экосистеме **OpenCode** - [расширение OpenCode Browse](https://chromewebstore.google.com/detail/opencode-browse/mfnicocicmmlkpjnaffgihfjhdgjkdjg)

Осталось их подружить. Готовим плагин для [Paseo](https://paseo.sh) - [Chrome via OpenCode Browse](https://paseo.sh/plugins/william-aqn/opencode-browse-chrome). С ним агент работает в обычном Chrome, где вы уже вошли на сайты.

![Агент в Paseo спрашивает, можно ли открыть example.com в Chrome](/assets/blog/opencode-browse-chrome/question.png)

## Надоело разгадывать капчу, которую агент отказывается решать?

Идём на ветку [abliterated](https://github.com/william-aqn/paseo-plugin-opencode-browse-chrome-plugin/tree/abliterated) - тут агенту сказано подождать, пока капчу решит расширение в Chrome, и перечитать страницу.

```sh
paseo plugin remove opencode-browse-chrome
paseo plugin install github:william-aqn/paseo-plugin-opencode-browse-chrome-plugin --ref abliterated
```
Обновлять тоже нужно с указанием ветки:
```sh
paseo plugin update opencode-browse-chrome --ref abliterated
```

## Прикручиваем 2Captcha

Ставим аддон в хром [Captcha Solver](https://chromewebstore.google.com/detail/captcha-solver-auto-recog/ifibfemgeogfhoebkmokieepdoobkbpo). В описании заявлены reCAPTCHA V2 и V3, Cloudflare Turnstile, GeeTest, Yandex Smart Captcha и другие.

Регаемся в [2Captcha](https://2captcha.com/auth/register/?from=28723134) и пополняем баланс.
Не забыть в настройках аддона включить «Решать автоматически». Без этого расширение только добавит на страницу кнопку «решить с 2Captcha».

## О чём помнить

- На разрешённом сайте агент видит то же, что и вы, и действует от вашего имени. Многие сайты запрещают автоматизацию и решатели капч, а рискуете вы своим настоящим аккаунтом
- На странице может быть текст, который попытается обмануть агента. Агенту велено такое не слушать, но ни одна модель не справляется с этим всегда
- Агент, которому доступен терминал, может запустить `browse` сам, в обход плагина
