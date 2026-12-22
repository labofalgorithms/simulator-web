// Nomes das variáveis mostrados no painel "Variáveis": português -> inglês.
// Seguem o pseudocódigo em inglês de cada simulador. Nomes iguais nos dois idiomas ficam aqui também.
export const variableNames = {
  // geral
  i: 'i', j: 'j', k: 'k', m: 'm', n: 'n', r: 'r', s: 's', S: 'S', maxVal: 'maxVal',
  // pilhas, filas e listas estáticas
  anterior: 'previous', atual: 'current', aux: 'temp', capacidade: 'capacity', capacidadeVetor: 'arrayCapacity',
  cheia: 'full', coluna: 'column', condicao: 'condition', destino: 'destination', diagonal: 'diagonal',
  diferentes: 'different', direita: 'right', elemento: 'element', esquerda: 'left', fim: 'rear',
  houveTroca: 'swapped', iguais: 'equal', indice: 'index', linha: 'row', linhaConcluida: 'rowDone',
  media: 'average', novoValor: 'newValue', origem: 'source', passada: 'pass', posicao: 'position',
  primeiroIndice: 'firstIndex', primeiroValor: 'firstValue', quadrada: 'square', resposta: 'answer',
  retorno: 'result', soma: 'sum', somaAnterior: 'previousSum', tamanho: 'size', tamanhoColSum: 'colSumSize',
  tamanhoRowSum: 'rowSumSize', tamanhoVetor: 'arraySize', tamanhos: 'sizes', texto: 'text', topo: 'top',
  total: 'total', totalElementos: 'totalElements', trocar: 'swap', ultimoIndice: 'lastIndex',
  ultimoValor: 'lastValue', valido: 'valid', valor: 'value', valorA: 'valueA', valorAnterior: 'previousValue',
  valorAtual: 'currentValue', valorBuscado: 'searchValue', valorEspelhado: 'mirroredValue', vazia: 'empty',
  vazio: 'empty',
  // estruturas dinâmicas
  saida: 'output', chave: 'key', removItem: 'removedItem', removedItem: 'removedItem', item: 'item', unico: 'single', auxiliar: 'helper', contador: 'counter', dado: 'data', proximo: 'next', inicio: 'head', novoNo: 'newNode', temp: 'temp', d: 'd',
  // alocação dinâmica
  a1: 'a1', n1: 'n1', n2: 'n2', n3: 'n3', idade: 'age', nome: 'name', curso: 'course', proximoNo: 'nextNode',
  // tabelas hash
  DELETADO: 'DELETED', abs: 'abs', capacidade: 'capacity', chave: 'key', entrada: 'entry', lista: 'list', originalIndice: 'originalIndex', original: 'original', removerEntrada: 'entryToRemove', retorno: 'result',
  // árvores
  'altura(esq)': 'height(left)', 'altura(dir)': 'height(right)', 'nova altura': 'new height', 'nó é NULL': 'node is NULL', 'valor < nó.valor': 'value < node.value', 'valor > nó.valor': 'value > node.value', 'altura AVL': 'AVL height', 'altura ABB': 'BST height', 'rotações': 'rotations', 'um filho ou nenhum': 'one or no child', 'temp é NULL': 'temp is NULL', 'nó.esquerdo': 'node.left',
  FB: 'BF', FatorDeBalanceamento: 'BalanceFactor', balance: 'balance', alt: 'h', nova: 'new', um: 'one',
  'No é NULO': 'Node is NULL', 'raiz é NULO': 'root is NULL', 'fila não está vazia': 'queue is not empty', 'pilha máxima (DFS)': 'max stack (DFS)', 'fila máxima (BFS)': 'max queue (BFS)', 'n = 0': 'n = 0',
  percurso: 'traversal', 'estrutura auxiliar': 'auxiliary structure', fila: 'queue', pilha: 'stack',
  'nós': 'nodes', altura: 'height', 'nó escolhido': 'chosen node', profundidade: 'depth', 'raiz = NULO': 'root = NULL', comparação: 'comparison', 'atual = NULO': 'current = NULL', 'dois filhos': 'two children', 'pai = NULO': 'parent = NULL',
  'nó v': 'node v', 'condição do ENQUANTO': 'WHILE condition', regra: 'rule',
  raiz: 'root', No: 'node', 'nó': 'node', pai: 'parent', suc: 'succ', paiSuc: 'succParent', filho: 'child', novo: 'newNode', x: 'x', y: 'y', T2: 'T2',
  // árvores B
  'irmão': 'sibling', z: 'z', c: 'c', "k'": "k'", t: 't', caminho: 'path', mediana: 'median', 'nós lidos': 'nodes read', 'divisões': 'splits', 'divisões da raiz': 'root splits', 'mínimo de chaves': 'minimum keys', 'máximo de chaves': 'maximum keys',
  'i < nó.numChaves e chave > nó.chaves[i]': 'i < node.numKeys and key > node.keys[i]', 'nó.chaves[i] = chave': 'node.keys[i] = key', 'nó é folha': 'node is a leaf', 'nó.numChaves > m − 1': 'node.numKeys > m − 1', 'caminho está vazia': 'path is empty',
  'k está em x': 'k is in x', 'x é folha': 'x is a leaf', 'y.numChaves ≥ t': 'y.numKeys ≥ t', 'z.numChaves ≥ t': 'z.numKeys ≥ t', 'c.numChaves = t − 1': 'c.numKeys = t − 1', 'irmão esquerdo ≥ t': 'left sibling ≥ t', 'irmão direito ≥ t': 'right sibling ≥ t', 'i > 0': 'i > 0', 'x é a raiz e x.numChaves = 0': 'x is the root and x.numKeys = 0', 'folhas no mesmo nível': 'leaves at the same level', 'c.numChaves < t − 1': 'c.numKeys < t − 1', 'raiz.numChaves = 0': 'root.numKeys = 0', 'y.numChaves ≥ t ou z.numChaves < t': 'y.numKeys ≥ t or z.numKeys < t',
  // ordenações
  minimo: 'min', 'comparações': 'comparisons', trocas: 'swaps', 'n(n−1)/2': 'n(n−1)/2', melhor: 'best', ordens: 'orders', tentativas: 'attempts', chance: 'chance',
  // vetores: rótulos dinâmicos (maior/menor)
  largest: 'largest', smallest: 'smallest', largestIndex: 'largestIndex', smallestIndex: 'smallestIndex',
  'comparações da passada': 'comparisons in the pass', 'comparações acumuladas': 'accumulated comparisons', 'vetor[i]': 'array[i]', 'vetor[i+1]': 'array[i+1]', 'ordens possíveis': 'possible orders', 'chance por tentativa': 'chance per attempt', 'tentativas esperadas': 'expected attempts', 'melhor caso': 'best case', 'n(n−1)': 'n(n−1)',
  'cópias': 'copies', meio: 'mid',
  nível: 'level', trechos: 'ranges', níveis: 'levels', intercalações: 'merges', intercalação: 'merge', 'comparações do nível': 'comparisons of the level', 'n · ⌈log₂ n⌉': 'n · ⌈log₂ n⌉',
  trecho: 'range', 'comparações do trecho': 'comparisons of the range', particionamento: 'partitioning', 'pares invertidos': 'reversed pairs', pivô: 'pivot',
  chamada: 'call', chamadas: 'calls', 'voltas desta': 'turns of this', voltas: 'turns', pares: 'pairs', pai: 'parent',
  'verificações': 'checks', embaralhamentos: 'shuffles',
  // recursão
  maiorResto: 'largestRest', invertido: 'reversed', pico: 'peak',
  // buscas
  valorProcurado: 'target', centro: 'mid', rodada: 'round', 'sequencial': 'sequential', 'binária': 'binary', 'pior caso binária': 'binary worst case', candidatos: 'candidates',
  // ordenações lineares
  max: 'max', numBuckets: 'numBuckets', bucketIndex: 'bucketIndex', pos: 'pos', maior: 'largest', digitoPos: 'digitPos', digitoAtual: 'currentDigit', digito: 'digit', num: 'num', index: 'index',
  // algoritmos gulosos
  moeda: 'coin', moedas: 'coins', solucao: 'solution', escolha: 'choice', falta: 'left', fim_atual: 'current_end', atividade: 'activity', espaco: 'space', fracao: 'fraction', utilidade: 'usefulness',
  // programação dinâmica
  v: 'v', V: 'V', w: 'w', W: 'W', tabela: 'table', sem: 'without', com: 'with', incluir: 'include', excluir: 'exclude', cand: 'cand', preco: 'price', peso: 'weight',
  // backtracking
  estado: 'state', col: 'col', l: 'l', T: 'T', N: 'N', Nmax: 'Nmax',
  // branch and bound
  melhorValor: 'bestValue', limite: 'bound', custo: 'cost', novoCusto: 'newCost', custoTotal: 'totalCost', melhorCusto: 'bestCost', visitados: 'visited', 'versão': 'version',
  'podas por peso': 'weight prunings', 'podas por limite': 'bound prunings', 'sem itens (i == n)': 'out of items (i == n)', 'rotas completas': 'complete routes',
  // ordenação parcial e mista (os nomes dos slides são os mesmos nos dois idiomas)
  minIndex: 'minIndex', key: 'key', expelled: 'expelled', smallest: 'smallest', left: 'left', right: 'right', heapSize: 'heapSize', low: 'low', high: 'high', pi: 'pi', pivot: 'pivot',
  lo: 'lo', hi: 'hi', mid: 'mid', depthLimit: 'depthLimit', pivotIndex: 'pivotIndex', CUTOFF: 'CUTOFF', 'deslocamentos': 'shifts', 'movimentações': 'moves',
  // fundamentos de grafos
  u: 'u', e: 'e', comp: 'comp',
  // representações de grafos
  v: 'v', x: 'x', a: 'a', b: 'b', w: 'w', V: 'V', E: 'E', R: 'R',
  // busca em largura
  Q: 'Q', alcance: 'reach',
  // busca em profundidade
  tempo: 'time', 'árvores': 'trees',
  // componentes conexas
  id: 'id', fica: 'keep', sai: 'drop',
  // bipartidos e ciclos
  bipartido: 'bipartite', ciclo: 'cycle',
};
