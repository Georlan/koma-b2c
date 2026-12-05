# KÔMI | Gestos do carrossel no Android

Base de reprodução: APK QA `1.1.0-qa.2` (`55e5c37`), PR #8. Em reprodução controlada do código da versão anterior, a promoção trocava ao vencer o timer antes de o React efetivar a pausa do toque (janela de 3980–4040 ms). A navegação também exigia 42 dp independentemente da velocidade e usava o responder JS de uma superfície remontada a cada campanha, dentro da rolagem vertical da Home.

A superfície de gestos agora é estável. O reconhecimento horizontal fica no Gesture Handler nativo compatível com Expo 54. A intenção vertical falha cedo, deixando a Home rolar. O Android descarta o deslocamento anterior à ativação no campo de translação; medimos da origem absoluta do toque. Flick horizontal curto e decidido é aceito; toques, recuos e cancelamentos não mudam campanha. O início do gesto segura o avanço no thread de UI, antes de o estado do React atualizar. O intervalo de quatro segundos reinicia depois da soltura ou cancelamento. A visibilidade controla a rotação e não impede o gesto sobre uma parte visível. Não foram alteradas artes, campanhas, textos dos banners, geometria ou controles públicos. Toques nos CTAs e indicadores continuam independentes. Com redução de movimento ou leitor de tela, a rotação automática fica desativada.

## Verificação

- Reproduzir gesto em ambos os sentidos sobre foto, texto e CTA; a ação do CTA só deve disparar com um toque.
- Começar sobre o banner e rolar para cima/baixo: não trocar de campanha.
- Testar um gesto rápido, um arraste longo, gestos consecutivos e começar logo antes do avanço automático.
- Confirmar que o avanço de quatro segundos retorna, inclusive depois de cancelar.
- Conferir movimento reduzido: navegação manual continua disponível.
- Jest Expo cobre eventos e corrida no timer, não arbitra o gesto do Android real.
