---
layout: post
title: "Кодинг без цензуры или локальный стенд для ИИ агентов"
description: "Heretic, abliterated, Ollama, DeepSeek, Paseo, OpenCode"
tags: heretic abliterated ollama deepseek paseo opencode
llms: true
llms_description: "Стенд для ИИ-агентов с моделью без цензуры: OpenCode с DeepSeek V4.1 Flash Abliterated через openscale.so, Paseo для управления Claude Code, Codex и OpenCode с ПК и телефона, плагин для обычного Chrome. Локальная альтернатива - Gemma 4 heretic в Ollama."
---

# Кодинг без цензуры или локальный стенд для ИИ агентов

_Однажды Клод отказал на сайте поставить галочку..._
![Клод не хочет](/assets/blog/paseo/answer1.png)

Устанавливаем [OpenCode](https://opencode.ai), [подключаем провайдера](https://openscale.so/setup/opencode) из [openscale.so](https://openscale.so), там дешёвые цены на дипсик + есть редакция без цензуры [deepseek-v4.1-flash-abliterated](https://openscale.so/models/deepseek-v4.1-flash-abliterated)

![Клод не хочет, дипсик работает](/assets/blog/paseo/claude-deepseek.jpg)

А ещё поверх накатываем [Paseo](https://paseo.sh) - это очень удобный оркестратор для агентов, которые установлены на ПК. Т.е. клод, жпт, опенкод - можно в рамках одной сессии или разных просто переключаться между ними, и это не апи использование, а подписочное из клода/жпт - агенты будут запускаться, как будто в **Claude Code** или **Codex** вы работаете + сразу удалённое управление через [Tailscale](https://github.com/LiuTangLei/tailscale-awg-installer) или публичный или собственный шлюз наружу + мобильное приложение, через которое спокойно можно управлять агентами с удалённого сервера, без опасений, что провайдер забанит, если вдруг ему сеть не понравится.

![Выбор модели в Paseo: у OpenCode подключены DeepSeek V4.1 Flash, GLM 5.3 Flash и GLM 5.3 в версиях Abliterated](/assets/blog/paseo/opencode-abliterated-models.png)

Потом подключаем [аддон для Paseo]({% post_url 2026-12-26-paseo-opencode-browse-chrome %}), чтобы агент пользовался нормальным браузером и не ловил моральные и физические блоки от различных сайтов и запросов.

![Дипсик еретичный - сделал](/assets/blog/paseo/answer2.png)

p.s. А если хочется совсем локально, без облака - вот как [запустить Gemma 4 heretic через Ollama]({% post_url 2026-06-17-run-gemma4-heretic-locally %}).
