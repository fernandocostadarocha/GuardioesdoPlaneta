# Áudio da versão 0.2.0

As dezesseis composições originais estão em `content/soundtrack.json`. A Web Audio API sintetiza melodias, acordes, baixos e arpejos durante a partida. Cada mapa tem sua faixa em loop. A troca de mapa faz uma transição entre as faixas.

No menu, use **Ligar trilha sonora** ou **Desligar trilha sonora**. O controle de áudio do jogo também habilita efeitos de motor, sensores e ambientes. Sons de fauna são sínteses estilizadas, sem gravações de animais.

Para exportar as partituras como arquivos WAV mono de 22.050 Hz, execute `npm run soundtrack`. Os arquivos são gravados em `release/soundtrack`, pasta de saída local. Para escolher outra pasta, execute `node scripts/render-soundtrack.mjs CAMINHO`.

As partituras e a síntese são incluídas no jogo. A reprodução não depende de serviços externos.
