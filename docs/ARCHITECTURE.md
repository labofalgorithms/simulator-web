# Arquitetura do LabOfAlgorithms

O projeto utiliza JavaScript modular, sem framework e sem etapa de compilação. Isso mantém a publicação gratuita no GitHub Pages e permite abrir o projeto com o Live Server do VS Code.

## Camadas

### `src/js/core`

Código compartilhado por todos os simuladores:

- `simulation-controller.js`: controla passos, execução automática, pausa, retorno e velocidade;
- `simulator-app.js`: conecta um módulo à interface comum (um módulo com `codeScroll: true` ganha a lista de pseudocódigo com rolagem própria, que mantém a linha ativa no meio; serve aos pseudocódigos de várias funções, como o do Heap Sort);
- `storage.js`: acesso seguro ao `localStorage`;
- `analytics.js`: contagem anônima de acessos com o GoatCounter (ver abaixo);
- `icons.js`: ícones compartilhados;
- `utils.js`: funções utilitárias.

### `src/js/modules`

Cada estrutura possui uma pasta independente:

```text
modules/
├── vectors/
│   ├── algorithms.js
│   └── vector-module.js
├── matrices/
│   ├── algorithms.js
│   └── matrix-module.js
├── stacks/
│   ├── algorithms.js
│   └── stack-module.js
├── queues/
│   ├── algorithms.js
│   └── queue-module.js
├── lists/
│   ├── algorithms.js
│   └── list-module.js
├── dynamic-allocation/
│   ├── algorithms.js
│   └── dynamic-allocation-module.js
├── dynamic-stacks/
│   ├── algorithms.js
│   └── dynamic-stack-module.js
├── dynamic-queues/
│   ├── algorithms.js
│   └── dynamic-queue-module.js
├── dynamic-lists/
│   ├── algorithms.js
│   └── dynamic-list-module.js
├── circular-lists/
│   ├── algorithms.js
│   └── circular-list-module.js
├── doubly-linked-lists/
│   ├── algorithms.js
│   └── doubly-linked-list-module.js
├── hash-tables/
│   ├── algorithms.js
│   └── hash-table-module.js
├── binary-search-trees/
│   ├── algorithms.js
│   └── binary-search-tree-module.js
├── tree-traversals/
│   ├── algorithms.js
│   ├── tree-traversal-module.js
│   └── views.js
├── avl-trees/
│   ├── algorithms.js
│   └── avl-tree-module.js
├── b-trees/
│   ├── algorithms.js
│   ├── b-tree-module.js
│   └── views.js
├── recursion/
│   ├── algorithms.js
│   ├── recursion-module.js
│   └── views.js
├── searches/
│   ├── algorithms.js
│   ├── searches-module.js
│   └── views.js
├── shotgun-sort/
│   ├── algorithms.js
│   └── shotgun-sort-module.js
├── selection-sort/
│   ├── algorithms.js
│   └── selection-sort-module.js
├── bubble-sort/
│   ├── algorithms.js
│   └── bubble-sort-module.js
├── insertion-sort/
│   ├── algorithms.js
│   └── insertion-sort-module.js
├── merge-sort/
│   ├── algorithms.js
│   └── merge-sort-module.js
├── quick-sort/
│   ├── algorithms.js
│   └── quick-sort-module.js
├── heap-sort/
│   ├── algorithms.js
│   ├── heap-sort-module.js
│   └── views.js
├── bucket-sort/
│   ├── algorithms.js
│   └── bucket-sort-module.js
├── counting-sort/
│   ├── algorithms.js
│   └── counting-sort-module.js
├── radix-sort/
│   ├── algorithms.js
│   └── radix-sort-module.js
├── partial-sort/
│   ├── algorithms.js
│   └── partial-sort-module.js
├── mixed-sort/
│   ├── algorithms.js
│   └── mixed-sort-module.js
├── greedy/
│   ├── algorithms.js
│   ├── greedy-module.js
│   └── views.js
├── dynamic-programming/
│   ├── algorithms.js
│   ├── dynamic-programming-module.js
│   ├── pseudocode.js
│   ├── steps.js
│   └── views.js
├── backtracking/
│   ├── algorithms.js
│   ├── backtracking-module.js
│   ├── pseudocode.js
│   ├── steps.js
│   └── views.js
├── branch-and-bound/
│   ├── algorithms.js
│   ├── branch-and-bound-module.js
│   ├── pseudocode.js
│   ├── steps.js
│   └── views.js
├── bfs/
│   ├── algorithms.js
│   ├── bfs-module.js
│   ├── model.js
│   ├── pseudocode.js
│   ├── steps.js
│   └── views.js
├── dfs/
│   ├── algorithms.js
│   ├── dfs-module.js
│   ├── model.js
│   ├── pseudocode.js
│   ├── steps.js
│   └── views.js
├── components/
│   ├── algorithms.js
│   ├── components-module.js
│   ├── model.js
│   ├── pseudocode.js
│   ├── steps.js
│   └── views.js
├── graph-basics/
│   ├── algorithms.js
│   ├── graph.js
│   ├── graph-basics-module.js
│   ├── pseudocode.js
│   ├── steps.js
│   └── views.js
├── graph-representations/
│   ├── algorithms.js
│   ├── graph-representations-module.js
│   ├── model.js
│   ├── pseudocode.js
│   ├── steps.js
│   └── views.js
└── shared/
    ├── debug-trace.js
    ├── sort-steps.js
    ├── linear-sort.js
    ├── linear-sort-view.js
    ├── sort-view.js
    ├── recursion-view.js
    ├── call-stack-trace.js
    ├── node-scene.js
    └── tree-scene.js
```

`shared/sort-view.js` reúne o que os módulos de ordenação têm em comum: o vetor com marcadores sobre as células, o cartão de comparação, os contadores, a legenda, o gráfico de barras por passada, os vetores ordenados em paralelo e o editor de números (`renderArray`, `renderCompare`, `renderStats`, `legend`, `renderChart`, `renderLockstep`, `renderVectorEditor`, `parseVector`, `randomVector`). `shared/sort-steps.js` tem a parte de execução: o formato de um passo (`step`), a formatação (`fmt`, `range`, `NONE`) e os itens com letra que marcam a ordem dos repetidos (`tagDuplicates`, `isStable`, `label`, `repeatedExample`). `withRepeats` monta os vetores com repetidos dos exemplos de estabilidade. Selection Sort, Bubble Sort, Insertion Sort, Merge Sort, Quick Sort e Heap Sort usam os dois.

`shared/debug-trace.js` é a execução "como num depurador" dos módulos de Ordenação Parcial e Ordenação Mista: `createDebugger` guarda o vetor de itens `{ v, tag }`, os quadros da pilha de chamadas (cada um com as suas variáveis), os contadores e o registro dos passos (`add`), e com `record` falso o mesmo código roda sem montar passos (as análises, o exemplo de estabilidade e os scripts de conferência usam essa execução). `cmp` monta o cartão de comparação e `outside` lista as posições fora de um trecho.

`shared/recursion-view.js` tem as peças dos módulos recursivos (Merge Sort e Quick Sort): o vetor auxiliar B alinhado com as colunas (`renderAux`), a pilha de chamadas (`renderStack`), os trechos por nível da recursão (`renderLevels`) e as caixas de total (`renderTotals`). O vetor com marcadores continua sendo `renderArray`, que aceita `{ stacked: true }` (marcadores `inicio`, `meio`, `centro`, `fim`, `k`, `pai`, `raiz`, `filho` e `trocar` empilhados sobre a célula), `step.sortedIndices` (posições prontas), `step.pivotIndex` (o pivô, com a classe `pivot`) e `step.splitAfter` (a barra entre as duas metades). Veja "Módulo de Merge Sort" e "Módulo de Quick Sort" abaixo.

`shared/node-scene.js` reúne o que os módulos de lista circular e de lista duplamente encadeada têm em comum: a execução do algoritmo "como num depurador" (`trace`), o layout, as fichas das variáveis, as setas e as animações (`renderScene`, `afterRenderScene`). Veja "Cena de nós com ponteiros" abaixo.

`shared/tree-scene.js` é o equivalente para árvores: a estrutura (`buildTree`, `preorder`, `inorder`, `postorder`, `levelorder`, `heightOf`, `layoutOf`...), a execução "como num depurador" (`treeTrace`) e o desenho (`renderTree`, `afterRenderTree`). É usado pelos módulos de Árvore Binária de Busca, de Percursos em Árvores Binárias e de Árvore AVL. Veja "Módulo de Árvore Binária de Busca", "Módulo de Percursos em Árvores Binárias" e "Módulo de Árvore AVL" abaixo.

`algorithms.js` contém metadados, pseudocódigos e a geração dos estados da simulação. O arquivo `*-module.js` define entrada de dados, parâmetros, renderização e eventos específicos da estrutura.

### `src/js/pages`

- `home.js`: página inicial (tema, contagem de acessos e catálogo);
- `home-catalog.js`: abas (`#estruturas`, `#algoritmos` e `#grafos`) e busca do catálogo da home;
- `vector-simulator.js`: conecta `SimulatorApp` ao `vectorModule`;
- `matrix-simulator.js`: conecta `SimulatorApp` ao `matrixModule`;
- `stack-simulator.js`: conecta `SimulatorApp` ao `stackModule`;
- `queue-simulator.js`: conecta `SimulatorApp` ao `queueModule`;
- `list-simulator.js`: conecta `SimulatorApp` ao `listModule`;
- `dynamic-allocation-simulator.js`: conecta `SimulatorApp` ao `dynamicAllocationModule`;
- `dynamic-stack-simulator.js`: conecta `SimulatorApp` ao `dynamicStackModule`;
- `dynamic-queue-simulator.js`: conecta `SimulatorApp` ao `dynamicQueueModule`;
- `dynamic-list-simulator.js`: conecta `SimulatorApp` ao `dynamicListModule`;
- `circular-list-simulator.js`: conecta `SimulatorApp` ao `circularListModule`;
- `doubly-linked-list-simulator.js`: conecta `SimulatorApp` ao `doublyLinkedListModule`;
- `hash-table-simulator.js`: conecta `SimulatorApp` ao `hashTableModule`;
- `binary-search-tree-simulator.js`: conecta `SimulatorApp` ao `binarySearchTreeModule`;
- `tree-traversal-simulator.js`: conecta `SimulatorApp` ao `treeTraversalModule`;
- `avl-tree-simulator.js`: conecta `SimulatorApp` ao `avlTreeModule`;
- `b-tree-simulator.js`: conecta `SimulatorApp` ao `bTreeModule`;
- `recursion-simulator.js`: conecta `SimulatorApp` ao `recursionModule`;
- `search-simulator.js`: conecta `SimulatorApp` ao `searchesModule`;
- `shotgun-sort-simulator.js`: conecta `SimulatorApp` ao `shotgunSortModule`;
- `selection-sort-simulator.js`: conecta `SimulatorApp` ao `selectionSortModule`;
- `bubble-sort-simulator.js`: conecta `SimulatorApp` ao `bubbleSortModule`;
- `insertion-sort-simulator.js`: conecta `SimulatorApp` ao `insertionSortModule`;
- `merge-sort-simulator.js`: conecta `SimulatorApp` ao `mergeSortModule`;
- `quick-sort-simulator.js`: conecta `SimulatorApp` ao `quickSortModule`;
- `heap-sort-simulator.js`: conecta `SimulatorApp` ao `heapSortModule`;
- `bucket-sort-simulator.js`: conecta `SimulatorApp` ao `bucketSortModule`;
- `counting-sort-simulator.js`: conecta `SimulatorApp` ao `countingSortModule`;
- `radix-sort-simulator.js`: conecta `SimulatorApp` ao `radixSortModule`;
- `partial-sort-simulator.js`: conecta `SimulatorApp` ao `partialSortModule`;
- `mixed-sort-simulator.js`: conecta `SimulatorApp` ao `mixedSortModule`;
- `greedy-simulator.js`: conecta `SimulatorApp` ao `greedyModule`;
- `dynamic-programming-simulator.js`: conecta `SimulatorApp` ao `dynamicProgrammingModule`;
- `backtracking-simulator.js`: conecta `SimulatorApp` ao `backtrackingModule`;
- `branch-and-bound-simulator.js`: conecta `SimulatorApp` ao `branchAndBoundModule`;
- `graph-basics-simulator.js`: conecta `SimulatorApp` ao `graphBasicsModule`;
- `graph-representations-simulator.js`: conecta `SimulatorApp` ao `graphRepresentationsModule`;
- `bfs-simulator.js`: conecta `SimulatorApp` ao `bfsModule`;
- `dfs-simulator.js`: conecta `SimulatorApp` ao `dfsModule`;
- `components-simulator.js`: conecta `SimulatorApp` ao `componentsModule`.

## Idiomas

O JavaScript e as páginas existem em português e em inglês com o mesmo código. `src/js/core/i18n.js` decide o idioma pelo `<html lang>` e oferece `tr(pt, en)` para textos, `locale` para formatar números, `variableName` e `displayValue` para o painel de variáveis. Os módulos escrevem `tr('texto', 'text')` onde mostram texto; as chaves de dados (ids, classes, nomes de propriedades) não mudam, para o português continuar igual. O guia completo, com o fluxo para páginas HTML e os testes, está em [DESENVOLVIMENTO.md](DESENVOLVIMENTO.md#idiomas-português-e-inglês).

## Catálogo da home

`index.html` organiza os módulos em três abas, `#estruturas`, `#algoritmos` e `#grafos`, e cada aba em grupos (dois de `ED`, dois de `ALG` e um de `GRA`, por assunto; a numeração `ED · 01` a `ED · 16` segue pelos dois grupos de ED, `ALG · 01` a `ALG · 18` pelos dois de ALG, e `GRA` começa em `GRA · 01`). `pages/home-catalog.js` liga as abas e a busca:

- o HTML já traz a aba Estruturas de Dados aberta e o script só troca o estado. A aba escolhida fica no `localStorage` (`loa-home-tab`), e um hash `#estruturas`, `#algoritmos` ou `#grafos` na URL tem prioridade, então o breadcrumb dos simuladores continua levando à aba certa;
- os números das abas e dos grupos são contados a partir dos cards `.module-card.available`, sem precisar atualizar à mão;
- a busca ignora acentos e maiúsculas, exige que todas as palavras apareçam e procura no título, na descrição e no `data-keywords` do card. Enquanto há texto na busca, os resultados de todas as abas aparecem juntos; `/` foca a busca e `Esc` limpa.

Para incluir um módulo, copie um card `.module-card.available` para o grupo certo e ajuste o número (`ED · 14`, o seguinte ao último do catálogo), o título (`h4`), a descrição, a contagem de simuladores, o link e o `data-keywords` (sinônimos e termos em inglês que o aluno pode digitar). Os cards `.module-card` sem `available` são os "Em breve".

## Identidade visual

`assets/logo/` guarda o logo (SVG e PNG, em versões para fundo escuro e claro), o favicon, o ícone do iOS, o avatar e a imagem de compartilhamento (`og-image.png`); o `assets/logo/README.md` lista cada arquivo e as regras de uso. Todas as páginas apontam para `favicon.ico`, `favicon.svg` (que troca de cor com o tema do navegador) e `apple-touch-icon.png`; todas as páginas têm `canonical`, as tags `og:` e `twitter:card` e um bloco JSON-LD, e o `og:image` usa a URL absoluta de `labofalgorithms.com`. A home usa o `og-image.png` e cada simulador tem a sua imagem em `assets/og/<pasta>.jpg` (1200 × 630). O `manifest.webmanifest`, na raiz, usa os ícones `icon-192.png` e `icon-512.png`.

O ícone do cabeçalho (`.brand-mark`, na home e no menu lateral dos simuladores) é um SVG inline, e não um `<img>`: assim ele usa `currentColor` com `color: var(--cyan)` e muda junto com o tema (`#22d3ee` no escuro, `#0e7490` no claro), algo que um arquivo externo não consegue por causa do botão de tema. O desenho está repetido nas 30 páginas; ao mudá-lo, troque em todas.

## Contagem de acessos

`core/analytics.js` carrega o script do GoatCounter (`labofalgorithms.goatcounter.com`), que conta cada abertura de página sem cookies e sem guardar o IP. O site continua no GitHub Pages; o GoatCounter só recebe o aviso de acesso. O arquivo é chamado por `home.js` e por `SimulatorApp.start()`, então nenhuma página HTML precisa ser editada. A contagem fica desligada em `localhost`, `127.0.0.1` e `file:`, para os testes não entrarem nos números, e insere no rodapé uma nota de transparência com link para a política de privacidade.

Como trocar de simulador pelo menu lateral não recarrega a página, `SimulatorApp.changeAlgorithm` registra um evento `modulo/simulador` (por exemplo `selection-sort/counting`) por `trackEvent`. O nome do evento não pode começar com `/` e precisa incluir o módulo, porque o GoatCounter não guarda o caminho da página junto com o evento. Para trocar de serviço, basta alterar `analytics.js`.

## Contrato de um módulo

```js
export const module = {
  id: 'nome',
  name: 'Nome',
  category: { name: 'Algoritmos', anchor: 'algoritmos' }, // opcional; o padrão é Estruturas de Dados
  version: '1.0',
  defaultAlgorithmId: 'algoritmo-inicial',
  defaultData: [],
  algorithms,
  buildSteps,
  isValidData(data) {},
  sanitizeData(data) {},
  formatData(data) {},
  createInitialConfig(data) {},
  normalizeConfig(data, config) {},
  renderEditor(context) {},
  renderConfig(context) {},
  renderVisualization(context) {},
  afterRender(context) {}, // opcional: ajusta o DOM logo depois de a visualização ser redesenhada
  handleInput(name, input, app) {},
  handleAction(action, button, app) {},
};
```

`category` define o segundo item do breadcrumb (`Simuladores / Categoria / Módulo / Simulador`) e o âncora da home para onde ele aponta. Módulos de estruturas de dados não precisam declará-lo; os de algoritmos usam `{ name: 'Algoritmos', anchor: 'algoritmos' }`.

`afterRender({ step, stage })` roda depois que o `SimulatorApp` troca o conteúdo de `#visualization-stage`; serve para o que só dá para fazer com o DOM pronto, como restaurar a rolagem horizontal.

O `SimulatorApp` cuida do menu, cabeçalho, pseudocódigo, variáveis, console, reprodução automática, atalhos e tema.

## Módulo de Matrizes

O renderer bidimensional usa coordenadas no formato `"linha,coluna"`. Cada passo pode fornecer:

- `activeCells`;
- `comparedCells`;
- `processedCells`;
- `resultCells`;
- `changedCells`;
- `activeRows` e `activeCols`;
- `secondaryMatrix` para visualizar transformações como transposição;
- `resultVector` para soma por linha e coluna;
- `jagged` e `allocatedRows` para matrizes irregulares.

Isso mantém o controlador genérico e concentra a lógica visual específica dentro do módulo.

## Módulo de Pilhas

Os dados do módulo têm o formato `{ capacity, values }`, em que `values` guarda os elementos da base para o topo (o topo é sempre `values.length - 1`). O renderer desenha uma coluna vertical com uma posição por índice, do maior para o menor, e destaca a linha do topo. Cada passo pode fornecer:

- `activeIndices`, `changedIndices`, `foundIndices`, `processedIndices` (índices de posição na pilha);
- `topo`, quando o índice exibido difere do calculado a partir de `values` (por exemplo, durante o incremento/decremento antes de gravar ou remover um elemento).

`push()` recebe o valor a empilhar por `config.pushValue`; as demais operações (`isFull`, `isEmpty`, `pop`, `peek`, `size`, `show`) operam apenas sobre os dados atuais da pilha.

## Módulo de Alocação Dinâmica

Único módulo conceitual: em vez de uma estrutura de dados, mostra o modelo de memória que as estruturas dinâmicas pressupõem (variável × objeto, referência, `null`, nós ligados). Os dados são `{ values }` com exatamente três inteiros, usados como valores de n1, n2 e n3 nos algoritmos de nós; os dois primeiros algoritmos (`idade ← 20` e `a1 ← novo Aluno()`) usam os exemplos fixos da aula e ignoram esses valores.

Em vez de `step.values`, cada passo carrega uma `scene` com um de dois formatos, escolhidos por `scene.kind`:

- `objects`: `{ vars, objects, error }`. Variáveis de valor (`idade`) ou de referência (`a1`, com `target` = id do objeto, `null` ou `pending`), e objetos com campos. A referência aparece como o endereço do objeto (`a199bh`), como nos slides, sem traçar linhas entre elementos. Campos de realce opcionais: `changedVar`, `activeVar`, `bornObject`, `changedField`.
- `nodes`: `{ nodes, refs, nullSlot }`. Cada nó tem `id`, `value` (`null` = ainda indefinido) e `next` (`undefined` = indefinido, `null` = nulo, número = id do nó apontado). `refs` são as variáveis (`n1`, `atual`...) e aparecem como fichas acima do nó para o qual apontam; `nullSlot` acrescenta um alvo `null` no fim da fileira, onde `atual` termina o percurso. Realces: `activeIndices`/`changedIndices`/`foundIndices`/`processedIndices` (por id de nó), `bornNode`, `justLinked` (anima a seta recém-criada) e `state` (`lost` marca um nó sem referências; `freed` o desvanece, simulando o Garbage Collector).

A seta entre dois nós só fica visível quando o `next` do primeiro realmente é o segundo, então ela aparece exatamente no passo em que `setProximoNo` é executado.

## Módulo de Pilhas Dinâmicas

Diferente dos demais módulos, os dados são apenas `{ values }` (sem `capacity`): a pilha é encadeada por nós e não tem tamanho máximo, então não existe `isFull()`. `values[0]` representa sempre o nó do topo e o restante do array segue a cadeia de referências `próximo` até o nó final, cujo `próximo` é nulo — o renderer desenha essa cadeia como caixas conectadas por setas, com um rótulo `TOPO` apontando para `values[0]` (ou diretamente para o marcador `nulo` quando a pilha está vazia). Como não há um atributo de tamanho, `size()` e `display()` precisam percorrer a pilha nó por nó (`O(n)`), diferente da versão estática. `push()` recebe o valor por `config.pushValue`; as demais operações usam apenas os dados atuais.

## Módulo de Busca em Profundidade

Aula 04 de TGPO1 (GRA · 04). Sete simuladores em três grupos: **Busca em profundidade** (`dfs`, `iterativa`, `caminho`), **Comparações** (`comparar`, `ordem`, ambos `summary: true`) e **Alcance e erros** (`floresta`, `marcar`). Usa `codeScroll`.

**Arquivos.** `dfs/model.js` (a busca sem passos), `pseudocode.js`, `steps.js`, `algorithms.js`, `views.js` e `dfs-module.js`. Os rótulos, a leitura do texto e as listas vêm de `bfs/model.js`; o sorteio e as mensagens de erro, de `shared/graph-input.js`, usado também pela Busca em Largura. A pilha, a tabela e o desenho reaproveitam as classes `bf-`; `df-` são as cores branco, cinza e preto e as duas árvores lado a lado.

**Pseudocódigo.** `dfs` tem as linhas 01 a 19 dos slides 14 e 15. `iterativa` tem as linhas 01 a 19 dos slides 34 e 35, seguidas de `fim enquanto` (sem ele, o motor linha a linha não volta ao laço quando o `se/senão` é o último bloco) e de `DESCOBRIR` e `FINALIZAR`, para serem percorridos linha a linha.

**Dados.** `{ vertices, edges, pos?, directed, s }`, mais `t` em `caminho` e `comparar`; `floresta` não tem origem e guarda em `down` os índices dos enlaces derrubados.

**Conferência** (script descartável). Na rede da aula, pais, `d` e `f` iguais à tabela do slide 31 e as 14 operações de pilha dos slides 36 a 39; 1.500 grafos aleatórios nos dois idiomas contra uma busca independente; nenhum passo completado pelo motor de execução linha a linha. Os exemplos não usam os grafos dos exercícios 2, 3 e 5. A detecção de ciclos (slide 63) ficou para a aula seguinte.

## Módulo de Componentes Conexas

Aula 05 de TGPO1 (GRA · 05). Sete simuladores em três grupos: **Conectividade** (`relacao` `summary`, `busca`), **Algoritmo** (`contar`, `rotular`, `comparar` `summary`) e **Rede e erros** (`enlaces`, `erros` `summary`). Usa `codeScroll`.

**Arquivos.** `components/model.js` (rótulos, caminhos), `pseudocode.js`, `steps.js`, `algorithms.js`, `views.js` e `components-module.js`. Reaproveita `bfs/model.js`, a DFS de `dfs/model.js`, o desenho de `graph-basics/views.js` e as classes `bf-` e `df-`; `cc-c0` a `cc-c5` são as cores das componentes.

**Pseudocódigo.** `contar` e `rotular` têm a numeração dos slides 14 a 17 (8 linhas do laço externo e 10 da BFS). Os nomes usam `_` em vez de `-` (`CONTAR_COMPONENTES`, `BFS_ROTULAR`), porque `line-trace.js` só reconhece cabeçalhos assim. `enlaces` não vem de um slide: é a regra dos slides 33 a 35 escrita como algoritmo.

**Dados.** `{ vertices, edges, pos? }`, mais `s` em `busca`, `u`, `v`, `w` em `relacao` e `novos` (candidatos) e `pick` em `enlaces`. `contar` e `rotular` aceitam o grafo vazio.

**Conferência** (script descartável). Na rede da aula, fila e rótulos iguais aos slides 19 a 21 e o vetor final do slide 31; 1.500 grafos aleatórios nos dois idiomas contra uma união de conjuntos independente; nenhum passo completado pelo motor de execução linha a linha. Os exemplos não usam os grafos dos exercícios 1, 2 e 5; o do exercício 3 é o próprio exemplo dos slides. "Marcar tarde demais" (slide 37) já está na Busca em Largura, e a detecção de ciclos não faz parte do material desta aula.

## Módulo de Bipartidos e Ciclos

Aula 06 de TGPO1 (GRA · 06). Sete simuladores em três grupos: **Bipartição** (`definicao`, `ciclos`, `bfs`), **Ciclos** (`dfs`, `comparar` `summary`) e **PO e erros** (`turnos`, `erros` `summary`). Usa `codeScroll`.

**Arquivos.** `bipartite/model.js` (2-coloração, ciclos, erros), `pseudocode.js`, `steps.js`, `algorithms.js`, `views.js` e `bipartite-module.js`. Reaproveita `bfs/model.js`, o desenho de `graph-basics/views.js`, as classes `bf-` e as cores `cc-c0`/`cc-c1`; `bp-` é a aresta de conflito, os turnos e a tabela das duas perguntas.

**Pseudocódigo.** `bfs` tem a numeração dos slides 9 e 10 (01 a 20) e `dfs` a dos slides 22 e 23 (01 a 16), com `_` no lugar de `-` (`BFS_COR`, `TEM_CICLO`). Os demais não vêm de slides. O "senão se" dentro do laço exigiu um ajuste em `core/line-trace.js`: depois de um ramo, a cadeia "senão" é pulada antes de decidir se a execução volta ao laço.

**Dados.** `{ vertices, edges, pos? }`, mais `side` em `definicao`, `k` em `ciclos` e `novos`, `names` e `pick` em `turnos`. Os vértices podem ser dígitos, como no exemplo dos slides 11 a 15; por isso o módulo tem o próprio `readGraph`.

**Conferência** (script descartável). Filas e cores dos slides 11 a 17, pais e ciclo dos slides 24 a 27 e os turnos dos slides 32 e 33; 3.000 grafos aleatórios nos dois idiomas contra uma união de conjuntos com paridade; cada passagem de linha conferida contra o fluxo do pseudocódigo. Os exemplos não usam os grafos dos exercícios 2, 3, 6 e 7 da lista; o desafio opcional (recuperar o ciclo ímpar) não tem pseudocódigo aqui, só o desenho do ciclo no conflito.

## Módulo de Grafos Dirigidos e DAGs

Aula 07 de TGPO1 (GRA · 07). Sete simuladores em três grupos: **Dígrafos** (`graus`, `representacao`, `alcance`), **Ciclos e DAGs** (`dfs`, `ordem`) e **PO e erros** (`viabilidade`, `erros` `summary`). Usa `codeScroll`.

**Arquivos.** `digraphs/model.js` (ciclo, ordem, alcance e erros), `pseudocode.js`, `steps.js`, `algorithms.js`, `views.js` e `digraphs-module.js`. Reaproveita `bfs/model.js` e o desenho de `graph-basics/views.js`, que ganhou `graph.bend` para curvar um arco sozinho (o (G, B) do pipeline); `dg-` são a tabela de ações e a das atividades.

**Pseudocódigo.** `dfs` tem as linhas 01 a 16 dos slides 17 e 18, com `_` no lugar de `-`. Os demais não vêm de slides. A tabela de ações do `dfs` repete as colunas dos slides 20 a 24 (ação, cores 0/1/2 e pilha), com o arco na notação (u, v).

**Dados.** `{ vertices, edges, pos?, bend? }`, mais `s` e `t` em `alcance`, `order` em `ordem` e `names` e `off` (índices das restrições retiradas) em `viabilidade`.

**Conferência** (script descartável). As 17 linhas da tabela do DAG (slides 20 a 24) e as 7 do caso com (G, B) (slide 26) iguais; 3.000 dígrafos aleatórios nos dois idiomas contra uma busca independente; nenhum passo completado pelo motor linha a linha e cada passagem de linha conferida contra o fluxo do pseudocódigo. Os exemplos não usam os grafos dos exercícios 1 a 3; o desafio opcional (devolver o ciclo) não tem pseudocódigo aqui.

## Módulo de Ordenação Topológica

Aula 10 de TGPO1 (GRA · 08). Seis simuladores em três grupos: **Definição e Kahn** (`validar`, `kahn`), **DFS e comparação** (`dfs`, `ordens` `summary`) e **PO e erros** (`modelo`, `erros` `summary`). Usa `codeScroll`.

**Arquivos.** `topological-sort/model.js` (Kahn, pós-ordem, conferência de uma ordem), `pseudocode.js`, `steps.js`, `algorithms.js`, `views.js` e `topological-sort-module.js`. Reaproveita `bfs/model.js`, `directedCycle` de `digraphs/model.js` e o desenho de `graph-basics/views.js`; `ot-` são só os cartões com a ordem por extenso.

**Pseudocódigo.** `kahn` tem as linhas 01 a 22 dos slides 10 e 11 e `dfs` as 01 a 14 do slide 34. Os slides usam "devolver", e `DFS(u):` termina em dois-pontos: `line-trace.js` passou a reconhecer os dois (retorno e cabeçalho), sem mudar o traço dos outros módulos.

**Dados.** `{ vertices, edges, pos?, bend? }`, mais `order` em `validar` (pode ter vértices faltando, repetidos ou de fora), `reverse` em `kahn` (ordem do laço da linha 08) e `names` e `off` em `modelo`.

**Conferência** (script descartável). Fila, ordem e graus do exemplo principal iguais aos slides 13 a 21, o caso com (G, B) igual ao 23 e a pós-ordem igual à do 35; 3.000 dígrafos aleatórios nos dois idiomas contra uma busca independente; nenhum passo completado pelo motor linha a linha. Os exemplos não usam os grafos dos exercícios 2, 3 e 5, e o desafio opcional (menor ordem lexicográfica) não foi implementado.

## Módulo de Filas Dinâmicas

Reaproveita a mesma renderização em cadeia de nós do módulo de Pilhas Dinâmicas (classes `.node`, `.node-arrow`, `.node-null`, `.node-topo-badge`), mas com dois ponteiros em vez de um: `values[0]` é sempre o nó do início e `values[values.length - 1]` é sempre o nó do fim. Como o fim se move conforme a fila cresce, cada nó pode receber um rótulo `.node-marker` posicionado acima dele (usado apenas para marcar "fim" no nó final); o "início" continua sendo um rótulo externo fixo, igual ao `TOPO` das pilhas, já que sempre aponta para `values[0]`. `enqueue()` liga o novo nó ao final (ou define início e fim juntos, se a fila estava vazia) e recebe o valor por `config.enqueueValue`; `dequeue()` remove `values[0]`, e quando a fila fica vazia início e fim voltam a nulo automaticamente, pois ambos são derivados do mesmo array `values`. Assim como nas pilhas dinâmicas, não existe `isFull()`, e `size()`/`show()` precisam percorrer a fila nó por nó.

## Módulo de Listas Dinâmicas

Reaproveita a mesma renderização em cadeia de nós e o mesmo par de ponteiros início/fim do módulo de Filas Dinâmicas, mas com muito mais operações: `insertAtFront`, `insertAtBack` e `insertAtPosition` (que recebem `config.item`, e a última também `config.position`), `removeAtFront`, `removeAtBack` e `remove(item)` (busca e remove pelo valor, não pela posição), além de `find(item)` (busca sem remover). Diferente do módulo de Listas (estáticas), não existem `set`/`get` por posição nem `isFull()` — o acesso por posição em uma lista encadeada sempre exige percorrê-la a partir do início, então operações como `insertAtPosition` e `remove` são `O(n)`. Clicar em um nó só preenche `config.position` quando o algoritmo ativo é `insertAtPosition`, já que as demais operações não recebem uma posição como parâmetro.

## Cena de nós com ponteiros

Os módulos de lista circular e de lista duplamente encadeada não guardam um vetor `values` nos passos: cada um traz uma `scene` com os ponteiros de verdade, e `shared/node-scene.js` desenha exatamente o que o código fez até aquela linha. O `algorithms.js` de cada módulo executa o algoritmo como num depurador com `trace({ kind, valores, params, locals, lane })`: `step` registra o estado como um passo e `link`, `linkPrev`, `create`, `join` e `drop` mudam esse estado (atribuir um `proximo` ou `anterior`, criar o nó novo, encaixá-lo na fileira, removê-lo) antes do passo seguinte; `finish` devolve os passos. O painel de variáveis lista sempre os parâmetros e as variáveis do código (`dado`, `inicio`, `novoNo`, `temp`, `auxiliar`, `d`), com `—` até serem atribuídas, e mostra o valor do nó para o qual cada uma aponta.

A `scene` tem:

- `nodes`: `{ id, value, next, prev }`, com `next` e `prev` iguais ao id do nó apontado ou `null` (`prev` só é usado na lista duplamente encadeada). O id de um nó da lista é a sua posição original e o nó novo recebe o id `n`;
- `row`: ids dos nós que já estão na fileira, na ordem em que são desenhados;
- `float`: `{ id, at }`, o nó recém-criado, que ainda não pertence à lista. Ele fica solto abaixo da fileira, em frente à vaga onde vai entrar (`at`: `'start'` abre a vaga antes do primeiro nó, `'end'` depois do último) e só entra em `row` (`join`) no passo em que um nó da lista passa a apontar para ele. Seus ponteiros nascem nulos;
- `refs`: as variáveis que apontam para nós. `null` é uma referência nula (`inicio` nulo mostra o selo `nulo`) e uma chave ausente é uma variável ainda não atribuída. As fichas permanecem até o último passo, como o painel de variáveis (as de um nó já removido ficam só na barra de variáveis);
- `vars`: `{ name, target, text, status, changed }` de cada parâmetro e variável do código, na ordem em que aparecem (`status`: `param`, `unset` ainda sem valor, `null` ou `set`; `changed`: atribuída naquele passo);
- `linked` e `linkedPrev`: ids dos nós cujo `proximo` / `anterior` foi atribuído naquele passo, e por isso têm a seta animada em amarelo;
- `lane`: reserva a faixa do nó solto, para a altura da cena não mudar durante a execução;
- `doubly` e `tail`: desenham também o ponteiro `anterior` (célula, seta violeta) e reservam no fim da fileira a vaga do selo `nulo`, onde fica a ficha de uma variável que passou do último nó (`temp` nulo).

`activeIndices`, `changedIndices`, `foundIndices` e `processedIndices` referem-se a ids de nó. Um nó da fileira que deixa de ser alcançado a partir de `inicio` pelos ponteiros `proximo` (removido pelo algoritmo de remoção) é desenhado tracejado, como "fora da lista", até o passo final.

O renderer posiciona tudo em coordenadas fixas (`layout`), o que permite calcular as setas sem medir o DOM: nós e fichas são elementos HTML (o nó é um `button`, para continuar clicável) e as setas são um SVG sobreposto, uma por ponteiro não nulo, saindo do ponto da célula do ponteiro. Na lista circular o nó é `valor | próximo`; na duplamente encadeada, `anterior | valor | próximo`, com a seta de ida (ciano) e a de volta (violeta) em alturas diferentes. Setas entre vizinhos são retas; as que voltam (o fechamento do ciclo), pulam nós (remoção) ou apontam o nó de si mesmo passam por baixo da fileira, e as que ligam o nó solto são curvas. As fichas (`inicio`, `temp`, `auxiliar`, `d`, `novoNo`) ficam acima do nó para o qual a variável aponta, ou abaixo, no caso do nó solto.

Acima da fileira, fora da área rolada, uma barra de variáveis lista todas as variáveis do código o tempo todo (`nome → valor`), com as cores das fichas: as ainda não atribuídas aparecem tracejadas com `—`, as nulas com `nulo`, a que acabou de mudar fica destacada e a que aponta para um nó já removido leva "(removido)". Assim nenhuma variável some da execução visual quando a fileira rola, quando é nula ou antes de ser atribuída.

Cada passo tem um `run` (a execução a que pertence). Dentro da mesma execução, nós e fichas deslizam da posição que tinham no passo anterior e a seta recém-atribuída é desenhada; ao redesenhar o mesmo passo (por exemplo, ao selecionar um nó) nada é animado. Para que todas as fichas fiquem à vista, `afterRenderScene` (o `afterRender` dos dois módulos) encolhe a cena com `zoom` até caber na largura do painel (no mínimo 72%). Se mesmo assim ela não couber, como a cena é recriada a cada passo, a função restaura a rolagem horizontal e leva o que mudou no passo (o nó alterado, a ficha `temp` ou o nó solto) para a área visível.

A largura do painel também depende do layout da página: nas páginas com a cena (`.workspace-grid:has(.circ-board)` em `simulator.css`) a coluna do pseudocódigo desce para baixo da simulação já em 1220px, em vez de 980px, e fica com 420px de 1221px a 1500px. Sem isso, em janelas de ~1000px sobravam ~200px para a lista e quase todas as fichas ficavam fora da área visível.

## Módulo de Listas Circulares

A diferença estrutural chave: só existe `inicio` — não há um `fim` guardado, então o último nó é encontrado percorrendo a lista, e seu `proximo` volta para o primeiro em vez de apontar para nulo (com a lista vazia, `inicio` é nulo e o renderer mostra o selo `nulo`, já que não existe ciclo para desenhar). Como não há `fim`, tanto `inserirNoInicio()` quanto `inserirNoFim()` são `O(n)` (precisam percorrer a lista para achar o último nó), diferente de Listas Dinâmicas onde inserir no fim é `O(1)`. `mostrar()` usa um laço "faça...enquanto" — testar a condição antes do primeiro passo sempre falharia, pois `temp` começa igual a `inicio`. Os passos usam `trace` com `kind: 'circular'`, em que o último nó nasce apontando para o primeiro.

Na inserção, o nó novo entra na fileira no passo em que o último nó passa a apontar para ele (`temp.proximo ← novoNo`); o fechamento do ciclo aparece como o arco que volta por baixo da fileira, e em `inserirNoInicio()` o arco do último nó troca de destino antes de `inicio` mudar.

## Módulo de Listas Duplamente Encadeadas

Mesma forma de dados `{ values }` que os demais módulos de lista dinâmica (sem `capacity`, sem `fim`), mas desenhada pela cena de nós com `kind: 'doubly'`: cada nó tem `proximo` e `anterior`, `inicio → primeiro nó` continua de mão única, o primeiro nó tem `anterior` nulo e o último tem `proximo` nulo (o `temp` que passa do último nó aparece sobre o selo `nulo` do fim da fileira). Sem um `fim` guardado, `inserirNoFim()` continua `O(n)`, mas `removerNo(valor)` fica mais simples que o das outras listas: como cada nó já conhece seu `anterior`, não é preciso manter uma referência auxiliar "um passo atrás" durante a busca — a religação lê `temp.anterior` e `temp.proximo` diretamente, um ponteiro por passo (`temp.proximo.anterior` e depois `temp.anterior.proximo`, cada um precedido do teste de `nulo` do pseudocódigo).

Na inserção, o nó novo nasce solto e entra na lista no passo em que um nó da lista passa a apontar para ele: no início, `inicio.anterior ← novoNo` (depois de `novoNo.proximo ← inicio`); no fim, `temp.proximo ← novoNo` (e só depois `novoNo.anterior ← temp` liga o caminho de volta).

## Módulo de Recursão

Módulo da categoria **Algoritmos** (ALG · 01, aula 03), com seis simuladores em três grupos: `soma` (a soma de 1 até n, slides 19 a 37) e `fatorial` (slide 39) mostram a pilha de chamadas crescendo até o caso base e se desfazendo na volta; `maior` (o maior elemento de um vetor) e `inverter` (inverter uma string) são os exemplos extras, sem equivalente nos slides; `iterativo` (a mesma soma com um laço, slides 3 a 8 e 45) e `overflow` (o caso base inalcançável, slides 15 e 40) fecham com os cuidados. Os dados são um objeto `{ n, fat, vetor, texto, inicio }`: cada simulador edita o seu campo (`n` serve à soma e ao laço), com limites em `LIMITS` (`n` de 1 a 8, `fat` de 0 a 8, vetor de 2 a 8 números, texto de 1 a 8 caracteres, `inicio` de −10 a 10). O número é editado ao vivo; o vetor e o texto têm o botão Aplicar.

`algorithms.js` executa como num depurador, com o `createTracer` de `shared/call-stack-trace.js` (o módulo de Buscas o reaproveita na busca binária recursiva) que guarda a pilha de quadros (`frames`): cada quadro tem `name` (`soma(5)`), `vars` (as variáveis locais, que aparecem no painel de variáveis e no quadro), `note` (a conta pendente, como o `5 + soma(4)` dos slides), `result` e `term` (o termo que a conta guarda enquanto espera). Cada passo leva `frames` (o quadro ao fim do passo, com `state` `run`, `wait` ou `ret` e `fresh` para a animação de entrada), `action` (o texto "Insere na pilha soma(4)", "Retorna 1" ou "Faz o 2 + 1 = 3" que os slides põem acima da memória), `stats` (`chamadas`, `profundidade` e `pico`) e `slots` (a altura da pilha inteira, para a tela não pular). O quadro de uma chamada que terminou continua na pilha no passo do retorno (como o `1` do slide 32) e sai no passo seguinte. `soma` e `fatorial` são a mesma função (`linearSteps`, com um objeto `LINEAR` por problema) e levam `expression`, a conta inteira naquele instante (`soma(5) = 5 + 4 + 3 + 3`); `maior` leva `values`, `pointers.i`, `outsideIndices`, `comparedIndices`, `foundIndices` e `compare` (o cartão de `sort-view.js`); `inverter` leva os caracteres e `strip` (o texto que volta de cada chamada, com o último caractere destacado quando é a letra que esperou); `iterativo` leva `summary` (as caixas de `recursion-view.js`, o `renderTotals`); `overflow` leva `limit` (`STACK_LIMIT`, 8 frames, porque no Java real seriam milhares), `ghost` (a chamada que não coube) e `overflow`. Com n ≤ 0 a recursão chega ao caso base e volta; com n > 0 ou n ≤ −8 a pilha estoura.

`views.js` desenha a pilha na vertical, com o topo em cima e a seta TOPO (`renderCallStack`), a legenda da ação (`renderAction`), a conta (`renderExpression`) e as células da string e do texto que volta (`renderChars`, `renderStrip`). O palco é um `container` de largura própria (`.cs-stage`): com mais de 430 px a legenda e as contagens ficam ao lado da pilha, e abaixo disso a pilha desce para baixo. O pseudocódigo usa os nomes `soma`, `fatorial`, `maior` (com `maiorResto`), `inverter` (com `invertido`), `somaIterativo` e `f`, sem sintaxe de Java.

A pilha dos slides 26 a 37 (`soma(5)`) foi conferida com um script descartável: as 5 entradas na pilha, os 5 retornos (`1`, `2 + 1 = 3`, `3 + 3 = 6`, `4 + 6 = 10`, `5 + 10 = 15`) e a pilha vazia aparecem na mesma ordem e com as mesmas contas. O mesmo script confere, para todos os valores de n, vetores com repetidos, palavras e todos os valores iniciais do `overflow`, o resultado, a altura máxima da pilha (n frames, ou o limite de 8) e as linhas executadas.

## Módulo de Buscas

Módulo da categoria **Algoritmos** (ALG · 02, aula 06, depois da Recursão e antes das ordenações), com sete simuladores em três grupos: `sequencial` e `ordenada` (a busca sequencial comum e a otimizada para vetor ordenado, slides 6 a 31), `iterativa` e `recursiva` (a busca binária, slides 32 a 39) e `comparacao`, `casos` e `crescimento` (a análise de custo, slides 17 a 19, 34, 36 e 40 a 45). Os dados são um objeto `{ vetor, alvo, tamanho }`: `vetor` (2 a 16 números, `LIMITS.vetor`) e `alvo` (o valor procurado, editado ao vivo no painel de parâmetros) servem aos cinco primeiros, `casos` só usa o vetor e `crescimento` só usa `tamanho` (1 a 1.000.000.000, sem desenhar vetor algum). Só `sequencial` usa o vetor na ordem digitada; os demais ordenam uma cópia (`ascending`) e mostram o vetor ordenado, porque a busca binária e a otimizada exigem isso. Os exemplos (`PRESETS`) mudam vetor e valor juntos: `SLIDE_UNSORTED` (slides 6 a 14, procurar 62) e `SLIDE_SORTED` (slides 23 a 36, procurar 65, 56 ou 73).

`algorithms.js` executa como num depurador, um passo por linha. `sequencial` e `ordenada` são a mesma função (`sequentialSteps`, com o mapa de linhas `SEQ` ou `ORD`); `iterativa` mantém um `scope` (`valorProcurado`, `inicio`, `fim`, `centro`, com `—` até serem atribuídos) e os ponteiros `inicio`, `centro` e `fim` saem dele (`step.pointers`), com `outsideIndices` para as posições fora de `inicio..fim` e `step.phase` para o trecho candidato (`[5..9]`). O código usa três `SE` seguidos, sem `SENÃO`, como o slide 37, então o terceiro teste também é um passo quando o segundo foi verdadeiro. `recursiva` usa o `createTracer` de `shared/call-stack-trace.js` (uma pilha de quadros `buscaBinariaRecursiva(inicio, fim)` com `inicio`, `fim` e `meio`) e o `renderCallStack` e o `renderAction` do módulo de Recursão; o ponteiro daqui é `meio`, como no slide 39, e o da iterativa é `centro` (`CHIP_LABELS` de `shared/sort-view.js` ganhou `centro`, com o mesmo estilo de `meio`).

Os três de análise têm visões próprias, em `views.js`. `comparacao` leva `step.race`, uma linha por busca (`sequentialPath` e `binaryPath` dão a ordem das posições examinadas), desenhada por `renderRace`; `casos` leva `step.cases` (as barras de cada valor, o valor ausente e as caixas de melhor, médio e pior caso) desenhado por `renderCases`; e `crescimento` leva `step.growth` (os candidatos que sobram, no pior caso, `⌊n/2⌋` a cada comparação) desenhado por `renderGrowth`. O painel de pseudocódigo das duas análises que usam vetor mostra as duas funções, uma depois da outra (`BOTH_CODE`, com `OFFSET` onde a binária começa), e `codeScroll` faz a lista rolar até a linha ativa. `binaryPath(tamanho, ordem)` simula a busca por qualquer ponto, até para um valor ausente entre dois elementos, e é o que `casos` usa para achar o pior caso (⌊log₂ n⌋ + 1).

A conferência foi feita com um script descartável: para 15.000 combinações de vetor (com repetidos, decimais e negativos) e valor (existente, ausente, menor e maior que todos), o índice devolvido, o número de comparações e as linhas executadas das quatro buscas batem com implementações simples; as três linhas de `comparacao`, a média e o pior caso de `casos` e os k passos de `crescimento` (de n = 1 até 10⁹) também; e os números dos slides (3 e 4 comparações para o 56 e o 73, 6 e 8 na sequencial ordenada, 8 para o 65 e 7 para o 62 do slide 14) aparecem iguais.

## Módulo de Selection Sort

Módulo da categoria **Algoritmos** (ALG · 04, depois do Shotgun Sort na aula). Os dados são um vetor de 2 a 10 números e o pseudocódigo segue o da aula, inclusive a última passada (`i` vai até `vetor.length - 1`) e a troca executada em todas as passadas. O menu tem cinco simuladores: `find-min` (a varredura isolada, com `config.inicio`), `selection-sort` (execução completa), `counting` (complexidade de tempo), `adaptability` e `stability`.

`find-min` e `selection-sort` executam como num depurador: cada passo é uma linha do pseudocódigo, o painel de variáveis lista sempre as variáveis do código (`—` até serem atribuídas; os valores antigos permanecem, como numa execução real) e o teste que encerra cada laço é um passo próprio (`PARA j (j = n): fim`). Os rótulos usam o valor real de `i`, começando em 0 (`i = 0`), e não numeração de passadas a partir de 1. Os três de análise trabalham por passada (varredura + troca) a partir de `runPasses`, que devolve, para cada passada, o vetor antes e depois, a posição do menor e quais elementos iguais o primeiro elemento ultrapassou (usado para detectar a inversão de ordem). Os itens são `{ v, tag }`; `tagDuplicates` marca os valores repetidos com letras pela ordem original.

Cada passo pode fornecer:

- `pointers: { i, j, min }`, que o renderer mostra como marcadores sobre as células e usa para destacar `j` (ativo) e `min`;
- `sortedCount` (as primeiras posições já definitivas), `sortedFrom` (as posições a partir dali já estão no lugar, no Bubble Sort) e `outsideIndices` (fora do sub-vetor, em `find-min`);
- `comparedIndices`, `changedIndices`, `activeIndices`, `foundIndices` (anel verde, sem marcador) e `warnIndices` (ordem invertida);
- `compare` (`left`, `op`, `right`, `result`), exibido no cartão `vetor[j] < vetor[minimo]? Sim/Não`;
- `phase` (`i = 0 · Busca o menor`; `code: true` desliga a caixa alta do selo) e `stats` (comparações e trocas acumuladas);
- `tags` (letras dos valores repetidos), `chart` (barras de comparações por passada, em `counting`) e `rows` (os três vetores lado a lado, em `adaptability`). `chart` é `{ title, hint, max, bars: [{ label, value, mark, current }], totals: [{ label, value, note }], final }` e cada linha de `rows` é `{ label, values, comparisons, swaps, sortedCount | sortedFrom, markIndex, changedIndices }`, desenhados por `renderChart` e `renderLockstep`. `pointers` também aceita `prev` (marcador `j−1`).

Nos módulos de ordenação cada passo destaca uma única linha do pseudocódigo, na ordem em que ela executa (`step.line` é sempre um número). `step.stats` é um objeto `{ rótulo: valor }`. Os simuladores de análise (`counting`, `adaptability`, `stability`) resumem a varredura em um passo, na linha do `SE`, e dividem a troca em três passos, um por atribuição. Na estabilidade, o botão "Gerar exemplo" e a geração aleatória daquele simulador usam `stabilityExample`, que sorteia vetores até encontrar um em que o algoritmo inverte a ordem de dois iguais.

## Módulo de Bubble Sort

Módulo da categoria **Algoritmos** (ALG · 05, aula 09). Segue o formato do Selection Sort, com seis simuladores: `sweep` (uma varredura, com `config.fim`, a última posição do trecho, que também se escolhe clicando em uma célula), `bubble-sort` (execução completa, a da aula), `optimized` (o laço de `j` encolhe a cada passada), `counting`, `adaptability` e `stability`. Os dados são de 2 a 10 números.

O pseudocódigo da aula (slide 37) faz `i` de 0 a `n − 1` e `j` de 1 a `n − 1`, então são n passadas e n(n−1) comparações, inclusive nas posições que já estão no lugar. Na versão otimizada, a aula escreve `j ← 1 até n − i`, que em base 0 sairia do vetor; o código usa `n - 1 - i`, que é o que a análise do slide 107 conta, e `i` termina em `n - 2`. A aula também escreve (n−1) + (n−2) + … + 1 = n² − n para as trocas; o correto é n(n−1)/2, que é o que o simulador mostra (uma troca por par fora de ordem).

`bubble-sort` e `optimized` executam como num depurador (um passo por linha, `PARA j (j = n): fim` como passo próprio, `inverter` como uma linha só, como na aula). Como o maior valor vai para o fim, as posições já definitivas são as últimas: o passo traz `sortedFrom` (e não `sortedCount`). A passada que não troca nada é dita no passo, e o resumo final lembra que a versão da aula continua varrendo com o vetor já ordenado. Na adaptabilidade as comparações são iguais nos três vetores e só as trocas mudam. Na estabilidade cada encontro de dois iguais é um passo (`vetor[j−1] > vetor[j]` é falso e eles não trocam), a partir de `ties` de `runPasses`.

## Módulo de Insertion Sort

Módulo da categoria **Algoritmos** (ALG · 06, aula 09), com cinco simuladores: `insert-one` (o laço interno sozinho, com `config.i`, a posição do elemento, que também se escolhe clicando em uma célula), `insertion-sort` (execução completa), `counting`, `adaptability` e `stability`. O pseudocódigo é o do slide 26, com `ENQUANTO j > 0 E vetor[j - 1] > vetor[j]`: o teste é um passo só por volta e, com `j = 0`, o passo diz que o `E` não avalia o lado direito.

As primeiras `i` posições estão ordenadas entre si, mas ainda não são as posições finais; por isso o `sortedCount` do Insertion Sort usa a legenda "sub-vetor ordenado". Em `insert-one` o vetor é mostrado com as `i` primeiras posições já ordenadas, como estariam depois das passadas anteriores. `runPasses` devolve, por passada, onde o elemento parou (`to`), as comparações, as trocas e o igual que o fez parar (`stoppedBy`), usado na estabilidade. Diferente do Bubble e do Selection, o custo depende da ordem: o vetor ordenado faz n − 1 comparações e nenhuma troca, e o invertido, n(n−1)/2 de cada, o que a adaptabilidade mostra nos três vetores.

## Módulo de Merge Sort

Módulo da categoria **Algoritmos** (ALG · 07, aula 10), com seis simuladores: `divide` (os trechos de cada nível da recursão), `intercala` (a função sozinha, com `config.meio`, que também se escolhe clicando em uma célula), `merge-sort` (execução completa), `counting`, `adaptability` e `stability`. Os dados são de 2 a 10 números e o vetor inicial é o dos slides (`97, 81, 56, 64, 43, 39, 72`).

`merge-sort` e `intercala` executam como num depurador, agora com chamadas recursivas: `createTracer` mantém uma pilha de quadros (`frames`), cada um com as suas variáveis (`inicio`, `fim` e `meio` no `mergeSort`; `inicio`, `meio`, `fim`, `i`, `j` e `k` no `intercala`), e cada passo traz a pilha (`step.stack`), as variáveis do quadro de cima e o vetor auxiliar (`step.aux`). Como nos slides, `mergeSort` tem um passo no cabeçalho e outro em cada linha de chamada; o `intercala` não tem passo de cabeçalho (a linha da chamada já o anuncia) e cada laço `PARA` tem um passo por volta e outro na linha `FIM PARA` quando termina. O pseudocódigo exibido tem as duas funções, com uma linha em branco entre elas (`OFFSET` é a linha onde o `intercala` começa, 0 quando ele roda sozinho).

Campos de passo novos: `pointers` aceita `inicio`, `meio`, `fim` e `k`; `sortedIndices` (os trechos já intercalados); `splitAfter` (a barra entre as duas metades); `aux` (`{ label, values, tags, range, pointers: { i, j }, activeIndices, changedIndices }`); `stack` (lista de textos); `tree` (`{ levels: [{ label, segments, pending, current, note }] }`) e `summary` (`{ totals, final }`). Nos passos do teste, `meta.tie` leva o empate de `B[i] ≤ B[j]` e, no fim de cada intercalação, `meta.mergeEnd` leva o trecho antes e depois; a simulação de estabilidade é um filtro dessa execução completa. As cópias a `B` e de volta ao vetor contam como "cópias" (2 por elemento intercalado).

`runMerges` repete o algoritmo sem passos e serve à contagem, à adaptabilidade e aos exemplos de estabilidade. Como o `intercala` sempre faz uma comparação por elemento do trecho, as comparações e as cópias só dependem de `n`, e os três vetores da adaptabilidade (que usa `moveLabel: 'cópias'` no lugar de "trocas") têm contadores idênticos. A cópia invertida da 2ª metade deixa o algoritmo instável em alguns vetores (cerca de 18% dos vetores aleatórios de 2 a 10 números com repetidos, numa medição por força bruta): quando a 1ª metade acaba, `i` passa a apontar o último valor da 2ª metade, e se ele for igual aos que restam ali sai antes deles. `stableExample` e `invertedExample` geram os dois casos.

Os slides de debug (42 a 109) cobrem só o início da execução. Os 65 passos deles aparecem no simulador na mesma ordem e na chamada certa; o deck omite alguns passos (como `intercala(2, 2, 3)`) e, nos slides 106 a 108, marca `B[i] ≤ B[j]` como falso com `i = j`, o que contradiz o slide 71 e o código.

## Módulo de Quick Sort

Módulo da categoria **Algoritmos** (ALG · 08, aula 10), com cinco simuladores: `partition` (`particionar` sozinho, com `config.inicio` e `config.fim`; clicar em uma célula escolhe o pivô), `quick-sort` (execução completa), `counting`, `adaptability` e `stability`. Os dados são de 2 a 10 números e o vetor inicial é o do debug da aula (`12, 1, 100, 10, 97, 53, 46, 82`).

Mesma estrutura do Merge Sort: `createTracer` mantém a pilha de quadros (`quickSort` com `inicio`, `fim` e `meio`; `particionar` com `inicio`, `fim`, `i`, `j` e `aux`) e cada passo é uma linha executada (`FIM SE`, `SENÃO` e `FIM ENQUANTO` não são passos). O pivô, `vetor[inicio]`, ganha a classe `pivot` (`step.pivotIndex`), `aux` aparece junto dos contadores e os pivôs que chegam à posição final, assim como os trechos de um elemento, entram em `sortedIndices`. O pseudocódigo exibido tem as duas funções, com `OFFSET` marcando onde `particionar` começa.

`runPartitions` repete o algoritmo sem passos e serve à contagem, à adaptabilidade e à estabilidade: cada particionamento devolve o trecho, a posição do pivô, as comparações com o pivô, as trocas e o vetor antes e depois. Com o pivô no primeiro valor, o vetor ordenado faz n(n−1) comparações (o pior caso) e o invertido, um pouco menos, também quadrático. `bestCase` monta o vetor em que todo pivô cai na mediana: o `particionar` leva o último valor da parte esquerda para o início dela, então a esquerda é guardada girada para voltar certa. A estabilidade compara, a cada particionamento, a ordem dos iguais antes e depois (`flippedPairs`), e `stabilityExample` sorteia vetores até achar um em que a ordem realmente se inverte.

Os slides de debug (55 a 200) percorrem o exemplo até o fim do 5º particionamento: 121 dos 123 passos de linhas executadas deles aparecem no simulador, na mesma ordem. Os dois que faltam são destaques de "retorno" que o deck repete (slides 120 e 126), e o simulador ainda percorre os trechos que o deck não mostra.

## Módulo de Heap Sort

Módulo da categoria **Algoritmos** (ALG · 09, aula 11), com sete simuladores: `heap` (o heap como árvore e a conferência `ehMaxHeap`; clicar em uma célula mostra o pai e os filhos dela), `sift` (`ArrumaHeap` sozinho, com `config.inicio` e `config.fim`; clicar em uma célula escolhe o nó), `build` (`CriaHeap`), `heap-sort` (execução completa), `counting`, `adaptability` e `stability`. Os dados são de 3 a 15 números (um heap de até quatro níveis) e o vetor inicial é o do debug da aula (`6, 5, 3, 1, 8, 7, 2, 4`); três botões carregam também os vetores dos slides 19 a 84 e do slide 9.

Mesma estrutura dos módulos recursivos, mas sem recursão: `createTracer` mantém a pilha de quadros (`heapsort` com `tamanho` e `fim`; `CriaHeap` com `tamanho` e `inicio`; `ArrumaHeap` com `inicio`, `fim`, `raiz`, `filho` e `trocar`; `swap` com `i`, `j` e `temp`) e cada passo é uma linha executada (`FIM SE`, `SENÃO` e `FIM ENQUANTO` não são passos; o `FIM` de uma função é um passo, como nos slides, exceto o de `swap`). `heapsort` não tem passo de cabeçalho: a linha da chamada já anuncia a função. O pseudocódigo exibido junta as funções na ordem heapsort, CriaHeap, ArrumaHeap e swap, e `offsets` diz onde cada uma começa; cada simulador mostra só as que usa (`SIFT_ONLY_CODE`, `BUILD_ONLY_CODE`, `FULL_CODE` e o `CHECK_CODE` do `heap`, que não está nos slides). A condição `filho + 1 ≤ fim E vetor[trocar] < vetor[filho + 1]` é um passo só, e a segunda parte só é testada (e contada) quando a primeira é verdadeira.

`views.js` desenha o heap em SVG como árvore binária completa: o nó `i` fica no nível `⌊log₂(i + 1)⌋`, e o vetor e a árvore recebem os mesmos marcadores do passo (`pointers`, `pivotIndex` para a raiz, `comparedIndices`, `foundIndices`, `changedIndices`, `warnIndices`). Os nós a partir de `step.sortedFrom` já saíram do heap e ficam apagados, sem as arestas; no vetor, as mesmas posições aparecem em verde. `sort-view.js` ganhou os marcadores `pai`, `raiz`, `filho` e `trocar` (`CHIP_LABELS`).

`runCalls` repete o algoritmo sem passos e serve à contagem, à adaptabilidade e à estabilidade: cada chamada de `ArrumaHeap` (as de CriaHeap e as de cada extração) devolve o intervalo, as voltas do laço, as comparações, as trocas, onde o valor da raiz parou e o vetor antes e depois (`before`, `swapped`, `after`; `swapped` é o vetor logo depois da troca da raiz com o último elemento, que só as extrações têm). Cada chamada dá no máximo `⌊log₂ n⌋` voltas, e o vetor ordenado, o invertido e o quase ordenado custam quase o mesmo: o Heapsort não é adaptável. A estabilidade compara a ordem dos iguais antes e depois de cada troca da raiz e de cada `ArrumaHeap` (`flippedPairs`), e `stabilityExample` sorteia vetores até achar um em que a ordem realmente se inverte.

Os slides de debug (92 a 199) foram conferidos com um script descartável (as linhas destacadas e as setas de cada slide contra os passos do simulador): 99 dos 103 pontos de parada aparecem na mesma ordem e com os mesmos marcadores (os slides 167-168, 172-173, 177-178, 182-183, 187-188 e 192-193 mostram o mesmo `ArrumaHeap` antes e depois, e contam como um), e o vetor dos 54 slides em que o texto do PDF o traz inteiro é igual ao do passo correspondente. Os 4 que sobram são `inicio ← inicio - 1` (slides 111, 126, 140 e 160), em que o slide ainda desenha a seta `inicio` no valor antigo. O deck também marca `Fim` onde o código executa `swap` (slide 104) e `ArrumaHeap` (167 e 168), e abrevia o laço principal a partir do slide 167 ("Agora, vamos acelerar o processo"), sem o interior de `ArrumaHeap`; o simulador percorre tudo. Os slides 42 a 84 (o exemplo desenhado, `9, 8, 6, 12, 4, 3, 7`) refazem o heap a partir do último pai depois de cada extração, e o código dos slides 87 a 90 só desce a raiz, com o mesmo resultado; o simulador segue o código. Também no exemplo desenhado, o slide 21 chama o nó 3 de "último pai" para `n = 7`, mas ele é uma folha: `inicio ← (tamanho - 1) / 2` começa em uma folha quando `tamanho` é ímpar, e o primeiro `ArrumaHeap` termina sem mudar nada.

## Módulos de ordenação linear (Bucket, Counting e Radix Sort)

Três módulos separados da categoria **Algoritmos** (ALG · 10, 11 e 12, aula 12), que substituem o cartão "Ordenações lineares": `bucket-sort` (4 simuladores: `bucket`, `complexity`, `adaptability`, `stability`), `counting-sort` (4: `counting`, `stable`, `complexity`, `adaptability`) e `radix-sort` (6: `radix`, `radix-count`, `lsd-msd`, `complexity`, `adaptability`, `stability`). Os dados são de 3 a 15 inteiros: de 0 a 999 no Bucket (a fórmula `(A[i] × numBuckets) / (max + 1)` não aceita negativos), de 0 a 50 no Counting (o `count` tem uma célula por valor possível) e de 0 a 9999 no Radix (até quatro passadas). O Bucket tem `config.numBuckets` (2 a 12) e `config.inner` (o algoritmo que ordena cada bucket, `insertion` ou `selection`, usado na estabilidade); os outros dois não têm parâmetros.

`shared/linear-sort.js` guarda a execução comum: `createTrace` (com `record` falso o mesmo código roda sem montar passos, para as análises e os testes), `bucketIndexOf` e `digitOf`, o Insertion Sort e o Selection Sort de um bucket com os contadores (`INNER_SORTS`), `traceFindMax` (o `encontrarMaior`/`getMax` passo a passo) e os "corredores" `bucketsLane` e `vectorLane`. `shared/linear-sort-view.js` desenha o vetor A com os marcadores da aula (`i`, `indice`, `pos`, `index`, `num`) e o dígito atual em destaque (`step.digit.pos`), os corredores de `step.lanes` (buckets e vetores auxiliares como `count` e `saida`) e as linhas de `step.orders` (LSD × MSD, fila × pilha). A legenda, o cartão de comparação e o gráfico de barras continuam em `sort-view.js`, que não foi alterado.

Cada algoritmo é escrito uma vez (`runBucket`, `runCounting`, `runStable`, `runRadix`) e devolve os passos, o resultado e o custo de cada fase; as análises (`complexity` e `adaptability`) chamam as mesmas funções sem passos e mostram o custo em barras. O pseudocódigo é o dos slides, em PT-BR e com a mesma numeração de linhas: Bucket (slide 8, linhas 01 a 27), Counting (slide 9, linhas 01 a 16) e Radix (slide 9, linhas 01 a 24); `encontrarMaior` e `getMax` vêm do código de exemplo e ficam depois, como função à parte.

Onde as aulas escorregam, o módulo corrige e o catálogo registra: o `return 0` do Counting Sort vira `FIM` (a função ordena o próprio vetor), o `para digitoPos de 1 até maior / digitoPos > 0` do Radix mistura PARA e condição (vira `digitoPos ← 1` e `ENQUANTO maior / digitoPos > 0`, como no código de exemplo) e a linha `end` do Bucket fecha só a função, sem `FIM` dos laços (o recuo é mantido).

Conferência com um script descartável sobre os slides: os estados do vetor A (e do `count`) de cada slide de debug aparecem, na mesma ordem, nos passos dos simuladores (Counting 88 de 88, Bucket 137 de 137, Radix 114 de 114); os buckets da aula (`2, 1, 0, 0, 4, 5, 9, 1, 4, 4`, buckets 0 e 4 ordenados) e as passadas do Radix (`230 20 692 534 895 378 279`, depois `20 230 534 378 279 692 895`) batem; e 3.000 vetores aleatórios no Bucket e no Counting (também na versão estável) e 2.000 no Radix (com buckets e com Counting Sort) saem ordenados. O LSD × MSD reproduz o slide 8 (1 a 10 fica `1 2 … 10` no LSD e `1 10 2 … 9` no MSD).

## Módulos de Ordenação Parcial e Ordenação Mista

Dois módulos da categoria **Algoritmos** (ALG · 13 e 14, aula 13, páginas `ordenacao-parcial` e `ordenacao-mista`). Os dois usam `shared/debug-trace.js` (o depurador com pilha de chamadas), `renderStack`, `renderArray` e o resto de `sort-view.js`; os pseudocódigos mantêm os nomes dos slides (`A`, `k`, `minIndex`, `smallest`, `lo`, `hi`...), iguais em português e em inglês, e só as palavras-chave mudam.

### Ordenação Parcial (`partial-sort`)

Cinco simuladores: `selection`, `insertion`, `heap` e `quick` (os quatro métodos, cada um em execução completa) e `compare` (comparando por k). Os dados são de 3 a 12 números e `config.k` (de 1 até o tamanho; o padrão é metade dos valores, `defaultK`) diz quantos menores obter; uma barra no vetor (`step.splitAfter = k - 1`) marca o limite dos k primeiros. Os botões de exemplo carregam o vetor e o k de cada demonstração da aula (Seleção, slides 14 a 26: `64 25 12 22 11`, k = 3; Inserção, 31 a 39: `9 8 6 12 4 16`, k = 4; Heap, 45 a 71: `9 8 6 12 4 3 7`, k = 3; Quick, 77 a 103: `57 70 97 38 63 21 85 68 76`, k = 4).

Cada método é escrito uma vez (`runSelection`, `runInsertion`, `runHeap`, `runQuick`) e devolve os passos, o vetor final e os contadores; com `record` falso o mesmo código roda sem passos, que é o que o `compare` e os testes usam. A segunda estatística é `trocas` (`deslocamentos` na Inserção parcial, que desloca valores em vez de trocá-los). O Heapsort parcial desenha o min-heap com `renderHeapTree` (de `heap-sort/views.js`, que ganhou `step.anchor` para destacar as arestas do nó `i` e os rótulos `smallest`, `left` e `right`); os nós que saíram do heap (`step.sortedFrom`) ficam em verde nas últimas posições. `trocar(A, i, j)` é um quadro com as três linhas e a variável `temp`, como o `swap` do Heap Sort; o `minHeapify` é recursivo e o `partialQuickSort`, também.

O `compare` não usa o vetor do aluno: sorteia `n` valores distintos (10 a 200, `config.size`, padrão 100) com uma semente tirada do vetor (os mesmos números dão os mesmos vetores), repete o experimento em 12 vetores (6 quando `n > 100`) e mostra, para cada k em `{1, 2, 5, 10, 15, 25, 50, 75, n}`, o custo médio (comparações + movimentações) dos quatro métodos em barras. A média é necessária porque o Quicksort parcial, com o pivô no último valor, varia muito de um vetor para outro (num vetor de 100 valores com k = 15, de 177 a 1.210 operações). Com `n = 100` o resultado é o dos slides 106 e 107: a inserção parcial vence para k pequeno (99 operações com k = 1), o Quicksort parcial vence a partir de k = 10 e o Heapsort parcial fica perto dele, mas atrás.

### Ordenação Mista (`mixed-sort`)

Cinco simuladores: `quick-insertion`, `merge-insertion`, `introsort` (os três híbridos) e `adaptability` e `stability` (os três juntos). Os dados são de 4 a 24 números e `config` tem `cutoff` (1 a 12; os slides sugerem de 8 a 24, e o padrão é 4 porque os vetores são pequenos), `median` (a mediana-de-três, ligada por padrão) e `depthLimit` (vazio usa `2 · ⌊log₂ n⌋`; um valor menor força o resgate do Heap Sort). Os botões de exemplo carregam o vetor ordenado com a mediana desligada (o pior caso do pivô no último valor: o `depthLimit` chega a 0 e o Heap Sort assume) e um vetor misturado.

O `introsort` é o pseudocódigo do slide 127; `quick-insertion` é a mesma estrutura sem o limite de profundidade e `merge-insertion` é o Merge Sort que entrega os trechos de até `CUTOFF` elementos ao Insertion Sort. Os dois últimos não têm código nos slides (só a ideia, nos slides 113 a 119) e foram escritos nesse molde. As funções auxiliares (`partition`, `heapSortRange`, `insertionSortRange`, `merge`) são as do slide 128 e rodam em **um passo só** cada: o passo mostra o trecho antes e depois e o custo, e o interior delas está nos módulos de Quick Sort, Heap Sort, Insertion Sort e Merge Sort. `partition` é o Lomuto do slide 105 (pivô no último valor; com a mediana ligada, a mediana de `A[lo]`, `A[mid]` e `A[hi]` vai antes para o fim, com 3 comparações) e `merge` é estável (no empate sai o valor da metade esquerda). O lado menor da partição vai por recursão e o maior continua no laço (a eliminação da recursão de cauda do slide 115), então a pilha nunca passa de `log₂ n` chamadas.

Chamadas de recursão, `lo`, `hi`, `mid` e `pi` (o `pivotIndex`) aparecem como marcadores sobre o vetor, o que está fora do trecho da chamada fica apagado e as posições que já estão no lugar (pivôs e trechos entregues ao Insertion Sort; no Merge, os trechos já ordenados) ficam em verde. A segunda estatística é `movimentações` (trocas, deslocamentos e cópias). `adaptability` roda os três híbridos nos quatro vetores de sempre (ordenado, quase ordenado, invertido e o seu) e mostra o custo em barras; `stability` marca os repetidos com letras e roda os três: só o Merge + Insertion preserva a ordem (`stabilityExample` sorteia um vetor em que o Quick + Insertion e o Introsort a invertem).

### Conferência

Com scripts descartáveis (não estão no repositório): (1) os quatro métodos parciais ordenaram certo 16.000 execuções sobre vetores aleatórios de 2 a 12 valores (com e sem repetidos, k de 1 a n); o Heapsort parcial deixou os k menores nas últimas posições, do maior para o menor, e o resto ainda é um min-heap; os contadores são iguais com e sem passos; (2) os três híbridos ordenaram certo 9.000 execuções sobre vetores de 2 a 41 valores (aleatórios, ordenados e invertidos, `CUTOFF` de 1 a 8, mediana ligada e desligada, `depthLimit` forçado), com cerca de 1.100 resgates do Heap Sort, e o Merge + Insertion foi estável em todas, enquanto o Quick + Insertion e o Introsort inverteram iguais em cerca de 81% e 90% dos vetores com repetidos; (3) as demonstrações dos slides aparecem nos passos: Seleção (`11 25 12 22 64`, `11 12 25 22 64`, `11 12 22 25 64`), Inserção (`8 9 6 12 4 16`, `6 8 9 12 4 16`, `4 6 8 9 12 16`), o Heapsort parcial de `9 8 6 12 4 3 7` (os estados dos slides 49 e 54 e as três últimas posições, `6 4 3`, do slide 71) e o Quicksort parcial de `57 70 97 38 63 21 85 68 76` (os 4 primeiros, `21 38 57 63`, do slide 103); (4) as classes Java de `sourcecode/` (`PartialSelectionSort`, `PartialInsertionSort`, `PartialHeapSort`, `PartialQuickSort`) deram o mesmo resultado em 20.000 execuções.

Onde a aula escorrega, o módulo segue o código e o catálogo registra (veja [SIMULADORES.md](SIMULADORES.md#ordenação-parcial)): a numeração do slide 27, o desenho do heap dos slides 45 a 61 (que não é o do código dos slides 72 e 73), o Quicksort parcial dos slides 77 a 103 (pivô no primeiro valor, o código usa o último), a inserção dos slides 31 a 39 (trocas adjacentes, o código desloca) e o `heapSort` do `IntroSort.java`, que erra quando o resgate acontece.

## Módulo de Shotgun Sort

Módulo da categoria **Algoritmos** (ALG · 03), com três simuladores: `is-sorted` (a função `isOrdenado`), `shotgun-sort` (o laço de embaralhamento) e `why-worst` (a análise do custo). Reaproveita o renderer de `shared/sort-view.js`; os dados são de 2 a 8 números.

O pseudocódigo da aula está em base 0: o laço de `isOrdenado` vai até `vetor.length - 2`, porque na versão do slide o último par sairia do vetor. `shotgun-sort` e `is-sorted` também executam como num depurador: as variáveis locais de `isOrdenado` (`i`, `vetor[i]`, `vetor[i+1]`, `retorno`) nascem sem valor a cada chamada, `i` começa em 0 e o teste que encerra o `PARA` é um passo próprio. `shotgun-sort` percorre as linhas na ordem de execução: chamada de `isOrdenado` (`ENQUANTO`), um passo `PARA` e um `SE` para cada par até o primeiro fora de ordem, `RETORNE falso` e o embaralhamento. A simulação para em `MAX_ATTEMPTS` (100): o algoritmo não tem limite, o simulador sim. O embaralhamento (Fisher-Yates) usa `Math.random` e é refeito a cada `rebuildSteps`; o botão "Sortear outra execução" apenas dispara esse rebuild. `buildSteps` aceita um gerador aleatório opcional como quarto argumento, o que permite testar execuções reproduzíveis.

Além dos campos do Selection Sort, os passos usam `pointers.next` (marcador `i+1`), `compare.alarm` (inverte as cores: "Sim" é o resultado ruim, par fora de ordem), `odds` (ordens possíveis, exibidas como pontos até 144) e `table` (linhas de n, comparações do Selection Sort, tentativas esperadas e tempo estimado, com fatoriais calculados em `BigInt`). `arrangements` conta as ordens distintas do vetor (n! dividido pelas repetições).

## Módulo de Tabelas Hash

Um único módulo cobre as duas estratégias da aula, separadas em grupos no menu: **endereçamento aberto com sondagem linear** e **encadeamento separado**, mais os fundamentos (`EntradaChaveValor` e `funcaoHash`). Todo o código é exibido em pseudocódigo, inclusive criação das tabelas e as classes, que na aula aparecem em Java.

Os dados são `{ capacity, entries }`, com `entries` uma lista de `{ chave, valor, removida? }` na ordem de inserção. Cada algoritmo monta a tabela inicial inserindo as entradas na estratégia correspondente (`buildOpenTable` ou `buildChains`) e então simula a operação sobre uma cópia. `removida: true` representa uma entrada inserida e depois removida: no endereçamento aberto a posição fica `DELETADO` (permitindo ver a busca atravessá-lo e a inserção reaproveitá-lo, como nos slides); no encadeamento separado ela simplesmente não existe. O editor limita as entradas a `capacidade − 1`, o que garante ao menos uma posição `null` e, portanto, que as sondagens sempre terminam (o pseudocódigo da aula não trata tabela cheia).

Cada passo carrega uma `scene` com um dos formatos `open` (vetor horizontal; `markers` `indice` e `original` e o contador `i`), `chain` (uma linha por posição, com a lista encadeada à direita) ou `entry` (uma `EntradaChaveValor`). Os realces vêm de `activeCells`/`collisionCells`/`changedCells`/`foundCells`/`processedCells` (índices de posição) e, no encadeamento, de `activeBuckets`/`activeEntries`/`foundEntries`/`changedEntries` (com ids `"posição:ordem"`). Como as condições do pseudocódigo ocupam várias linhas (por exemplo o `ENQUANTO ... E ... E`), `step.line` pode ser um número ou uma lista de linhas, e o motor destaca todas elas. Clicar em uma entrada preenche a chave dos parâmetros.

## Módulo de Árvore Binária de Busca

Aula 11 de Estrutura de Dados 2 (os slides teóricos e os slides de debug em pseudocódigo). São sete simuladores, em quatro grupos: **Fundamentos** (`node`, `anatomy`, `rule`), **Inserção** (`insert`, `build`), **Busca** (`search`) e **Remoção** (`remove`).

Os dados são `{ values }`: os valores **na ordem de inserção** (inteiros de 0 a 999, até 12, repetidos permitidos). A árvore é montada inserindo cada valor, com os iguais à direita, como no pseudocódigo da aula; por isso a ordem muda o formato. O id de um nó é a posição do valor na lista, e o nó novo de `insert` recebe o id `n`. A configuração tem `insertValue`, `searchValue` e `removeValue` (um por operação, para não se perderem ao trocar de simulador), `focus` (o nó da anatomia) e `rule` (`valid`, a árvore dos dados, ou `error`, a árvore fixa do slide "Encontre o erro nesta ABB"). Clicar em um nó usa o valor dele como parâmetro de `insert`/`search`/`remove`, escolhe o nó de `anatomy` ou o inspeciona nos demais. Os botões "Uma folha / Um filho / Dois filhos" de `remove` escolhem um nó de cada caso (a raiz, se servir).

Os pseudocódigos de `INSERIR`, `BUSCAR` e `REMOVER` são os dos slides, palavra por palavra (`FIM_SE`, `atual.esquerda` em INSERIR/BUSCAR e `atual.esq` em REMOVER), e cada passo é uma linha executada, na mesma ordem dos slides de debug: `INSERIR(45)` na árvore da aula tem 20 passos, `BUSCAR(30)` 12, `REMOVER(10)` e `REMOVER(50)` (com o 45 na árvore) 29 cada e `REMOVER(40)` 27. Os slides de debug passam pela linha `SENÃO` em `REMOVER`, mas não em `INSERIR` e `BUSCAR`, e o código segue cada um. A remoção divide o algoritmo nas três etapas dos slides (localizar o alvo e o pai; copiar o sucessor em ordem quando há dois filhos; religar o pai ou a raiz), o mesmo bloco serve aos três casos, e o nó desligado fica tracejado ("fora da árvore") até o último passo.

`treeTrace({ tree, layout, params, locals, allNulls })` (em `shared/tree-scene.js`) guarda o estado e `step(line, title, description, tone, marks)` registra um passo. As demais funções mudam o estado antes do passo seguinte: `create` (nó novo, solto), `set` e `follow` (atribuir uma variável; `follow` lê `pai.esquerda`/`pai.direita` e lembra de onde veio um valor nulo), `setChild` (atribuir `esquerda`/`direita`, o que faz o nó solto entrar na árvore), `setValue`, `drop`, `clear` e `setParams`. O painel de variáveis lista sempre os parâmetros e as variáveis do código (`—` até serem atribuídas) e mostra `[nó 40]` quando o nó tem o valor trocado pela cópia do sucessor.

A `scene` de cada passo tem:

- `nodes`: `{ id, value, origin, left, right }`, com `left`/`right` iguais ao id do filho, `null` ou `undefined` (campo ainda não atribuído, só no construtor de `node`);
- `root`, `float` (o nó recém-criado, que fica isolado à direita até um ponteiro apontar para ele), `refs` (`raiz`, `atual`, `pai`, `suc`, `paiSuc`, `filho`, `novo`; `null` é nulo e uma chave ausente é "não atribuída") e `nullAt` (de qual ponteiro nulo veio cada variável nula, para o selo `nulo` na vaga do filho que não existe);
- `reached`, `lost` e `depth`: nós alcançáveis a partir da raiz, nós que deixaram de ser alcançados (removidos) e a profundidade de cada nó (a última conhecida, no caso dos removidos);
- `visited` e `fresh`: o caminho de `atual`/`suc` (nós cinza e setas âmbar) e os nós cuja ligação com o pai foi atribuída naquele passo (a seta é desenhada);
- `vars`, `ranks`, `slots`, `levels`, `rootStack` e `floatCol`: a barra de variáveis e a geometria fixa da execução.

A posição horizontal de um nó é a sua ordem em `ranks`, calculada **uma vez por execução** sobre a árvore em que aparecem todos os nós (a árvore final, em `insert` e `build`, e a inicial, nas demais). Inserir ou remover um nó não empurra os outros, como nos slides. A vertical é a profundidade atual, então um nó promovido sobe um nível, deslizando. As fichas das variáveis ficam acima do nó para o qual apontam, do lado de fora (longe da seta que chega do pai), ou abaixo do selo `nulo` e do nó solto. Além de `activeIndices`, `changedIndices`, `foundIndices` e `processedIndices`, os passos usam `leftIndices`, `rightIndices` e `errorIndices` (a regra da ABB), `dimIndices` (a subárvore escolhida) e `hotEdges` (ids dos nós cuja seta de entrada é destacada: as arestas e os caminhos da anatomia).

Cada simulador:

- `node`: executa a classe `No` e o construtor (`esta.valor`, `esta.esquerda ← NULO`, `esta.direita ← NULO`), cria três nós com os três primeiros valores dos dados e os liga com `raiz.esquerda` e `raiz.direita`. Termina dizendo se a árvore binária montada é ou não uma ABB. Desenha todos os ponteiros nulos (`allNulls`);
- `anatomy`: raiz, pai e filhos, folhas, arestas, subárvore, profundidade e altura do nó escolhido (raiz no nível 0, folha com altura 0). O pseudocódigo é o vocabulário do slide;
- `rule`: confere cada nó em pré-ordem (menores à esquerda, maiores ou iguais à direita, em toda a subárvore). Na árvore com erro o 45 satisfaz a regra do pai (20), mas viola a de 40, e o passo de 20 avisa disso;
- `insert`: `INSERIR(valor)`, com os passos da criação do nó isolado, do teste da árvore vazia, do laço e da ligação;
- `build`: `INSERIR` para cada valor da lista, em passos condensados (a criação, uma comparação por nível e a ligação), todos na linha `INSERIR(valor)`. Termina com raiz, folhas e altura (a árvore de valores ordenados vira uma cadeia);
- `search`: `BUSCAR(valor)`, sem alterar a estrutura;
- `remove`: `REMOVER(raiz, valor)`, com os casos folha, um filho e dois filhos, e valor inexistente (retorna a raiz sem alterar).

## Módulo de Percursos em Árvores Binárias

Aula 12 de Estrutura de Dados 2 (os slides teóricos e os slides de debug). São seis simuladores, em quatro grupos: **Recursão** (`factorial`), **Em profundidade (DFS)** (`preorder`, `inorder`, `postorder`), **Em largura (BFS)** (`bfs`) e **Comparação** (`compare`).

Os dados são os mesmos do módulo da ABB: `{ values }`, os valores na ordem de inserção (inteiros de 0 a 999, repetidos à direita), agora até 15 nós, para caber o exercício 1 da aula (14 nós). Todas as árvores dos slides são ABBs, então inseri-las por níveis monta exatamente cada uma delas, e os botões de exemplo carregam a árvore de cada percurso (a de pré-ordem é a árvore inicial; ao abrir a página `start()` pede `random-data` sem botão e o módulo responde com ela, em vez de uma árvore sorteada). A configuração é só `n` (0 a 8), o número do `factorial`; a entrada de `n` aparece no lugar do editor de árvore nesse simulador.

Os pseudocódigos são os dos slides em PT-BR (`FUNÇÃO`, `NULO`, `FIM_SE`, `No.esquerdo`/`No.direito`, `IMPRIMIR`). O de `bfs` separa "Crie uma fila" de "Insira a raiz na fila", como os slides de debug. Os slides de debug mostram um quadro por chegada a um nó (não uma linha por quadro), e os passos do simulador são um refinamento: cada passo é uma linha executada, e todos os quadros dos slides aparecem entre eles, na mesma ordem e com o mesmo nó `No`, console e última linha visível (pré-ordem 19 de 19, em ordem 10 de 10, pós-ordem 13 de 13; no BFS, os 15 quadros). O fatorial tem 3n + 3 passos e `fatorial(3)` tem os 7 quadros do slide entre os seus 12. Há duas diferenças conhecidas: o slide mostra a caixa `No` vazia quando o laço do BFS recomeça, e o código mantém `No` no último nó até `fila.remover()`; e a pilha dos slides do fatorial não inclui a primeira chamada, a do simulador sim.

Cada percurso em profundidade tem 7n + 3 passos (n nós) e o `bfs`, 6n + 5 (3 passos com a árvore vazia). Convenção das chamadas, como num depurador: o passo da linha da chamada (`preorder(No.esquerdo)`) ainda mostra a chamada de fora; o passo seguinte, na linha `SE No é NULO`, já mostra o frame novo na pilha e `No` no filho. Um passo de retorno (`RETORNE` ou `FIM_FUNÇÃO`) ainda mostra a chamada na pilha, e só depois ela sai e `No` volta para o chamador. O último passo é o `FIM_FUNÇÃO` da primeira chamada. As linhas `FIM_SE` e `FIM_ENQUANTO` não são passos (os slides também as pulam).

`treeTrace` ganhou o necessário para isso: a ficha `No` (variável da chamada atual; sobre o selo `nulo` quando recebe NULO, e acima dele, junto de `raiz`, com a árvore vazia), `badge`/`clearBadges` (o selo da ordem de visita, `1º`, `2º`..., abaixo do nó, em `scene.badges`) e o parâmetro `extra` de `renderTree` (HTML entre a árvore e a legenda). Os passos dos percursos usam as marcas de sempre: `activeIndices` (o nó de `No`), `leftIndices` (os nós que aguardam na pilha, em azul, ou, no BFS, `rightIndices`, os nós na fila, em violeta), `changedIndices` e `hotEdges` (o argumento da chamada ou o filho que entra na fila), `foundIndices` (visitado agora) e `processedIndices` (já visitado). Além delas, cada passo traz `stack` (a pilha de chamadas, desenhada por `renderStack` de `shared/recursion-view.js`) e `output` (o console, uma linha com os valores visitados até ali, como no slide), e o BFS traz `queue` (desenhada por `renderQueue`, em `views.js`).

O `factorial` não usa a cena de árvore: cada passo tem `frames` (`{ n, expr, top }`, da primeira chamada até a do topo), `returned` (o valor que acabou de voltar) e `capacity` (n + 1, a altura reservada para a pilha cheia), desenhados por `renderFactorial` com o topo em cima, como nos slides.

Cada simulador:

- `factorial`: `fatorial(n)` com o caso base (`n = 0`), o caso recursivo `n × fatorial(n − 1)` e a volta multiplicando (`1 × 1 = 1`, `2 × 1 = 2`, `3 × 2 = 6`);
- `preorder`, `inorder`, `postorder`: a mesma função com o `IMPRIMIR` antes, entre ou depois das duas chamadas. O último passo mostra a sequência e a aplicação do slide (cópia da árvore e notação prefixa; ordem crescente numa ABB; liberar a árvore de baixo para cima e notação pós-fixa);
- `bfs`: `bfs(raiz)` com a fila (`CRIE uma fila`, `INSIRA a raiz na fila`, `ENQUANTO a fila não está vazia`, `fila.remover()`, os dois testes de filho e `fila.inserir`);
- `compare`: seis passos (a árvore, as quatro sequências com o selo de ordem de cada uma, e "quando usar cada um", com a pilha máxima do DFS, altura + 2, e a fila máxima do BFS desta árvore).

## Módulo de Árvore AVL

Aulas 13 (AVL: o conceito) e 14 (implementação da AVL) de Estrutura de Dados 2, num módulo só: a aula 14 dá o pseudocódigo e os slides de debug, a 13 dá o conceito (fator de balanceamento, os casos, as rotações) e os exercícios. São sete simuladores, em quatro grupos: **Fundamentos** (`balance`), **Rotações** (`rotRight`, `rotLeft`, `cases`), **Inserção** (`insert`, `build`) e **Remoção** (`remove`). Usa `codeScroll`, porque cada painel tem várias funções.

Os dados são `{ values, balanced }`: os valores na ordem de inserção (inteiros de 0 a 999, até 12, **sem repetidos**, como o `inserir` da aula) e a forma de montar a árvore de partida: `balanced: true` insere com rotações (`avlTree`) e `balanced: false` insere como numa ABB (`abbTree`), sem rotações. O segundo modo existe porque a aula 13 manda inserir "sem rotacionar" e depois remover, e porque o slide 66 da aula 14 parte de uma árvore que não é AVL. O id de um nó é a posição do valor na lista nos dois modos (as rotações não mudam os ids) e o nó novo de `insert` recebe o id `n`. A configuração tem `insertValue` e `removeValue` (um por operação), `pivot` (o nó que `rotRight`/`rotLeft` giram; clicar em um nó com o filho necessário o escolhe) e `caseId` (`LL`, `RR`, `LR` ou `RL`, de `cases`). Os valores iniciais de `insertValue` e `removeValue` são os primeiros cuja operação rotaciona, para o exemplo padrão já mostrar uma rotação.

**Convenção do fator de balanceamento: FB = altura(esquerda) − altura(direita)**, a do código da aula 14 (a aula 13 define o contrário). FB positivo é esquerda mais alta, e a rotação que conserta é à direita. A altura de um nó nulo é −1 e a de uma folha, 0, e a altura fica **guardada no nó**: o selo `alt` abaixo de cada nó mostra o valor guardado, que fica desatualizado até a linha `nó.altura ← ...` executar, como no código. Os selos azuis `FB` mostram o fator já calculado (vermelho quando |FB| > 1).

Os pseudocódigos são os da aula 14, com as correções listadas no [catálogo](SIMULADORES.md) (`raiz ←` nos invólucros, o `Fim se` que sobrava em `inserir`, o `Fim Se` e o `)` que faltavam em `remover`, e `menorValorNo`, que os slides usam sem mostrar). Cada simulador junta no painel as funções que usa (`program()` em `algorithms.js` guarda a linha de cada marca, como `ins.nullTest` ou `rotR.l1`), e cada passo é uma linha executada. Os três exemplos dos slides de debug batem com o simulador nas alturas e nos FB, na mesma ordem (`inserir(4)`: 1, 1, 2, 2, 0, 1; `inserir(12)`: 1, 1, 2, −1, 3, −2, 1, 2; `remover(80)`: 3, 3, −1, 1, 2, 0, 2), e a árvore final de 1.520 operações aleatórias (AVL e ABB de partida; inserir, remover e construir) é igual à do `ArvoreAVL.java` da aula. Convenções dos passos: não há passo para `Senão`, `Fim se` nem comentários; quando |FB| ≤ 1, os quatro testes dos casos são um passo só (as quatro linhas destacadas), e, quando |FB| > 1, cada teste é um passo até o caso valer; `altura()` e `fatorDeBalanceamento()` não têm passo próprio (o resultado vai na descrição), como na maioria dos slides.

`treeTrace` ganhou o necessário para a AVL: a altura guardada (`h` em cada nó e `setHeight`), o selo de FB (`setFb`, `clearFb`, `scene.fb`), as fichas `nó`, `temp`, `y`, `x` e `T2`, e `layout.levels` opcional (sem ele, o número de níveis é o da execução inteira, porque a profundidade muda com as rotações). A posição horizontal continua sendo a ordem em ordem (`ranks`, por valor), então uma rotação só desloca os nós na vertical e o percurso em ordem não muda, o que o simulador `rotRight`/`rotLeft` mostra no console.

**Alias de rotação.** Dentro de `rotacaoDireita(y)`, depois de `x.direito ← y`, o pai ainda aponta para `y`, e só quem chamou a função liga o retorno. Para a cena já mostrar a subárvore girada, como nos slides, `setAlias(from, to)` faz a cena desenhar `to` (`x`) no lugar de `from` (`y`) para os ponteiros de fora da subárvore girada. É só visual: `refs` e as setas do próprio `x` e `y` são os ponteiros reais. O alias é desligado quando o chamador liga o retorno (`setChild` do pai ou `raiz`). Enquanto isso, a subárvore `T2` fica solta (tracejada, "solto"), pois só a variável `T2` aponta para ela, até `y.esquerdo ← T2`. No meio da rotação os ponteiros chegam a formar um ciclo, então `heightIn` em `shared/tree-scene.js` ignora os nós que já estão no caminho.

A recursão usa `step.stack` (desenhada por `renderStack`, como nos percursos): `inserir(valor)` na base, um frame `inserir(nó, valor)` por nível e um `rotacaoDireita(nó)` enquanto a rotação executa. Os passos usam `activeIndices` (o nó da chamada), `leftIndices` (os nós que esperam na pilha), `changedIndices`, `foundIndices` (o nó novo ou o que sobe), `errorIndices` (|FB| > 1), `dimIndices` (o nó que sai na remoção) e `hotEdges` (o caminho da descida).

Cada simulador:

- `balance`: a altura guardada e o FB de cada nó, de baixo para cima (pós-ordem), e o veredito "é AVL / não é AVL". Com ABB comum e valores em ordem crescente aparecem nós com |FB| > 1;
- `rotRight` e `rotLeft`: `rotacaoDireita(y)` e `rotacaoEsquerda(x)` em 8 passos, mais o passo em que o chamador liga o retorno (9 no total). O console mostra o percurso em ordem antes e depois;
- `cases`: a ABB que sobra depois de inserir 3 (LL), 13 (RR), 5 (LR) ou 11 (RL), antes de balancear, e o trecho de `inserir` que calcula o FB, escolhe o caso e rotaciona. Tem 14 e 15 passos (LL e RR) ou 26 e 27 (LR e RL, com duas rotações). Os casos LL e RR são a "Caso 1" da aula 13 (filho pesado do mesmo lado) e LR e RL, a "Caso 2" (lado oposto);
- `insert`: `inserir(valor)` completo. `inserir(4)` em 32, 16 tem 31 passos, `inserir(12)` em 8, 4, 10, 9, 15 tem 42, o caso LR (5) tem 52 e o RL (11), 54. Um valor repetido volta pela linha `Retornar nó // Não permite valores duplicados`;
- `build`: `inserir` para cada valor, em passos condensados (a criação, a ligação, o FB do nó desbalanceado, uma linha por rotação), todos na linha `inserir(valor)`. Termina comparando a altura da AVL com a de uma ABB comum feita com os mesmos valores;
- `remove`: `remover(valor)` completo (folha, um filho e dois filhos; o sucessor é o menor valor da direita), com a decisão dos casos pelo FB do filho. Valor inexistente volta por `Retornar nó // Nada a remover`. `remover(80)` dos slides tem 45 passos e o exemplo corrigido, `remover(90)`, 55.

## Módulo de Árvore B

Aula 15 de Estrutura de Dados 2 (ED · 16). Cinco simuladores, em três grupos: **Conceito** (`properties`, `search`), **Inserção** (`insert`, `build`) e **Remoção** (`remove`). Usa `codeScroll`. É a primeira estrutura de árvore **não binária** do projeto, então não usa `shared/tree-scene.js` (que guarda `left`/`right`): a cena é do próprio módulo, em `views.js`.

A aula não traz código, só a descrição de cada operação e exemplos desenhados. O pseudocódigo (PT-BR) foi escrito a partir dessa descrição, com os mesmos nomes de casos (Caso 1, 2a, 2b, 2c e 3) e os mesmos passos de inserção dos slides 28 a 45, e cada passo do simulador é uma linha executada. As funções auxiliares aparecem no painel (`posição`, `fundir`, `rotacionarDireita`, `rotacionarEsquerda`), e `program()` em `algorithms.js` guarda a linha de cada marca (`ins.split`, `rem.cTest`, `mrg.keys`).

**Dados.** `{ m, median, keys, shape? }`: a ordem `m` (3 a 7, o número máximo de filhos), a mediana (`upper` ou `lower`, ver abaixo), as chaves na ordem em que são inseridas numa árvore vazia (inteiros de 0 a 999, até 16, sem repetidos) e, opcionalmente, `shape`, a forma exata (`{ k: [chaves], c: [subárvores] }`). `shape` existe porque os slides desenham árvores que dependem de uma ordem de inserção difícil de adivinhar (a árvore de ordem 5 dos slides 7 a 19, os exemplos de remoção); com `shape`, `keys` guarda as chaves por nível só para o campo de texto. Mudar a ordem mantém a forma, então a árvore dos slides pode mostrar, em Propriedades, qual regra deixa de valer com outro `m`. `initialTree(data)` monta a árvore; os nós têm ids que não mudam, e o irmão criado por uma divisão ou o nó que uma fusão deixa de usar têm ids novos ou somem.

**Duas decisões que a aula deixa em aberto.**

- *A mediana com número par de chaves.* Um nó em overflow tem `m` chaves; com `m` par há duas do meio. Os slides 54 e 55 sobem a de cima (`[10 27 46 52]` sobe o 46), mas as correções dos exercícios 2, 3 e 5 a 8 sobem a de baixo (`[10 20 30 40]` sobe o 20), o exercício 4 usa a de cima e o 1 mistura as duas (sobe o 12 de `[3 5 12 18]` e o 18 de `[15 18 20 22]`). O parâmetro `median` escolhe: `upper` é o padrão (slides) Os exercícios da aula foram retirados da interface (o site é público), mas conferem: com `lower`, os exercícios 2, 3 e 5 a 8 reproduzem as correções; o 1, com `upper`, termina em `[12 20]([3 5 7], [15 18], [22])` em vez do `[12 18]` da correção. Com `m` ímpar a mediana é única.
- *Duas remoções, conforme a paridade da ordem.* Os slides 61 a 63 descrevem a descida preventiva: antes de entrar num filho com `t − 1` chaves (`t = ⌈m/2⌉`), ele ganha uma chave do irmão (rotação) ou se funde com ele. A fusão junta dois nós mínimos (`t − 1` chaves cada) e a chave do pai: `2(t − 1) + 1` chaves, que só cabem (`≤ m − 1`) com `m` par; o slide 63 diz "2t − 1 (ocupação máxima)", certo só nesse caso, e os exemplos e exercícios da aula são todos de ordem 4. Com `m` par o simulador segue a aula (`PROGRAMS.remove`, `rem`). Com `m` ímpar usa `PROGRAMS.removeOdd` (`rem2` e `fix`), a variante que o slide 65 descreve para a folha ("ao remover k, ficaria com t−2 chaves; emprestar de um irmão ou fundir"): a chave sai primeiro e `corrigir(x, i)`, no caminho de volta, empresta do irmão da esquerda, ou do da direita, ou funde (a fusão tem `t − 2 + 1 + t − 1 = m − 1` chaves, que cabem). No Caso 2 usa o predecessor se `y` tem sobra ou se `z` também está no mínimo, senão o sucessor. O primeiro passo e o painel de parâmetros avisam qual das duas roda. O pseudocódigo do painel troca com a paridade (`algorithms[...].pseudocode` é um getter que lê `removeProgram`, atualizado por `buildSteps` antes de a tela desenhar). A aula não cobre a ordem ímpar na remoção, então essa variante é do módulo. A inserção, a busca, a construção e as propriedades funcionam com qualquer ordem.

**Inserção** (slides 28 a 58). Busca da folha guardando os pais no `caminho`, inserção ordenada (a folha cheia passa por um instante a `m` chaves: o overflow do slide 38, com a vaga `m` em vermelho), e, enquanto `nó.numChaves > m − 1`: escolhe a mediana, divide (`irmão` nasce solto, tracejado, e a mediana aparece entre as duas metades, como no slide 41), promove a mediana ao pai e só então liga o ponteiro. Sem pai (a raiz cheia, slide 29), nasce uma raiz nova com a mediana e a árvore ganha um nível. Uma chave repetida é recusada (a aula fala em chaves distintas). `insert` mostra um passo por teste da busca; `build` resume a busca num passo por chave e mostra todas as divisões, e termina com o número de divisões, as da raiz, a altura e a altura de uma ABB comum com as mesmas chaves.

**Remoção** (slides 59 a 101). `remover(x, k)` recursiva, com a pilha de chamadas. Os casos seguem os slides, com estas preferências onde a aula não escolhe, conferidas com as correções dos exercícios 5 a 8: predecessor antes do sucessor no Caso 2, irmão da **esquerda** antes do da direita para emprestar e para fundir. `fundir` mostra, em passos, o que o slide 98 desenha (a chave do pai desce, o irmão fica vazio e tracejado e só depois sai do pai) e já troca a raiz quando ela perde a última chave (slides 63 e 100). Uma chave que não existe também reforça os filhos por onde passa, porque o Caso 3 não sabe antes de descer se a chave existe; o último passo avisa. "Usar a árvore resultante" transforma o resultado de uma inserção ou remoção em nova árvore (como `shape`), o que permite encadear operações.

**Cena** (`views.js`). Cada nó é uma caixa com `m − 1` vagas (as chaves ocupam as primeiras, o resto fica tracejado), com um ponteiro de filho em cada divisão entre chaves (`k` chaves, `k + 1` ponteiros). Largura e posição são calculadas de baixo para cima (cada nó centrado sobre os filhos), com coordenadas fixas, então as arestas não dependem do DOM. O passo informa `scene` (`root`, `nodes` com `keys` e `kids`, `float` com o irmão ainda solto, `carry` com a mediana e `refs` com as variáveis que apontam para nós: `nó`, `pai`, `irmão`, `x`, `y`, `z`, `c`), `keyMarks` (`[nó, índice, tipo]`: `cmp`, `hit`, `new`, `median`, `moved`, `gone`), `nodeMarks` (`current`, `ok`, `under`, `overflow`, `absorbed`, `new`, `error`), `hotEdges`, `path` (os pais) e `stack`. `afterRenderBTree` reduz a escala (até 60%) para a árvore caber no painel.

Cada simulador:

- `properties`: confere as regras dos slides 9 a 18 nó por nó (máximo e mínimo de chaves, ordem, filhos = chaves + 1, intervalos) e depois se as folhas estão todas no mesmo nível. Para no primeiro defeito, como a função faria, e há três árvores que quebram uma regra (folhas em níveis diferentes, nó abaixo do mínimo, nó acima do máximo). A árvore dos slides 7 a 19 tem 13 passos;
- `search`: `buscar(chave)` com o passo a passo de `posição` (uma comparação por passo) e o número de nós lidos, o que a aula chama de acessos a disco;
- `insert`: `inserir(46)` do slide 47 (ordem 4) tem 15 passos, `inserir(12)` do slide 31, 15, e `inserir(34)` dos slides 37 a 45, 24, com a divisão;
- `build`: constrói a árvore inserindo as chaves em ordem (as do exercício 2 da aula, com mediana inferior, dão 96 passos);
- `remove`: `remover(35)` (Caso 1, slides 67 e 68) tem 17 passos, a fusão do 10 (slides 70 a 73), 27, a rotação do 10 (slides 75 a 78), 24, o 52 (Caso 2a), 20, o 68 (Caso 2b), 21, e o 85 (Caso 2c), 26.

**Conferência** (script descartável, fora do repositório). As árvores finais de todos os exemplos dos slides (inserção de 12, 34 e 46; remoção de 35, 10 em fusão e em rotação, 52, 68 e 85) e dos exercícios 2 a 8 das correções são iguais às do simulador, nas duas medianas que cada exercício usa. Além disso, uma implementação de referência independente (`insert` e `delete` recursivos, só com arrays) foi comparada com o simulador em 1.500 árvores aleatórias (ordens 3 a 7, as duas medianas, até 16 chaves): construção, inserção, chave repetida, busca, 605 remoções (com chaves que não existem) e 300 sequências de remoção até esvaziar a árvore (ordem par, contra a referência da descida preventiva), mais 1.500 remoções e 300 sequências de ordem ímpar contra uma referência independente da variante "remover e consertar" (m = 3, 5 e 7), com a árvore válida (`validate`) depois de cada operação. O mesmo sorteio confere, em cada passo, que a linha existe, que toda variável e marca aponta para um nó da cena e que nenhum texto tem `undefined` ou `NaN`.

## Módulo de Algoritmos Gulosos

Aula 05 de Algoritmos 2 (ALG · 15, num grupo novo da home, "Técnicas de projeto de algoritmos"). Oito simuladores, em três grupos: **Problema do troco** (`troco-ideia`, `troco`, `troco-falha`, `troco-sistemas`), **Seleção de atividades** (`atividades`, `atividades-criterios`) e **Mochila** (`mochila`, `mochila-01`). Usa `codeScroll`.

**Dados.** Cada simulador tem os seus, num objeto com uma chave por id (`data['troco'] = { moedas, valor }`, `data['atividades'] = { lista }`, `data['mochila'] = { itens, capacidade }`...), e o rascunho do editor (`state.draft`) também é um objeto por id. Assim, trocar de simulador não perde o exemplo de cada um, e cada um começa no exemplo da aula: 37 centavos na escolha gulosa, 91 no pseudocódigo, `{1, 3, 4}` e 6 na falha, as atividades da execução dos slides 67 a 88. As moedas ficam sempre em ordem decrescente e sem repetidas (`descending`); `troco-sistemas` só usa as moedas. O troco e a capacidade mudam ao vivo no painel de parâmetros; moedas, atividades e itens são digitados no editor (`parseCoins`, `parseActivities` com `A1(3, 4)`, `(3, 4)` ou `3-4`, e `parseItems` com `nome peso utilidade; ...`).

**Execução.** `algorithms.js` executa como num depurador e guarda em cada passo uma `scene` com `kind`, desenhada por `views.js`: `stacks` (as pilhas de moedas, a moeda escolhida, as descartadas, a bandeja do troco e o balão "Conseguimos usar a moeda...?"), `memory` (o vetor `moedas` com a ficha `moeda`, que passa da última posição quando o `PARA` termina, a caixa `valor` com o valor antigo riscado e a `solucao`), `versus` (as linhas do guloso e do ótimo), `sweep` (a grade de valores com guloso · ótimo em cada quadro), `activities` (os cartões da lista e da solução, `fim_atual` e a linha do tempo, com a linha tracejada de `fim_atual` verde ou vermelha conforme o teste), `criteria` (as três ordens, uma faixa da agenda por critério e o máximo possível no fim) e `knapsack` (os cartões dos itens com a razão por kg e a barra de capacidade, com a parte fracionada hachurada). A linha `-1` é um passo fora do pseudocódigo (as comparações com o ótimo). O cartão de comparação, os contadores e a legenda são os de `shared/sort-view.js`; o CSS usa o prefixo `gr-`.

As execuções seguem o estilo dos slides: no troco, o laço volta direto ao teste do `ENQUANTO` (não há passo no `FIM ENQUANTO`) e a saída do `PARA` é um passo; nas atividades, cada volta para no `FIM SE` e o fim do laço no `FIM PARA`. Os dois passos que os slides pulam e o código executa (o `ordenar` e o `retorne`) aparecem. O `PARA CADA` das atividades começa pela primeira atividade, que já está na solução e é comparada com o próprio término (sempre falso, porque início < fim é exigido na entrada).

O ótimo vem de funções exportadas: `optimalChange` (programação dinâmica, o menor número de moedas para cada valor até n), `bestSelection` e `bestKnapsack` (todos os subconjuntos, com n ≤ 8 e n ≤ 7). `troco-sistemas` testa de 1 até `sweepLimit` (a soma das duas maiores moedas): pelo resultado de Kozen e Zaks (1994), se um sistema com a moeda de 1 tem algum contraexemplo, o menor deles fica abaixo dessa soma.

**Conferência** (script descartável, fora do repositório). As linhas executadas do troco de 91 são as dos slides 26 a 52, mais o `retorne` (29 passos), e as das atividades, as dos slides 68 a 88 mais o `ordenar` (22 passos), com os mesmos `valor`, `fim_atual`, testes verdadeiro/falso e soluções; os slides 15 a 23 (37 = 25 + 10 + 1 + 1), 54 ({4, 1, 1} × {3, 3}) e 58 a 65 (A2, A5, A3), o exemplo do `SelecaoAtividades.java` e os exercícios 1 e 2 também batem. Em entradas aleatórias, comparados com implementações independentes: 2.500 trocos (o guloso, o número de testes do `ENQUANTO` e o ótimo contra uma busca em largura), 1.500 sistemas de moedas (a grade e o limite de Kozen e Zaks, contra uma busca até 4 × a maior moeda), 3.000 conjuntos de atividades (as três ordens e o máximo por força bruta) e 3.500 mochilas (a fracionária contra uma divisão em quilos, a 0/1 contra programação dinâmica, inclusive com pesos decimais), sem falhas, em português e em inglês; e em cada passo, linha válida e nenhum `undefined` ou `NaN`.

## Módulo de Programação Dinâmica

Aulas 06 e 07 de Algoritmos 2 (ALG · 16, no grupo "Técnicas de projeto de algoritmos"). Catorze simuladores, em cinco grupos, um por problema: **Fibonacci** (`fib-recursivo`, `fib-top-down`, `fib-bottom-up`), **Caminhos em uma grade** (`caminhos-recursivo`, `caminhos-bottom-up`), **Troco com moedas** (`troco-recursivo`, `troco-top-down`, `troco-bottom-up`), **Corte de hastes** (`hastes-recursivo`, `hastes-bottom-up`, `hastes-top-down`) e **Mochila 0/1** (`mochila-recursivo`, `mochila-2d`, `mochila-1d`). Cada problema aparece nas versões que os slides trazem: sem PD (recursão pura), top-down (memoization) e bottom-up (tabulação). Usa `codeScroll`.

**Arquivos.** `pseudocode.js` tem os pseudocódigos e os índices das linhas que os passos usam; `steps.js`, os construtores de passos e as funções de referência exportadas (`fibonacci`, `gridPaths`, `coinWays`, `rodBest`, `knapTable` e as contagens de chamadas `gridCalls`, `coinCalls`, `knapCalls`, usadas nos limites); `algorithms.js`, o menu, os limites (`LIMITS`), os exemplos da aula (`LESSON`) e os dados padrão; `views.js`, as peças visuais; `dynamic-programming-module.js`, o editor, os exemplos numerados, a validação (`dataError`) e a montagem da cena.

**Dados.** Um objeto com uma chave por id, como no módulo de Algoritmos Gulosos: `{ n }` (Fibonacci), `{ m, n }` (grade), `{ moedas, V }` (troco), `{ precos }` (corte de hastes, `preco[1..n]`; o tamanho da barra é o número de preços) e `{ itens: [{ peso, valor }], W }` (mochila). Moedas, preços e itens vão no editor; `V` e `W` mudam ao vivo no painel de parâmetros. As versões recursivas puras e o troco top-down limitam o número de chamadas (de 63 a 90), para a árvore caber; cada simulador começa no exemplo dos slides.

**Execução.** As versões recursivas usam o rastreador de `shared/call-stack-trace.js` (a pilha é desenhada por `renderCallStack` e `renderAction`, de `recursion/views.js`) dentro de `createRun`, que também monta a árvore de chamadas: cada chamada vira um nó com estado (`run`, `wait`, `done`, `base`, `memo`) e retorno, e a posição dos nós é calculada no fim (folhas em ordem, pai no meio dos filhos), para a árvore não mudar de lugar entre os passos. Os nós ainda não chamados ficam ocultos; os já resolvidos com a mesma chave da chamada atual ganham a borda tracejada do subproblema repetido. A memória mostra, nas versões puras, o valor de cada subproblema já resolvido (gravado por `record` em `createRun`), com o título deixando claro que a recursão não guarda esses valores; a repetição aparece só na árvore e, nas top-down, a tabela memo. As versões bottom-up são listas de passos com a memória (vetores de entrada, variáveis e a tabela principal, em vetor ou matriz, com as fichas dos índices). Todo passo pode ter `calc`, o quadro com as contas (como os balões dos slides) e o resultado dos testes. O CSS usa o prefixo `dp-`.

As execuções seguem o estilo de cada execução dos slides; os simuladores sem execução nos slides seguem o estilo do mesmo problema (o comentário no topo de `steps.js` lista as regras). Todos começam com o passo da chamada inicial, e as versões recursivas terminam com um passo fora do pseudocódigo (linha `-1`), com a pilha vazia.

**Conferência** (script descartável, fora do repositório). As linhas executadas são as dos slides em todas as execuções passo a passo: `fib_memo(3)` (slides 15 a 36), `fib_bottom(3)` (41 a 48), `caminhos(1, 1)` (59 a 66), `caminhosDP(2, 2)` (69 a 83, mais as duas saídas de laço que os slides pulam), `maneiras_rec` com {1, 2} e V = 3 (92 a 102, onde os slides param), `maneiras_bottomup` (109 a 126), `cutRodDP` com n = 4 (17 a 51) e `knapDP` com W = 4 (29 a 123). A árvore de `knap(3, 4)` é a do slide 21 do arquivo da mochila. Em 1.254 entradas sorteadas (todos os n e todas as grades válidas, 400 trocos, 300 barras e 450 mochilas), o resultado bate com referências independentes (Fibonacci iterativo, triângulo de Pascal, enumeração das combinações de moedas, todas as composições da barra e todos os subconjuntos de itens), o número de chamadas das versões puras bate com as fórmulas (2 · F(n + 1) − 1, 2 · C(m + n, n) − 1, 2ⁿ) e com as contagens, nenhuma versão top-down expande o mesmo subproblema duas vezes, e em cada passo a linha existe, as marcas da tabela estão dentro dela e nenhum texto tem `undefined` ou `NaN`, em português e em inglês.

## Módulo de Backtracking

Aula 12 de Algoritmos 2 (ALG · 17, no grupo "Técnicas de projeto de algoritmos"). Seis simuladores, em três grupos: **A ideia do backtracking** (`labirinto`, o pseudocódigo genérico do slide 7 aplicado ao labirinto do slide 2), **N-Rainhas** (`rainhas`, todas as soluções, slide 28; `rainhas-primeira`, o `resolver`/`seguro` do código de exemplo, que para na primeira solução; `rainhas-contagem`, a contagem do exercício) e **Subset-Sum** (`subset-sum`, slide 37; `subset-sum-podas`, nosso, com ordem decrescente e a poda `soma + resto[i] < T`). Usa `codeScroll`.

**Arquivos.** `pseudocode.js` tem os pseudocódigos e os índices das linhas; `steps.js`, os construtores de passos e as referências exportadas (`mazeSearch`, `parseMaze`, `queensAll`, `queensFirst`, `countRows`, `subsetSearch`, `attackers`), usadas também nos limites; `algorithms.js`, o menu, os limites (`LIMITS`), os exemplos da aula (`LESSON`) e os dados padrão; `views.js`, o tabuleiro, o labirinto, a árvore de busca e a tabela da contagem; `backtracking-module.js`, o editor, os exemplos numerados, a validação (`dataError`) e a montagem da cena.

**Dados.** Um objeto com uma chave por id: `{ linhas }` (o labirinto, linhas de texto com `I`, `F`, `#` e `.`, digitadas separadas por `/`), `{ N }` (N-Rainhas e contagem) e `{ pesos, T, nomes? }` (Subset-Sum; `nomes` são os itens dos aventureiros do slide 32 e só ficam enquanto os pesos não mudam). `T` muda ao vivo no painel de parâmetros. Os limites contam chamadas (labirinto até 80, Subset-Sum até 90, para a árvore caber) e chamadas de `seguro` (primeira solução, até 200, o que deixa N de 1 a 7 menos o 8); todas as soluções vão até N = 5 e a contagem até N = 10.

**Execução.** As versões recursivas usam o rastreador de `shared/call-stack-trace.js` (pilha desenhada por `renderCallStack` e `renderAction`, de `recursion/views.js`) dentro de `createRun`, que monta também a árvore de busca, com a posição dos nós calculada no fim, como no módulo de Programação Dinâmica. Nas N-Rainhas cada nó é uma chamada com uma casa por coluna (✕ conflito, ♛ colocada, removida, da solução), e a aresta sai da coluna escolhida; no Subset-Sum o nó mostra a soma, à esquerda pega o item (+peso) e à direita não pega (+0), e os nós podados ficam vermelhos. O labirinto não desenha árvore nem pilha: o caminho atual (uma chamada por casa) aparece em fichas embaixo do labirinto. A memória e o quadro de contas (`calc`) vêm de `dynamic-programming/views.js`. A contagem é uma lista de passos, um por N. O CSS usa o prefixo `bk-`.

A aula não tem execução linha a linha; os passos seguem o estilo de Recursão e Programação Dinâmica (a chamada aparece na linha que a faz; a volta de uma chamada aparece na linha seguinte de quem chamou; sem passo de saída dos laços; em `seguro`, um passo por laço inteiro). Todos começam com a chamada inicial e terminam com a pilha vazia.

**Conferência** (script descartável, fora do repositório). A primeira solução com N = 4 coloca e remove as rainhas na ordem dos slides 12 a 27 (`+00 +12 -12 +13 +21 -21 -13 -00 +01 +13 +20 +32`), e o labirinto do slide 2 tem 2 caminhos. Em português e em inglês, comparados com referências independentes: 262 labirintos (os caminhos, na ordem da busca e contra uma enumeração por pilha, e o número de chamadas), as N-Rainhas de 1 a 5 contra todas as permutações (soluções na ordem lexicográfica, nenhuma rainha atacando outra em nenhum passo), a primeira solução de 1 a 7 (as colocações e remoções e o número de chamadas de `seguro`), a contagem de 1 a 10 (1, 0, 0, 2, 10, 4, 40, 92, 352, 724) e 1.514 execuções do Subset-Sum, nas duas versões, contra todos os subconjuntos (as soluções, as chamadas e o número de nós da árvore). Em cada passo a linha existe e não está em branco, nenhum texto tem `undefined` ou `NaN` e os dados sorteados passam pela validação.

## Módulo de Branch and Bound

Aula 13 de Algoritmos 2 (ALG · 18, no grupo "Técnicas de projeto de algoritmos"). Quatro simuladores, em dois grupos: **Mochila 0/1** (`mochila`, o pseudocódigo do slide 16 com o limite simples, a soma dos valores restantes; `mochila-razao`, nosso, com o "bound melhor" do slide 15, `valor + (W − peso) · v[i]/p[i]`, e os itens em ordem de v/p; `mochila-comparacao`, nossa, o backtracking sem limite contra os dois limites, como no slide 149) e **Caixeiro viajante** (`caixeiro`, o exercício 2 dos slides 153 a 155, com a estimativa mínima descrita no slide 155). Usa `codeScroll`.

**Arquivos.** `pseudocode.js` tem os pseudocódigos e os índices das linhas; `steps.js`, os construtores de passos e as referências exportadas (`knapSearch`, `orderItems`, `compareRows`, `tspSearch`, `minimumEstimate`, `pointNames`), usadas também nos limites; `algorithms.js`, o menu, os limites (`LIMITS`), os exemplos da aula (`LESSON`) e os dados padrão; `views.js`, a árvore de busca, a tabela da comparação, o mapa do caixeiro e a matriz de distâncias; `branch-and-bound-module.js`, o editor, os exemplos numerados, a validação (`dataError`) e a montagem da cena.

**Dados.** Um objeto com uma chave por id: `{ itens: [{ peso, valor }], W }` nas três mochilas (digitados como `2 40; 3 50; 4 65`, com W ao vivo no painel de parâmetros) e `{ dist }` no caixeiro (a matriz, digitada com as linhas separadas por `/`; a linha 0 é o depósito S e as outras os clientes A, B, C...; simétrica, com 0 na diagonal). Os limites contam chamadas (até 63 nas duas mochilas com árvore) e nós da árvore do caixeiro (até 90, chamadas mais clientes podados); a comparação aceita até 10 itens, porque não desenha árvore.

**Execução.** As buscas usam o rastreador de `shared/call-stack-trace.js` (pilha desenhada por `renderCallStack` e `renderAction`, de `recursion/views.js`) dentro de `createRun`, que monta a árvore com a posição calculada no fim, como nos módulos de Programação Dinâmica e Backtracking. Cada nó guarda embaixo o limite (`≤` na mochila, `≥` no caixeiro), e o nó da melhor solução até agora fica verde; inválidos (peso > W) em vermelho, podados pelo limite em violeta. No caixeiro a poda acontece antes da chamada, então o cliente podado entra na árvore sem quadro na pilha. `visitados` é um só conjunto: todos os quadros mostram o conjunto atual. A memória da mochila e o quadro de contas (`calc`) vêm de `dynamic-programming/views.js`. A comparação é uma lista de passos, um por versão. O CSS usa o prefixo `bb-`.

A mochila segue a execução linha a linha dos slides 17 a 148 (o PROCEDIMENTO só no primeiro passo; a chamada na linha que a faz; um passo por teste do PARA, inclusive o que sai do laço, e um por soma; a volta de uma chamada na linha seguinte de quem chamou; o FIM PROCEDIMENTO é um passo). A mochila pela razão segue o mesmo estilo; o caixeiro, que não tem execução nos slides, segue o do Backtracking (sem passo de saída do laço).

**Conferência** (script descartável, fora do repositório). As linhas destacadas dos slides 17 a 148, lidas pela faixa amarela, são exatamente as 104 linhas da execução com os itens (2, 40), (3, 50), (4, 65) e W = 5 (sem os três slides que repetem o PROCEDIMENTO), com melhorValor indo a 40 e a 90 e a única poda por limite em Knapsack(2, 0, 0). Em português e em inglês, 1.500 mochilas sorteadas (1 a 10 itens) nas três versões contra todos os subconjuntos (o melhor valor e os itens), as chamadas dos passos contra `knapSearch` e os nós da árvore, e 600 caixeiros (2 a 5 clientes) contra todas as permutações (o melhor custo e a rota). Em cada passo a linha existe e não está em branco, nenhum texto tem `undefined` ou `NaN`, o inglês não tem acentos, e os exemplos e os dados sorteados passam pela validação.

## Módulo de Fundamentos de Grafos

Aula 01 de Teoria dos Grafos e Pesquisa Operacional 1 (GRA · 01, o primeiro módulo da aba Grafos). Quatro simuladores, em três grupos: **Anatomia do grafo** (`graus`, `dirigido`), **Percursos** (`percurso`) e **Conectividade** (`falha`). Usa `codeScroll`.

**Arquivos.** `graph.js` tem o grafo sem DOM (`parseGraph`, `formatGraph`, `degrees`, `components`, `findRoute`), que os próximos módulos de grafos podem aproveitar (a notação é a da disciplina: `{u, v}` não dirigido, `(u, v)` dirigido, em `edgeText` e `readNotation`; `compactGraph` é só para escrever os exemplos no código); `pseudocode.js`, os pseudocódigos; `steps.js`, os passos; `algorithms.js`, o menu, os desenhos de exemplo (`LAYOUTS`) e os dados padrão; `views.js`, o desenho e os painéis; `graph-basics-module.js`, o editor, os exemplos e os cliques.

**Dados.** Um objeto com uma chave por id, cada um com `{ vertices, edges, pos? }`; `edges` são pares `[u, v]` ou `[u, v, peso]`. `percurso` acrescenta `seq` e `falha`, `down` (índices das arestas fora do ar), `from` e `to`. `pos` guarda o desenho dos exemplos (área de 400 × 260); sem ele, os vértices vão em círculo.

**Cena.** Arestas em SVG e vértices como botões HTML por cima (o motor só trata cliques em `button`). Paralelas se curvam, laços saem para fora e arcos ganham ponta. O CSS usa o prefixo `gf-`.

**Conferência** (script descartável, fora do repositório). Em 4.000 grafos aleatórios de 1 a 8 vértices, com laços e paralelas: os graus contra uma contagem independente, as classes de cada sequência contra as definições, a conexidade depois das falhas contra um fecho transitivo, e o motor de execução linha a linha não precisou completar nenhum passo, em português e em inglês. O grafo da teoria é o dos slides 10 a 15 e 36 a 38, e o dirigido, o do slide 22; o exercício 4 repete as sequências dos slides 24 a 27, por isso os exemplos de `percurso` usam outro grafo.

## Módulo de Representações de Grafos

Aula 02 de TGPO1 (GRA · 02). Nove simuladores em três grupos: **Representações** (`matriz`, `lista`, `arestas`, `incidencia`), **Consultas e alterações** (`consultar`, `vizinhos`, `inserir`, `remover`) e **Comparação** (`memoria`). Usa `codeScroll`.

**Arquivos.** `graph-representations/model.js` (grafo simples, listas, células da matriz), `pseudocode.js`, `steps.js`, `algorithms.js`, `views.js` e `graph-representations-module.js`. O desenho do grafo e a leitura do texto vêm de `graph-basics`.

**Pseudocódigo variável.** Cada linha tem uma etiqueta (`program()` em `pseudocode.js`), porque o texto muda com o peso, a direção e a estrutura consultada. Nesses casos `algorithms.js` expõe `pseudocode` e `complexity` como `get`, a partir dos dados do último `buildSteps`.

**Dados.** `{ vertices, edges, pos?, directed }`, mais `structure`, `u`, `v` nas consultas e alterações; `memoria` guarda `{ V, E, directed }`. Sem direção, AB e BA são a mesma aresta (`uniqueEdges`). Em `inserir` e `remover`, `u` e `v` podem ser o vértice que falta, para mostrar a validação.

**Conferência** (script descartável). Grafos aleatórios nos dois idiomas: matriz, listas, arestas e incidência finais contra uma construção independente; respostas das consultas iguais nas três estruturas; inserção e remoção contra o conjunto de arestas esperado; nenhum passo completado pelo motor de execução linha a linha, fora a volta de `remover`.

## Módulo de Busca em Largura

Aula 03 de TGPO1 (GRA · 03). Cinco simuladores em dois grupos: **Busca em largura** (`bfs`, `caminho`, `metricas`) e **Erros e limites** (`marcar`, `custo`). Usa `codeScroll`.

**Arquivos.** `bfs/model.js` (rótulos de até 3 caracteres, leitura do texto, listas em ordem alfabética, a busca sem passos e as rotas simples), `pseudocode.js`, `steps.js`, `algorithms.js` (exemplos e desenhos), `views.js` e `bfs-module.js`. O desenho do grafo vem de `graph-basics/views.js`; o `graph.js` de lá não é usado, porque só aceita vértices de A a H.

**Pseudocódigo.** O de `bfs` e o de `caminho` têm as mesmas linhas e a mesma numeração dos slides (01 a 16 e 01 a 10), sem cabeçalho nem `FIM`. `marcar` é a versão com o erro: a marca vai para depois do `desenfileire`.

**Dados.** `{ vertices, edges, pos?, directed, s }`, mais `t` em `caminho` e `custo` e `route` (`"A>B>C"`) em `custo`, que é sempre não dirigido; uma aresta sem peso vale 1 minuto. A rota comparada sai de `simpleRoutes`, ordenada por tempo (até 40): é uma enumeração, não um algoritmo de caminho mínimo.

**Conferência** (script descartável). O estado depois de cada roteador igual ao dos slides 24 a 31; 3.000 grafos aleatórios nos dois idiomas contra uma distância calculada por relaxamento; nenhum passo completado pelo motor de execução linha a linha. Os exercícios da aula ficam fora do repositório e não foram comparados com os exemplos.

## Módulo de Filas

Segue a mesma convenção do módulo de Pilhas, mas com dados `{ capacity, values }` em que `values` guarda os elementos do início para o fim (o início é sempre o índice 0; o fim é sempre `values.length - 1`). O renderer desenha uma fileira horizontal e marca as posições `início` e `fim` diretamente na célula. Esta é a fila estática simples (não circular) do material da disciplina: `dequeue()` remove a posição 0 e desloca o restante do vetor uma posição para a esquerda, por isso seu custo é O(n) — cada passo do deslocamento vira um passo de simulação. `enqueue()` recebe o valor a inserir por `config.enqueueValue`; as demais operações (`isFull`, `isEmpty`, `peek`, `show`) operam apenas sobre os dados atuais da fila.

## Módulo de Listas

Também usa `{ capacity, values }`, mas ao contrário de Pilhas e Filas permite operações em posições arbitrárias: `add(posição, valor)`, `remove(posição)`, `set(posição, valor)` e `get(posição)` recebem `config.position` e `config.value`. O renderer reaproveita a visualização em linha do módulo de Vetores (`array-cell`, `array-row`, `array-scroll`) já que uma lista estática é fisicamente um vetor; a única diferença visual é a classe `array-cell.unused`, que marca posições alocadas fisicamente (dentro da capacidade) mas ainda fora da parte lógica da lista (índice ≥ `tamanho`), reforçando a distinção entre estrutura física e lógica destacada no material da disciplina. Cada passo pode fornecer `tamanho` para exibir o valor lógico no momento — útil em `add()`/`remove()`, onde o deslocamento acontece antes (ou depois) de `tamanho` ser atualizado, deixando uma posição física temporariamente à frente ou atrás do limite lógico exibido.
