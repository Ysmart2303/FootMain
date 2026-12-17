# FootMain

<div align="center">

**Simulador de carreira de futebol no navegador**

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

*Crie seu jogador, escolha uma posição no 4-3-3, suba de overall e construa uma lenda.*

</div>

---

📖 Sobre o projeto

FootMain é um simulador de carreira de futebol feito 100% em HTML, CSS e JavaScript puro, sem frameworks nem dependências externas. Você cria um jogador, escolhe sua posição em um campo interativo 4-3-3, define nacionalidade e clube-alvo, e então acompanha a evolução da carreira temporada após temporada — ou simula tudo de uma vez.

Todos os dados ficam salvos no localStorage do navegador, então suas carreiras, histórico, ranking e configurações persistem entre sessões.

---

✨ Funcionalidades

🎮 Simulação de carreira

· Posições interativas — 11 posições clicáveis no campo (GOL, ZCE, ZCD, LE, LD, ME, MC, MD, PE, CA, PD).
· Sistema de atributos — Finalização, Passe, Drible, Velocidade, Defesa, Físico e Reflexos evoluem com a idade.
· Potencial único por jogador — Cada carreira tem seu próprio teto de evolução (de comum a gênio).
· Engine por overall — Simulação jogo a jogo com distribuição de Poisson para gols e assistências.
· Curva de carreira realista — Evolução na juventude, pico aos 25-29, declínio físico após os 33.
· Eventos sazonais — Lesões e suspensões reduzem jogos; hat-tricks e passes decisivos adicionam gols e assistências, com registro no histórico.
· Simulação completa — Gere temporada por temporada ou simule a carreira inteira de uma vez.
· Formação na base — Escolha uma das três bases disponíveis para sua nacionalidade e dispute apenas a Copinha antes de chegar ao profissional.
· Formações profissionais — Clubes escolhem automaticamente entre 4-3-3, 4-4-2, 4-2-4, 5-4-1, 5-3-2, 4-2-3-1 e 3-5-2 conforme a qualidade e as posições do elenco; adaptações táticas preservam a posição original do jogador.
· Promoção por desempenho — Destaques em gols, assistências ou na conquista da Copinha geram um convite para o time principal, que pode ser aceito ou recusado; quem recusar continua na base e pode receber novos convites em temporadas futuras.

💼 Contratos e transferências

· Ofertas de contrato com duração limitada pela idade limite.
· Clube-alvo com maiores chances de aparecer nos sorteios.
· Sistema de rompimento de contrato (limite configurável, padrão: 3).
· Janela de transferências entre temporadas.

🏆 Títulos e conquistas

· Títulos coletivos: Liga Nacional, Copa Nacional, Copa Continental, Copa do Mundo, Intercontinental, Mundial de Clubes, entre outros.
· Eliminatórias da Copa do Mundo: calendário de três temporadas, classificação por confederação e vagas que determinam a participação no Mundial.
· Formatos continentais: CONMEBOL em turno e returno (18 jogos e 7 vagas); UEFA em grupos e fase classificatória adicional; CAF em grupos; AFC e CONCACAF com grupos finais e vagas adicionais; OFC com grupos e decisão da vaga.
· Títulos individuais: Bola de Ouro, Golden Boy, Chuteira de Ouro, Luva de Ouro.
· Bola de Ouro: premia atacantes e meio-campistas com 75% de desempenho individual, 15% de campanhas coletivas e 10% de participação; exige 40% dos jogos da liga. Gols, assistências e campanhas coletivas são ponderados pela dificuldade da competição, com maior peso para a Premier League e Champions League. As campanhas continentais são geradas por força para todas as confederações, independentemente do continente do jogador. Goleiros e defensores concorrem às suas premiações próprias. A modal final sempre mostra o top 10 e a posição do jogador, mesmo fora da lista, e exibe a colocação em vez de fases eliminatórias para campanhas de liga.
· 40 conquistas desbloqueáveis divididas em 8 categorias, incluindo hat-tricks e Over.
· Recordes históricos de gols, assistências, títulos, hat-tricks e Over.

📊 Progressão e rankings

· Histórico completo de temporadas com filtros (gols, assistências, prêmios).
· Ranking das 5 melhores carreiras com filtros por posição e seleção.
· Listas de opções dos filtros exibidas em janelas visuais com busca para listas extensas.
· Exibição do total de hat-tricks feitos por cada jogador no ranking.
· Detalhes completos da trajetória (temporada a temporada) de cada carreira.
· Pontuação calculada com pesos para gols, assistências, prêmios e títulos.
· Recordes históricos agregados em Web Worker quando disponíveis; em `file://` ou navegadores sem suporte, o cálculo usa a interface principal.

⚙️ Configurações avançadas

· Página dedicada de configurações com presets prontos: Padrão, Realista, Arcade, Lendário e Hardcore.
· Ajuste de multiplicadores (jogos, gols, assistências, títulos).
· Chance de cada título conquistado.
· Força de cada seleção e de cada clube (filtrável por liga).
· Modo avançado com JSON para importar/exportar configurações.

🎨 Interface

· Tema claro e escuro com persistência.
· Design responsivo para celular, tablet e desktop.
· Menu lateral acessível com navegação por teclado.
· Modais acessíveis (ARIA) para confirmações e escolhas.

💾 Tela inicial e carreiras salvas

· Tela inicial ao abrir o jogo, com botão **Continuar** em destaque e atalhos para ranking, histórico, conquistas e configurações.
· Até **3 carreiras** salvas por navegador, com troca de carreira sem perder o progresso da anterior.
· Renomear saves, apagar carreiras e importar/exportar backups em `.json`.
· A carreira ativa é arquivada automaticamente antes de criar outra ou trocar de slot.
· Histórico e ranking continuam compartilhados entre todas as carreiras.
· A tela inicial pode ser reaberta pelo topo do site ou pelo menu lateral; `?menu=1` força a abertura.
· Modo **jogador real**: escolha um dos jogadores reais cadastrados (com busca) e refaça a carreira dele — estreia no ano real, clube inicial dele, posição/seleção preenchidas e travadas, e aposentadoria na idade prevista. O potencial do craque é derivado do ranking histórico do jogador.

---

🚀 Como usar

1. Clone o repositório:
   ```bash
   git clone https://github.com/Ysmart2303/FootMain.git
   ```
2. Abra o arquivo index.html no seu navegador.

Não é necessário instalar nada, usar npm ou rodar um servidor. Basta abrir o arquivo. 😉

### Diagnóstico de desempenho

No console do navegador, habilite a coleta antes da simulação e consulte o relatório ao terminar:

```js
FootMainPerformance.reset();
FootMainPerformance.enable();
// Execute a simulação pelo jogo.
FootMainPerformance.report();
```

O relatório agrega chamadas, tempo total, média e máximo por etapa. A coleta permanece desligada por padrão; use `FootMainPerformance.enable(false)` para desativá-la.

🕹️ Primeiros passos

1. Digite seu nome e idade inicial.
2. Defina a idade limite (até quando sua carreira vai).
3. Escolha sua nacionalidade e uma das três bases disponíveis.
4. Clique em uma das 11 posições no campo.
5. Inicie a carreira e dispute a Copinha; destaque-se para ser promovido ao profissional.
6. Após a promoção, faça sua estreia no clube profissional que o convidou; depois de uma temporada, poderão chegar propostas de outros clubes. 🏅

---

🗂️ Estrutura do projeto

```
FootMain/
├── index.html              # Página principal do jogo
├── configuracoes.html      # Página de configurações
├── README.md
├── css/
│   ├── style.css           # Estilos globais, temas e responsividade
│   └── tela-inicial.css    # Tela inicial e gerenciador de carreiras
└── js/
    ├── configuracoes/      # Configuração global e tela de configurações
    ├── dados/              # Dados de jogadores
    ├── desenvolvimento/    # Ferramentas de desenvolvimento
    ├── diagnostico/        # Logs de erros
    ├── menus/              # Tema, navegação, tela inicial e modais
    ├── otimizacao/         # Cálculos de recordes e Web Worker
    └── simulacao/          # Simulação principal, slots e jogo a jogo
```

---

🧠 Como funciona a simulação

O motor do jogo calcula cada temporada em três etapas principais:

1️⃣ Evolução dos atributos

Cada atributo evolui conforme a idade, com curva mais acentuada na juventude e queda a partir dos 34 anos. O potencial do jogador (derivado do seu ID de carreira) define o teto de cada atributo — nenhum jogador ultrapassa seu próprio limite. Ao fim de cada temporada, o desempenho rende +1/+2 nos atributos principais da posição (nos dois modos de jogo) e o preparador físico soma mais +2. O treinador de fundamentos permite escolher um atributo para receber +1. O painel de atributos mostra de onde veio cada ganho (idade, desempenho, treino), o teto do potencial e um radar com a evolução em relação à temporada anterior.

Onde cada atributo pesa hoje:

| Atributo | Onde pesa hoje |
| --- | --- |
| Finalização | Gols na simulação (λ por posição); chance de hat-trick; Puskás (≥72); decisões de chute e pênalti no jogo a jogo |
| Passe | Assistências (λ); bônus de assistência; jogadas criadas; reposição do goleiro; transição CA→MC (≥65 com drible); decisões de passe |
| Drible | Gols e assistências (λ); dribles completos; Puskás (≥72); decisões de drible |
| Velocidade | Overall de ATA/ME/ZAG; chance de jogar; interceptações; decisões de recuperação defensiva |
| Defesa | Overall de ZAG/GOL; desarmes; interceptações; pênaltis cometidos; decisões defensivas |
| Físico | Overall de todas as posições; reduz cartões amarelos; reduz lesões; decisões de disputa |
| Reflexos | Overall de GOL; clean sheets; defesas; pênaltis defendidos no motor e no jogo a jogo |

Cada efeito é ajustável na tela de Configurações, na seção Atributos.

2️⃣ Overall

O overall é uma média ponderada dos atributos, com pesos diferentes por posição:

Posição Peso principal
Atacante Finalização (35%), Drible (22%), Velocidade (18%)
Meio-campo Passe (35%), Drible (25%), Finalização (15%)
Zagueiro Defesa (45%), Físico (30%), Passe (15%)
Goleiro Reflexos (50%), Físico (20%), Defesa (20%)

O overall salvo em cada temporada é um cache: é calculado a partir dos atributos (com o fator de familiaridade da posição) e alimenta participação nos jogos, convocação, mercado, prêmios e conquistas.

3️⃣ Simulação jogo a jogo

Para cada jogo da temporada:

· Uma probabilidade de participação é calculada (baseada no overall + fator idade).
· Se o jogador entra em campo, os gols e assistências são sorteados por distribuição de Poisson, cujo λ (média esperada) depende dos atributos ofensivos e da posição.
· Eventos também podem ocorrer: lesões e cartões vermelhos afastam o jogador de jogos seguintes; hat-tricks adicionam 3 gols e passes decisivos adicionam 2 assistências. Os eventos são salvos e exibidos no histórico da temporada.

4️⃣ Títulos

As chances de títulos coletivos e individuais seguem probabilidades configuráveis, com bônus baseado na força do clube e na força da seleção do jogador.

---

🛠️ Tecnologias

· HTML5 — Estrutura semântica e acessível.
· CSS3 — Grid, Flexbox, variáveis, :has(), temas claro/escuro.
· JavaScript (ES6+) — Async/await, promises, localStorage, modularização por arquivo.
· Web APIs — localStorage, crypto.randomUUID, navigator.clipboard, Intl.NumberFormat (via toLocaleString).

Zero dependências externas. Nenhum framework, nenhuma biblioteca, nenhum build step.

---

🎯 Filosofia do projeto

· Simples de rodar: apenas abra o HTML.
· Simples de manter: código em arquivos separados com responsabilidades claras.
· Extensível: configurações externas permitem experimentar diferentes "realidades" sem tocar no código.
· Acessível: navegação por teclado, ARIA, contraste adequado.

---

🤝 Contribuindo

Contribuições são sempre bem-vindas! Se você encontrou um bug, tem uma ideia ou quer melhorar algo:

1. Faça um fork do projeto.
2. Crie uma branch para sua feature:
   ```bash
   git checkout -b feature/minha-feature
   ```
3. Faça suas mudanças e commit:
   ```bash
   git commit -m "Adiciona minha feature"
   ```
4. Faça push para sua branch:
   ```bash
   git push origin feature/minha-feature
   ```
5. Abra um Pull Request. 🚀

---

👥 Autores

<table>
  <tr>
    <td align="center">
      <a href="https://github.com/Ysmart2303">
        <b>@Ysmart2303</b>
      </a>
    </td>
    <td align="center">
      <a href="https://github.com/ismaelfreitas210909-dotcom">
        <b>@Haydex11</b>
      </a>
    </td>
  </tr>
</table>

---

📄 Licença

Este projeto é de código aberto para fins educacionais e de portfólio. Sinta-se livre para estudar, usar e modificar.

---

<div align="center">

⚽ Feito com paixão por futebol e código ⚽

"O futebol é o esporte mais popular do mundo — e agora você pode simular uma carreira inteira no navegador."

</div>

## Escudos dos clubes

Os escudos são carregados sob demanda a partir do repositório público [JoseArroyave/football-logos](https://github.com/JoseArroyave/football-logos), usando arquivos SVG hospedados no GitHub. O FootMain consulta uma vez por país o índice de arquivos da fonte e compara os nomes com normalização de acentos, pontuação e sufixos (por exemplo, “São Paulo” e “Sao Paulo FC”), além de aliases associados ao ID interno do clube. O índice fica em memória durante a sessão; a coleção inteira não é baixada nem armazenada no projeto. Quando não há correspondência ou a API externa não responde, a interface apresenta um escudo genérico. Os escudos são marcas de seus respectivos clubes; consulte as condições e os direitos aplicáveis antes de distribuir ou utilizar o projeto comercialmente.
