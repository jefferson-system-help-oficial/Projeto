# Resumo do catálogo

> Convenções: metros; `giro: 0` olha para +Z; adulto = 1.72 m; asfalto y=0.06, calçada y=0.20.

## Motor: o que o storyboard sabe fazer
- **Fundos reais (sempre um):** campo, cidade, floresta, deserto, litoral, industrial, interior, espaco, oceano, estudio. Chão: grama, terra, areia, concreto, asfalto, madeira, piso, espaco, oceano, estudio. Clima: limpo, chuva. Horário: dia, tarde, nublado, noite.
- **fluxos** (partículas do processo), materiais: pedra, brita, areia, terra, concreto, asfalto, agua, fumaca, vapor, poeira, ar, bolha, neve, eletricidade, luz, fagulha, fogo. Origem/destino por ponto ou `ancora`; `caminho` para canos/fios.
- **rastros** (faixa atrás de máquina), **anim** (pos/giro/gira/escala/oscila/pulsa), **opacidade**, **etapa**, **aparece/some**, **movimentos**, **viraPara**.
- **elementos** (seta, icone, etiqueta), **efeitos** (pretoebranco, zoom, tremor) e **textos** (titulo, destaque, pergunta).
- **composto** (asset personalizado): monta QUALQUER objeto 3D multi-peças com `params.partes` (`caixa`, `cilindro`, `esfera`, `cone`, `toro`, `capsula`).

## Personagens (`preset`)
- `construtor` (1.85 m): Protagonista / mestre de obras: explica construção, infraestrutura e engenharia
- `engenheiro` (1.89 m): Especialista técnico de engenharia e projetos. Vem com prancheta
- `engenheira` (1.78 m): Especialista técnica / supervisora de projetos e energia
- `servente` (2.02 m): Ajudante de campo / trabalho pesado. Vem com pá
- `homem` (1.87 m): Pessoa comum / cidadão / consumidor curioso
- `mulher` (1.78 m): Pessoa comum / moradora / cliente
- `velhinho` (1.66 m): Idoso curioso ou sábio
- `velhinha` (1.69 m): Idosa simpática ou sábia
- `crianca` (1.24 m): Menino curioso fazendo perguntas
- `menina` (1.22 m): Menina curiosa fazendo perguntas e reagindo
- `motorista` (1.84 m): Motorista / piloto de veículos terrestres
- `cientista` (1.86 m): Cientista / pesquisador de química, física, biologia ou laboratório. Segura frasco
- `medico` (1.91 m): Médico especialista em saúde, corpo humano e medicina. Jaleco branco e prancheta
- `medica` (1.79 m): Médica / enfermeira explicando saúde, exames e anatomia. Segura tablet
- `chef` (1.96 m): Chef de cozinha para vídeos de culinária, receitas e gastronomia
- `astronauta` (1.91 m): Astronauta para vídeos de espaço, foguetes, planetas e astronomia
- `executivo` (1.93 m): Executivo / investidor / economista para finanças, negócios e mercado
- `executiva` (1.82 m): Executiva / analista financeira para empreendedorismo e economia
- `professor` (1.87 m): Professor / historiador para educação, história e curiosidades
- `professora` (1.79 m): Professora / educadora explicando conceitos de forma didática
- `mecanico` (1.84 m): Mecânico para motores, carros, máquinas, aviões e manutenção
- `atleta` (1.92 m): Atleta / esportista para saúde, exercícios, futebol e fisiologia
- `apresentador` (1.89 m): Apresentador dinâmico / narrador principal para qualquer assunto
- `programador` (1.85 m): Desenvolvedor / especialista em IA, internet, computadores e tecnologia
- `agricultor` (2.03 m): Agricultor / produtor rural para campo, plantações, alimentos e natureza
- `bombeiro` (1.91 m): Bombeiro / socorrista para emergências, segurança e resgates
- `policial` (1.86 m): Policial / agente de segurança para proteção, trânsito, leis e combate a golpes
- `juiz` (1.77 m): Juiz / especialista jurídico para direitos, leis, justiça e regras
- `estudante` (1.75 m): Estudante jovem curioso para escola, faculdade, tecnologia e aprendizado
- `golpista` (1.86 m): Personagem encapuzado/suspeito para ilustrar golpes digitais e fraudes de forma educativa
Opções em `overrides`: skin, height, build, headScale, top{color,stripe,sleeves}, bottom{color,type}, shoes, hair{style,color}, hat{type,color}, face{glasses,mustache,beard}, held{R,L}, stoop.
Cabelos: bald, short, fringe, long, ponytail, bun, curly, sides. Chapéus: none, hardhat, cap, police_cap, chef, crown, astronaut_helmet, headset, beanie, graduation, headband. Itens: none, hammer, clipboard, shovel, flask, laptop, briefcase, microphone, wrench, pan, tablet, book, dumbbell, smartphone, credit_card, magnifying_glass, shield, key.

## Animações (`clip` e `params`)
- `idle` (loop, ): Em pé parado, respirando e balançando de leve. Pose padrão quando nada está acontecendo.
- `walk` (loop, ): Andar em linha reta. Mova o personagem à frente na velocidade certa (use walkSpeed) para os pés não "patinarem".
- `run` (loop, ): Correr. Mais rápido, braços dobrados, tronco inclinado e pequenos saltos.
- `wave` (loop, ): Acenar com a mão (cumprimento). Bom para apresentar o personagem ou se despedir.
- `point` (segura a pose, ): Apontar com o braço para mostrar algo. Pose de uma vez só: o braço sobe e fica apontando.
- `talk` (loop, ): Falar gesticulando: mão direita e esquerda acompanham a fala, cabeça mexe, boca abre e fecha. Use enquanto toca a narração.
- `hammer` (loop, ): Martelar (bater prego, construir). Funciona melhor com o item "hammer" na mão direita.
- `carry` (loop, ): Carregar uma caixa/saco com os dois braços à frente. Use walking=1 para andar carregando, 0 para ficar parado.
- `push` (loop, ): Empurrar algo pesado à frente (carrinho de mão, parede, porta), inclinado e com passos curtos.
- `dig` (loop, ): Cavar com a pá (use o item "shovel"). Abaixa, enfia, levanta.
- `cheer` (loop, ): Comemorar pulando com os braços para cima (sucesso, "funcionou!", final do vídeo).
- `surprised` (segura a pose, ): Susto/surpresa: recua o corpo, abre os braços, olhos e boca arregalados. Pose de uma vez só.
- `think` (loop, ): Pensar: mão no queixo, cabeça inclinada, olhando para cima. Bom antes de uma explicação ou pergunta.
- `look_around` (loop, ): Olhar ao redor, virando a cabeça e o corpo devagar para os lados.
- `nod` (segura a pose, ): Balançar a cabeça dizendo "sim".
- `shake_head` (segura a pose, ): Balançar a cabeça dizendo "não".
- `shrug` (segura a pose, ): Dar de ombros ("não sei" / "talvez"): braços abertos e cabeça inclinada. Pose de uma vez só.
- `crouch` (segura a pose, ): Agachar para olhar/mexer em algo no chão (inspecionar fundação, fiação, encanamento).
- `sit` (segura a pose, ): Sentar (cadeira, banco, banco do carro). Ajuste seatHeight à altura do assento e arms ao uso.
- `read_clipboard` (loop, ): Ler/anotar na prancheta (use com engenheiro, que já tem prancheta na mão esquerda).
Expressões: neutral, happy, laugh, sad, angry, surprised, worried, thinking, sleepy. Máscaras: torso, head, face, armL, armR, arms, legs, legL, legR.

## Cenário (`asset`, `variante`, `params`)
### Casas
- `casa_simples` 6.8×8.3×5.2 m variantes: verde, azul, amarela | params: wall="#f2e2bf", roof="#d2693a", door="#7a4a2b", trim="#ffffff", chimney=true: Casa térrea de telhado de duas águas, porta central, duas janelas na frente e chaminé. 6 × 7 m.
- `casa_colonial` 10×9.8×5.3 m variantes: rosa, azul | params: wall="#f6edd2", roof="#c8593a", shutter="#3f7f5a", trim="#ffffff": Casa grande de telhado de quatro águas com varanda de colunas, portas duplas e janelas com venezianas. 9 × 7 m (+2 m de varanda).
- `sobrado` 7.3×9.5×7.8 m variantes: cinza, salmao | params: wall="#e6dcc8", roof="#a8402c", garage="#9aa3ad", trim="#ffffff": Casa de dois andares com garagem, porta de entrada, sacada sobre a garagem e telhado de duas águas. 6,5 × 8 m, 5,6 m de parede.
- `casa_moderna` 9.5×7.7×6.3 m variantes: escura, quente | params: wall="#f1f1ee", accent="#8f9aa5", wood="#a9743f": Casa de linhas retas: dois volumes, laje plana, janelas grandes e garagem. 9 × 7 m, 6 m de altura.

### Prédios e pontes
- `predio_apartamentos` 14.3×11.4×20.4 m variantes: azul, rosa, alto | params: floors=6, wall="#e9d8b4", accent="#b9855a", balconies=true: Prédio residencial com térreo de entrada, janelas e sacadas em cada andar, platibanda e caixa d'água. 14 × 10 m; cada andar 3 m.
- `arranha_ceu` 22.1×22.2×71.8 m variantes: verde, escuro, alto | params: floors=14, glass="#5b8fb9", band="#dfe7ee": Torre de escritórios com fachada de vidro, faixas de laje a cada andar, base (pódio), coroa e antena. 16 × 16 m; cada andar 4 m.
- `loja` 8.4×9.6×4.3 m variantes: padaria, mercado | params: wall="#f0e6d2", awning="#d9473a", sign="#3d6fb6": Loja de rua com vitrine grande, porta de vidro, toldo listrado e letreiro. 8 × 8 m, 4 m de altura.
- `galpao` 25×15×15.5 m variantes: azul, verde | params: wall="#c9cdd2", roof="#6d7783", door="#d9473a": Galpão industrial de telhado metálico, portão de enrolar, janelas altas e chaminé. 24 × 14 m, 6 m de parede.
- `ponte_viga` 40.5×14×5.6 m variantes: longa, baixa | params: length=24, height=4.5, river=true: Ponte de concreto sobre um rio: tabuleiro com pista, guarda-corpo, dois pilares com travessa e encontros nas pontas. Vão de 24 m ao longo de

### Em construção (animáveis)
- `casa_obra` 6.8×7.9×5 m variantes: fundacao, paredes, madeiramento | params: progress=1, brick="#b8573b", tile="#d2693a" | ETAPAS (etapa): Casa sendo construída: setProgress(p) mostra fundação (0–0.12), pilares (–0.25), paredes de tijolo (–0.55), laje (–0.65), madeiramento (–0.8
- `predio_estrutura` 16.2×11.2×26.4 m variantes: baixo, meio | params: floors=8, progress=1, concrete="#b9b9b4" | ETAPAS (etapa): Esqueleto de concreto (pilares e lajes) subindo andar por andar: setProgress(p) constrói de 0 a todos os andares. 15 × 10 m, andares de 3,2 
- `rua_camadas` 8×8×1.4 m variantes: subleito, quase | params: progress=1 | ETAPAS (etapa): Bloco em corte mostrando as camadas de uma rua: solo compactado, sub-base de brita, base, asfalto base e capa de rolamento (+ faixa). setPro
- `corte_terreno` 8×6×2.4 m variantes: so_rocha | params: progress=1 | ETAPAS (etapa): Bloco de solo em corte com grama, terra, argila e rocha — para explicar fundações e muros de arrimo. setProgress(p) revela as camadas de bai
- `guindaste` 21×4×26.9 m variantes: baixo | params: height=22, jib=16, angle=0 | ETAPAS (etapa): Guindaste de torre com lança, contrapeso, cabo e gancho. setProgress(p) gira a lança uma volta. Torre de 22 m.

### Árvores e plantas
- `arvore_redonda` 3.8×3.2×4.4 m variantes: clara, escura, grande, outono | params: height=5, leaf="#5fae4e", trunk="#8a5a34", seed=1: Árvore clássica de tronco marrom e copa arredondada de várias bolas. Altura padrão 5 m.
- `arvore_frutifera` 3.7×2.8×4.1 m variantes: laranja, limao | params: fruit="#e8452c", leaf="#4f9d4a", seed=2: Árvore de copa redonda com frutas (bolinhas coloridas), tipo laranjeira ou macieira. 4 m.
- `arvore_pinheiro` 3×3×6.2 m variantes: clara, alta, nevada | params: height=6, leaf="#2f7d4a", layers=4: Árvore em forma de cone, feita de camadas empilhadas. Altura padrão 6 m.
- `palmeira` 4.5×4.5×7.8 m variantes: baixa, alta | params: height=7, leaf="#4faa52", seed=1: Palmeira de tronco levemente curvo em gomos e folhas compridas. 7 m.
- `arbusto` 1.8×1.6×1.5 m variantes: florido, claro | params: leaf="#4f9d4a", flowers=false, seed=1: Moita baixa de bolas verdes, para cercas vivas e jardins. 1,2 m.

### Ruas e terreno
- `rua_reta` 11.7×20×0.2 m variantes: larga, sem_calcada, com_faixa | params: length=20, lanes=2, laneWidth=3.4, sidewalk=2.2, crosswalk=false: Trecho de rua com asfalto, faixa central, meio-fio e calçadas dos dois lados. Corre ao longo de Z.
- `cruzamento` 27×27×0.2 m variantes: longo | params: arm=8, lanes=2: Encontro de duas ruas em cruz, com faixas de pedestre nas quatro pontas e quarteirões de calçada nos cantos. 7 m de pista, braços de 8 m.
- `chao` 20×20×0.3 m variantes: terra, areia, concreto, asfalto | params: type="grama", size=20, seed=1: Placa de chão quadrada com manchas de cor: grama, terra, areia, concreto ou asfalto.
- `campo_futebol` 30×44×2.8 m variantes: pequeno | params: length=40, width=26: Gramado listrado com linhas brancas (área, círculo central) e duas traves. 40 × 26 m (reduzido).

### Veículos
- `carro_sedan` 2.1×4.5×1.5 m variantes: azul, branco, taxi, verde | params: color="#d9473a", taxi=false | rodas giram ao mover: Carro de passeio com porta-malas. 1,8 × 4,4 m. Rodas giram com rollWheels().
- `carro_hatch` 2.1×3.9×1.5 m variantes: vermelho, amarelo, preto | params: color="#3d6fb6" | rodas giram ao mover: Carro compacto de traseira alta. 1,8 × 3,8 m.
- `onibus` 2.6×10.1×3.3 m variantes: vermelho, azul, verde | params: color="#f2c94c", stripe="#3d6fb6" | rodas giram ao mover: Ônibus urbano com janelões, letreiro e portas. 2,5 × 10 m, 3,1 m de altura.
- `caminhao_cacamba` 2.6×9.1×2.9 m variantes: amarelo, azul, levantada | params: cab="#f28c28", bed="#7b8794", tilt=0 | ETAPAS (etapa) | rodas giram ao mover: Caminhão basculante para terra e entulho. setProgress(0..1) levanta a caçamba. 2,5 × 10 m.
- `betoneira` 2.6×9.5×4.4 m variantes: verde, azul | params: cab="#f2f2f2", drum="#f28c28" | gira/anima sozinho | rodas giram ao mover: Caminhão de concreto com tambor listrado que gira (updateScenery(obj, t)). 2,5 × 9 m.
- `rolo_compressor` 1.7×4.4×3.1 m variantes: laranja, azul | params: color="#f2c94c" | rodas giram ao mover: Máquina de compactar asfalto e solo, com dois tambores de aço e cabine aberta. 1,9 × 3,6 m. Os tambores giram com rollWheels().
- `vibroacabadora` 3.4×6×3.2 m variantes: laranja, azul | params: color="#f2c94c": Máquina que espalha o asfalto quente em camada uniforme: caçamba na frente (recebe a massa do caminhão), esteiras e a régua alisadora atrás.
- `espargidor` 2.9×17.3×3.3 m variantes: jorrando, vermelho | params: cab="#f2f2f2", tank="#2f3338", spraying=false | ETAPAS (etapa) | rodas giram ao mover: Caminhão-tanque que espalha o ligante asfáltico líquido (imprimação e pintura de ligação). setProgress(1) liga o jato e deixa a faixa escura

### Objetos de rua e obra
- `cone` 0.4×0.4×0.7 m variantes: amarelo | params: color="#f28c28": Cone laranja com faixa branca e base quadrada. 0,6 m.
- `barreira` 2×0.7×1.1 m variantes: longa | params: length=2: Cavalete com tábuas listradas vermelho/branco para isolar uma área. 2 × 1 m.
- `pilha_tijolos` 1.2×0.9×0.8 m variantes: baixa, clara | params: brick="#b8573b", rows=6: Pilha de tijolos sobre um pallet de madeira. 1,2 × 0,8 m, 0,8 m de altura.
- `saco_cimento` 1.3×0.4×0.4 m variantes: um, muitos | params: count=6: Pilha de sacos de cimento com etiqueta azul. 0,6 m de lado.
- `carrinho_mao` 0.7×2.1×0.7 m variantes: azul, vermelho | params: color="#f2c94c" | rodas giram ao mover: Carrinho de obra com caçamba, uma roda e dois cabos. 0,7 × 1,5 m. A roda gira com rollWheels().
- `escada` 0.6×0.7×2.4 m variantes: alta | params: height=2.4: Escada de madeira inclinada (encostada). 2,4 m.
- `poste_luz` 0.3×1.5×6 m variantes: baixo | params: height=6, color="#7b8794": Poste de rua com braço e lâmpada acesa. 6 m.
- `semaforo` 0.4×0.5×3.9 m variantes: amarelo, verde | params: state="vermelho": Semáforo de poste com três luzes; escolha qual está acesa.
- `placa_pare` 1.2×0.1×2.9 m: Placa octogonal vermelha em poste. 2,4 m.
- `banco` 1.6×0.6×1 m variantes: verde | params: color="#a9743f": Banco de madeira com pés de ferro. 1,6 × 0,6 m.
- `cerca` 4.1×0.1×1 m variantes: branca | params: length=4, color="#a9743f": Trecho de cerca de madeira com mourões e duas travas. 4 m (ajustável).
- `muro` 4.1×0.3×2.3 m variantes: tijolo, cinza | params: length=4, height=2.2, color="#e8dcc4": Trecho de muro de alvenaria com capeamento. 4 m de comprimento, 2,2 m de altura.
- `hidrante` 0.4×0.3×0.8 m: Hidrante vermelho de calçada. 0,7 m.
- `lixeira` 0.6×0.7×0.9 m variantes: azul, amarela | params: color="#4f9d5a": Lixeira de rua com tampa. 0,9 m.
- `caixa_madeira` 0.9×0.9×0.8 m variantes: grande | params: size=0.8: Caixote de madeira com travessas em X. 0,8 m.
- `bueiro` 0.9×0.6×0.1 m: Grade de escoamento de água da chuva, ao nível do asfalto junto ao meio-fio. 0,9 × 0,5 m.
- `presente_caixa` 1.7×1.7×1.9 m variantes: aberto, dourado | params: cor="#e11d48", laco="#facc15", aberto=0 | ETAPAS (etapa): Caixa de presente/prêmio colorida com laço dourado e tampa animável com "etapa" (setProgress 0..1 abre a tampa revelando brilho).
- `trofeu` 2×1.3×2.6 m | params: cor="#eab308" | gira/anima sozinho: Troféu de campeonato/conquista com pedestal, duas alças e cálice dourado giratório. update(t).
- `placa_alerta_3d` 1.7×1.7×3.3 m variantes: amarelo | params: cor="#ef4444" | gira/anima sozinho: Totem / placa de alerta luminosa com triângulo de perigo e giroflex no topo piscando. Ideal para golpes, perigos e avisos. update(t).
- `carrinho_compras` 1.2×1.7×1.7 m variantes: vermelho | params: cor="#2563eb" | rodas giram ao mover: Carrinho de supermercado / e-commerce com caixas dentro e rodas que giram ao mover.
- `caixa_som` 1.5×1.2×2.3 m | params: cor="#0ea5e9" | gira/anima sozinho: Caixa de som de estúdio com alto-falantes pulsando no ritmo e anel luminoso. update(t).

### Formas e peças livres (para montar qualquer coisa)
- `forma` 1×1×1 m variantes: tanque, bola, lampada | params: tipo="caixa", tamanho=[1,1,1], cor="#8a95a3", brilho=false, emissivo=false, apoiada=true, rot=[0,0,0], opacidade=1: Peça básica para montar qualquer coisa (tanque, bloco, pilar, bola, lâmpada, quadro, vidro...). Suporta rot [rx,ry,rz] e opacidade.
- `composto` 1.4×0.9×1.4 m | params: partes=[{"tipo":"caixa","pos":[0,0.5,0],"tamanho":[1.4,1,0.9],"cor":"#3b82f6"},{"tipo":"cilindro","pos":[0,1.2,0],"tamanho":[0.4,0.4,0.4],"cor":"#facc15","brilho":true}]: Construtor procedural multi-peças para criar QUALQUER detalhe 3D que não exista pronto no catálogo! Passe params.partes: [{ tipo, pos:[x,y,z
- `tubo` 3.3×0.3×2.3 m variantes: vermelho, azul, cobre | params: pontos=[[0,0,0],[0,2,0],[3,2,0]], raio=0.15, cor="#9aa7b5": Tubulação por pontos [x,y,z] (cano, fio, mangueira, veia). Use junto de um fluxo com "caminho" igual aos pontos para mostrar o que passa den

### Máquinas e processos animados
- `engrenagem` 2.4×0.4×2.4 m variantes: prata, vermelha | params: dentes=12, raio=1, cor="#c9a227", velocidade=60, fase=0 | gira/anima sozinho: Engrenagem que gira sozinha (eixo para a câmera, +Z). Use duas lado a lado com velocidades opostas e "fase" diferente para mostrar transmiss
- `helice` 2.5×0.4×2.4 m variantes: turbina, ventilador | params: pas=4, raio=1.2, cor="#e8eef5", velocidade=360 | gira/anima sozinho: Hélice, pá de ventilador ou turbina que gira sozinha (eixo +Z). update(t).
- `esteira` 6.4×1.1×1.1 m variantes: subindo, graos, areia | params: comprimento=6, largura=0.9, inclinacao=0, material="pedra", velocidade=1 | gira/anima sozinho: Esteira com material andando sobre ela (pedra, areia, grão, carvão...). Pode ser inclinada. update(t).
- `monte` 3.2×3.1×1 m variantes: areia, terra, grao, pequeno | params: material="pedra", raio=1.6, progress=1 | ETAPAS (etapa): Pilha de pedra, areia, terra, grão, carvão ou asfalto. setProgress(0..1) faz o monte CRESCER (combine com um fluxo caindo em cima).
- `tanque` 2.6×2.6×3.1 m variantes: agua, leite, oleo, grao | params: raio=1.2, altura=3, liquido="#3fa5e0", casca="#cfd8e3", nivel=0.6 | ETAPAS (etapa): Reservatório (água, leite, grão, combustível) com casca transparente e o conteúdo visível. setProgress(0..1) muda o NÍVEL (encher/esvaziar).
- `misturador` 2.8×2.8×2.3 m variantes: tinta, concreto, massa | params: raio=1.4, conteudo="#9a8f7a", pas="#f2c94c", velocidade=90 | gira/anima sozinho: Tanque aberto com pás girando e o conteúdo sendo misturado (massa, tinta, concreto, comida). Visto de cima fica bonito. update(t).
- `escavadeira` 3.6×10.2×3.9 m variantes: laranja, rapida | params: cor="#f2c94c", ciclo=6, fase=0 | gira/anima sozinho: Escavadeira que cava, gira e despeja em ciclo (update). Para mostrar terraplenagem, mineração, obra. Cava na frente (+Z) e despeja à esquerd
- `fabrica_processo` 25.2×15×22 m variantes: graos, areia | params: material="pedra", carregando=true, velocidade=1 | gira/anima sozinho: Linha de processamento animada: 3 silos de matéria-prima, esteira subindo até um tambor rotativo aquecido (com chama), chaminé soltando fuma

### Energia, ciência e espaço
- `turbina_eolica` 7.9×3.2×14.5 m variantes: grande, rapida | params: altura=9.5, cor="#f4f6f8", velocidade=120 | gira/anima sozinho: Torre de energia eólica com nacele no topo e três pás aerodinâmicas que giram continuamente. update(t).
- `painel_solar` 3.4×2×2.2 m variantes: inclinado, duplo | params: inclinacao=28, cor="#1d4ed8" | gira/anima sozinho: Placa fotovoltaica inclinada com células azuis, estrutura metálica e indicador de geração. update(t).
- `barragem_hidreletrica` 11×9×5.5 m variantes: cheia | params: velocidade=180 | ETAPAS (etapa) | gira/anima sozinho: Barragem com reservatório de água, vertedouro, casa de força e turbina hidráulica girando. update(t) e etapa.
- `atomo` 4.3×3.9×4.1 m variantes: energia, grande | params: escala=1.6, corEletron="#38bdf8", velocidade=1.6 | gira/anima sozinho: Núcleo de prótons e nêutrons brilhantes com elétrons orbitando em 3 anéis inclinados. update(t).
- `molecula_dna` 2.5×2.5×4.3 m variantes: rapida | params: altura=4.2, velocidade=45 | gira/anima sozinho: Cadeia de DNA em dupla hélice colorida girando sobre suporte científico. update(t).
- `microscopio` 1.5×1.9×3 m variantes: azul | params: cor="#f8fafc": Microscópio óptico de laboratório com platina iluminada, revólver de lentes e ocular.
- `bancada_quimica` 3.4×1.6×2.8 m | gira/anima sozinho: Mesa química com 3 frascos coloridos, bico de Bunsen aceso e bolhas reagindo. update(t).
- `motor_pistao` 2.2×1.8×4.1 m variantes: rapido | params: velocidade=240 | gira/anima sozinho: Cilindro de motor transparente mostrando virabrequim, biela, pistão subindo e vela soltando faísca. update(t).
- `bateria_energia` 1.6×1.3×2.7 m variantes: vazia, cheia | params: nivel=0.8, cor="#22c55e" | ETAPAS (etapa): Célula de bateria com visor transparente mostrando o nível de carga subindo de 0 a 100%. Use "etapa".
- `foguete` 2×2×8.5 m variantes: lancamento, estacionado | params: altura=7.2, aceso=true | gira/anima sozinho: Foguete branco e vermelho com escotilha, quatro aletas e motor com chama animada. update(t).
- `planeta_terra` 6.9×4.4×5 m variantes: marte, saturno, lua | params: raio=2.1, mar="#2563eb", terra="#22c55e", aneis=false, lua=true | gira/anima sozinho: Planeta girando com continentes, calotas polares e lua em órbita (variantes: marte, saturno, lua). update(t).
- `satelite` 6.4×1.6×2.5 m | params: altura=2.2 | gira/anima sozinho: Satélite dourado com painéis solares azuis, antena parabólica girando e sinal piscando. update(t).

### Tecnologia, saúde e finanças
- `servidor_rack` 1.3×1.2×2.5 m variantes: ia | params: altura=2.5 | gira/anima sozinho: Armário de servidores de IA e nuvem com lâminas iluminadas e LEDs piscando em sequência. update(t).
- `computador_setup` 2.4×1.1×2.1 m variantes: roxo | params: corTela="#0ea5e9" | gira/anima sozinho: Mesa moderna com monitor widescreen aceso, teclado, mouse e gabinete RGB. update(t).
- `smartphone_gigante` 1.5×0.9×3.2 m variantes: roxo, verde | params: corTela="#2563eb" | gira/anima sozinho: Celular vertical grande em suporte, com tela iluminada e notificações pulsando. Ideal para vídeos de apps e redes.
- `robo_ia` 1.3×0.9×2.4 m variantes: dourado | params: cor="#f8fafc", acento="#38bdf8" | gira/anima sozinho: Robô futurista simpático com visor de olhos brilhantes, antena e movimento suave de flutuação/olhar. update(t).
- `antena_torre` 3.3×3.3×8 m | params: altura=7.5 | gira/anima sozinho: Torre metálica vermelha e branca com antenas de telecomunicação e ondas de sinal expandindo. update(t).
- `coracao_3d` 2.2×2.2×2.9 m variantes: acelerado | params: bpm=72 | gira/anima sozinho: Coração anatômico estilizado com aorta, artérias e batimento cardíaco realista (lub-dub). update(t).
- `cerebro_3d` 2×2.1×2 m variantes: azul | params: cor="#f472b6" | gira/anima sozinho: Cérebro estilizado com dois hemisférios e impulsos elétricos luminosos disparando entre neurônios. update(t).
- `ambulancia` 2.3×5.2×2.3 m | params: cor="#f8fafc" | gira/anima sozinho | rodas giram ao mover: Ambulância branca com faixa vermelha, cruz médica e giroflex vermelho/azul piscando. update(t) e rodas giram.
- `leito_hospital` 2.4×2.5×2.1 m | gira/anima sozinho: Cama de hospital com colchão, suporte de soro e monitor de sinais vitais com tela acesa.
- `grafico_barras` 4.6×1.4×3.5 m variantes: crescendo | params: progresso=1 | ETAPAS (etapa): Gráfico financeiro com cinco barras coloridas que crescem animadas com "etapa" (setProgress).
- `cofre_banco` 2.2×3.1×2.3 m variantes: fechado, aberto | params: abertura=0.35 | ETAPAS (etapa): Cofre forte blindado com barras de ouro dentro; "etapa" abre a porta giratória.
- `moeda_pilha` 2.8×0.8×1.6 m | params: progresso=1 | ETAPAS (etapa): Três colunas crescentes de moedas douradas; "etapa" (setProgress) faz as pilhas subirem.
- `escudo_digital` 3.2×2.1×3.2 m variantes: verde, alerta | params: cor="#2563eb", energia="#38bdf8" | ETAPAS (etapa) | gira/anima sozinho: Escudo cibernético azul brilhante com anel de proteção girando; use "etapa" para surgir protegendo dados. update(t) e etapa.
- `cadeado_senha` 1.8×1.2×2.4 m variantes: aberto, fechado | params: fechado=1 | ETAPAS (etapa) | gira/anima sozinho: Cadeado gigante com arco metálico que fecha e muda de vermelho para verde seguro com "etapa" (setProgress 0..1). update(t).
- `tela_site` 3.1×0.9×2.5 m variantes: falso, seguro | params: falso=false | gira/anima sozinho: Janela de site com barra de endereço, login e senha (variantes: seguro, falso para golpes/phishing). update(t).
- `cartao_banco` 2.6×2.1×2.3 m variantes: black, alerta, verde | params: cor="#1d4ed8", dourado=false | gira/anima sozinho: Cartão de crédito/débito gigante flutuante com chip dourado, tarja e números em relevo. Ótimo para finanças, compras e proteção de dados. up
- `mensagem_alerta` 2.7×0.3×2 m variantes: perigo, premio, seguro | params: tipo="perigo" | gira/anima sozinho: Balão flutuante de SMS/WhatsApp/notificação com linhas de texto e selo de perigo, prêmio ou seguro. Variantes: perigo, premio, seguro. updat
- `chave_ouro` 2.4×1.7×1.9 m variantes: azul, prata | params: cor="#eab308" | gira/anima sozinho: Chave metálica dourada ou azul flutuante representando senhas, tokens, acesso ou segurança digital. update(t).
- `malware_bug` 2.1×1.8×1.3 m variantes: roxo | params: cor="#dc2626" | gira/anima sozinho: Representação visual amigável de ameaça digital / vírus / bug cibernético para vídeos educativos de segurança. update(t).
- `lupa_busca` 1.9×0.2×2.5 m | params: cor="#334155" | gira/anima sozinho: Lupa 3D com aro metálico e lente azul transparente que se move examinando detalhes, verificação ou investigação. update(t).
- `camera_seguranca` 1.1×1.5×2.8 m | params: cor="#f8fafc" | gira/anima sozinho: Câmera CFTV em poste fazendo varredura contínua com LED de gravação aceso. update(t).
- `chip_processador` 3×3×0.6 m variantes: roxo, verde | params: cor="#0284c7" | gira/anima sozinho: Processador eletrônico com pinos dourados, base de placa e núcleo brilhante pulsando. Ótimo para IA, tecnologia e eletrônica. update(t).
- `qr_code_3d` 2.3×0.8×2.4 m | params: cor="#0ea5e9" | gira/anima sozinho: Placa com padrão QR Code em relevo e feixe de leitura luminoso varrendo de cima a baixo. update(t).
- `drone` 2.8×2.1×0.7 m variantes: preto | params: cor="#f8fafc" | gira/anima sozinho: Drone voador com 4 hélices girando rápido, câmera estabilizada e LEDs de navegação. update(t).
- `camera_foto` 1.1×1.4×2.2 m | params: cor="#1e293b" | gira/anima sozinho: Câmera de cinema/foto em tripé com lente telescópica e flash piscando. update(t).

### Aviação, trens e navios
- `aviao` 9.2×9.8×3.9 m variantes: vermelho, carga | params: cor="#f8fafc", detalhe="#2563eb" | gira/anima sozinho | rodas giram ao mover: Jato comercial com fuselagem, asas, janelas e turbinas girando continuamente. update(t).
- `navio_carga` 3.5×10.8×4.9 m | gira/anima sozinho: Navio porta-contêineres com casco vermelho/escuro, ponte de comando e pilhas de contêineres coloridos. update(t).
- `trem_metro` 2.7×10.2×3.8 m variantes: vermelho, azul | params: cor="#f8fafc", faixa="#2563eb" | rodas giram ao mover: Vagão de metrô ou trem-bala com frente aerodinâmica, janelões e pantógrafo elétrico. Rodas giram ao mover.
- `helicoptero` 5.6×6.8×2.3 m variantes: policia, resgate | params: cor="#dc2626" | gira/anima sozinho: Helicóptero completo com cabine de vidro, patins de pouso, rotor principal e rotor de cauda girando. update(t).
- `moto` 0.9×2.5×1.2 m variantes: azul, preta | params: cor="#dc2626" | rodas giram ao mover: Moto esportiva/urbana com farol aceso, guidão e rodas que giram ao mover.
- `bicicleta` 0.7×2.4×1.2 m variantes: vermelha, azul | params: cor="#16a34a" | rodas giram ao mover: Bicicleta urbana leve com quadro triangular, selim, guidão e rodas giratórias.
- `submarino` 2×5.8×3.5 m variantes: azul | params: cor="#eab308" | gira/anima sozinho: Submarino amarelo ou azul com periscópio, janelas iluminadas e hélice traseira girando. update(t).

### Móveis e interiores
- `mesa_escritorio` 2.8×2.1×1.8 m variantes: clara, escura | params: madeira="#b45309": Escrivaninha moderna com cadeira giratória, luminária acesa e caderno/porta-lápis. Deixa cenas internas muito mais ricas.
- `sofa_sala` 3.2×2.6×1.4 m variantes: bege, azul | params: cor="#475569": Sofá moderno de 3 lugares com almofadas coloridas e mesinha de centro.
- `tv_tela` 3.4×0.9×2.6 m | params: corTela="#0ea5e9" | gira/anima sozinho: Rack de sala com Smart TV widescreen e conteúdo luminoso animado na tela. update(t).
- `cama_quarto` 2.3×3×1.4 m variantes: rosa, cinza | params: edredom="#3b82f6": Cama confortável com cabeceira de madeira, travesseiros e edredom.
- `relogio_parede` 2.2×1.7×2.9 m variantes: azul | params: cor="#dc2626" | gira/anima sozinho: Relógio grande com ponteiros girando em tempo real para representar tempo, prazos e espera. update(t).

### Natureza, casa e história
- `cozinha_fogao` 2.8×1.1×2.4 m | gira/anima sozinho: Bancada de cozinha com forno, chamas azuis ligadas, panela fervendo e vapor subindo. update(t).
- `geladeira` 1.2×1.6×2.2 m variantes: branca, aberta | params: abertura=0.35, cor="#cbd5e1" | ETAPAS (etapa): Geladeira dupla com prateleiras internas visíveis quando "etapa" abre a porta.
- `elevador` 2.4×2.4×7.6 m variantes: terreo, topo | params: altura=6.4, andar=0.5 | ETAPAS (etapa): Poço de elevador em corte com cabine de vidro, contrapeso e polia; "etapa" (setProgress) sobe e desce a cabine.
- `piramide` 13×13×4.8 m variantes: grande | params: tamanho=6.4: Pirâmide monumental de arenito dourado com cume brilhante, entrada e dois obeliscos.
- `castelo_torre` 5.1×5.2×6.5 m variantes: azul | params: corBandeira="#dc2626" | gira/anima sozinho: Fortaleza de pedra com ameias, portão de madeira, torres laterais e bandeira tremulando. update(t).
- `vulcao` 6.6×6.6×5.1 m variantes: calmo | params: ativo=true | gira/anima sozinho: Montanha vulcânica com cratera de lava incandescente e rochas sendo ejetadas. update(t).
- `nuvem_chuva` 3.4×1.9×4.4 m variantes: tempestade, leve | params: altura=3.6, raio=true | gira/anima sozinho: Nuvem flutuante com gotas de chuva caindo e relâmpagos ocasionais. Útil para clima, ciclo da água e computação em nuvem. update(t).
- `balanca_justica` 3.5×2×2.7 m | params: cor="#d97706" | gira/anima sozinho: Balança clássica dourada com dois pratos suspensos que oscilam suavemente. Ótima para leis, direitos, prós e contras. update(t).
- `lousa_quadro` 2.8×1×2.8 m variantes: branca | params: branca=false: Lousa verde ou branca em cavalete de madeira com gráfico desenhado, giz e apagador. Ideal para explicações didáticas.
- `livro_aberto` 2.5×1.7×1.6 m variantes: azul | params: capa="#b91c1c" | gira/anima sozinho: Livro aberto em suporte com páginas cremes e brilho sutil de conhecimento. update(t).
