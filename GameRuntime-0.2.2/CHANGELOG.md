# 0.2.2

- Pacotes de dados separados do aplicativo principal: download automático no splash e gravação durável em IndexedDB/Cache Storage, com carregamento offline nas próximas aberturas.
- Hidratação durável de todo o progresso e ajustes (salvamento, expedições, gráficos, trilha e controles), mantendo `localStorage` síncrono + IndexedDB/Preferences assíncrono.
- Saída segura: “Sim, salvar e sair” grava o progresso antes de fechar; “Cancelar” restaura exatamente a tela e o estado anteriores e retoma o salvamento automático a cada 15 s.
- Cutscene única a cada 4 níveis concluídos (4, 8, 12…), com registro salvo para não repetir marcos.
- Preset gráfico “Pesado” ampliado: shaders GLSL de céu dinâmico, névoa volumétrica, color grading e AO; Bloom, DoF, sombras suaves direcionais, ciclos de dia/noite/chuva/vento, ondas e estados do mar, partículas com colisão no terreno e materiais PBR com mapas procedurais de Normal, Roughness e Metallic.
- Preset estável (padrão) mantido leve e compatível com o preset pesado alternável no menu.

# 0.2.1B

- Fluxo de inicialização: splash → download automático dos pacotes internos → download automático de recursos/extras → jogo (sem pedir escolha de pacotes).
- Persistência local reforçada (localStorage + IndexedDB) com salvamento ao sair, ao minimizar e a cada 15 s; diálogo “Deseja sair?”.
- Cutscene da equipe a cada 4 níveis concluídos.
- Preset gráfico opcional “Pesado” (sombras suaves, névoa, clima, bloom, AO, color grading, DoF); padrão permanece estável.
- Materiais com mapas procedurais de Normal, Roughness e Metallic.

# 0.2.1

- Progressão até o nível 200, com uma missão própria por nível e provas a cada cinco níveis.
- Quatro novos habitats, totalizando 16 mapas.
- Três personagens e três dirigíveis adicionais, totalizando oito personagens e sete veículos.
- Cores de uniforme e veículo e três opções de acessórios salvas no progresso local.
- Dez modalidades de desafio, dificuldade progressiva e obstáculos distribuídos por rota.
- Dezesseis trilhas originais em loop, efeitos de ambiente e álbum para ouvir no menu.

Em **Menu → Trilha de níveis**, inicie a missão do nível atual e siga o sinal ampliado. A experiência necessária e a missão concluída liberam o próximo nível. No nível 200, a missão final permanece disponível até ser concluída.

Em **Menu → Controles**, consulte teclado, joystick e controles de jogo. Em **Equipe e veículos**, escolha o modelo, a cor e os acessórios.
