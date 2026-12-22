# Catálogo dos simuladores

O que cada módulo simula, operação por operação. O resumo está no [README](../README.md).

## Estruturas de Dados

### Vetores

- Tamanho e índices
- Acesso e alteração
- Percurso e exibição
- Somatório
- Média
- Maior elemento
- Menor elemento
- Busca sequencial
- Ordenação simples

### Matrizes

- Dimensões e índices
- Acesso aos elementos
- Alteração de valores
- Percurso com `for` tradicional
- Percurso com `for-each`
- Soma total
- Maior valor
- Média
- Soma por linha
- Soma por coluna
- Matriz identidade
- Transposição
- Verificação de matriz simétrica
- Matrizes irregulares (Jagged Arrays)

### Pilhas

- Criação da pilha estática
- Verificar se está cheia (`isFull`)
- Verificar se está vazia (`isEmpty`)
- Empilhar (`push`)
- Desempilhar (`pop`)
- Consultar o topo (`peek`)
- Tamanho da pilha (`size`)
- Mostrar elementos (`show`)

### Filas

- Criação da fila estática
- Verificar se está cheia (`isFull`)
- Verificar se está vazia (`isEmpty`)
- Inserir (`enqueue`)
- Remover (`dequeue`)
- Consultar o início (`peek`)
- Mostrar elementos (`show`)

### Listas

- Criação da lista estática
- Verificar se está cheia (`isFull`)
- Verificar se está vazia (`isEmpty`)
- Inserir em uma posição (`add`)
- Remover de uma posição (`remove`)
- Substituir um elemento (`set`)
- Consultar uma posição (`get`)
- Mostrar elementos (`show`)
- Tamanho da lista (`size`)

### Alocação Dinâmica

- Alocar memória (variável × objeto criado com `novo`)
- Referência nula (`null` e o erro de referência nula)
- Criar nós (classe `No` e seu construtor)
- Conectar nós (`setProximoNo`)
- Percorrer nós (variável auxiliar `atual`)
- Perder a referência (Garbage Collector)

Aula conceitual que prepara as estruturas dinâmicas: mostra que uma variável de objeto guarda apenas uma referência, e que uma estrutura encadeada é feita de nós ligados por essas referências. Os algoritmos de nós usam três valores editáveis (n1, n2 e n3).

### Pilhas Dinâmicas

- Criação da pilha dinâmica
- Verificar se está vazia (`isEmpty`)
- Empilhar (`push`)
- Desempilhar (`pop`)
- Consultar o topo (`peek`)
- Tamanho da pilha (`size`)
- Mostrar elementos (`display`)

Sem `isFull`: a pilha é encadeada por nós e cresce sob demanda, sem capacidade fixa.

### Filas Dinâmicas

- Criação da fila dinâmica
- Verificar se está vazia (`isEmpty`)
- Inserir (`enqueue`)
- Remover (`dequeue`)
- Consultar o início (`peek`)
- Tamanho da fila (`size`)
- Mostrar elementos (`show`)

Também sem `isFull`: a fila é encadeada por nós com ponteiros início e fim, sem capacidade fixa.

### Listas Dinâmicas

- Criação da lista dinâmica
- Verificar se está vazia (`isEmpty`)
- Inserir no início (`insertAtFront`)
- Inserir no final (`insertAtBack`)
- Inserir em uma posição (`insertAtPosition`)
- Remover do início (`removeAtFront`)
- Remover do final (`removeAtBack`)
- Remover um valor (`remove`)
- Procurar um valor (`find`)
- Mostrar elementos (`show`)

Sem `isFull`, `set` ou `get` por posição: a lista é encadeada por nós com ponteiros início e fim, e o acesso por posição sempre percorre a cadeia a partir do início.

### Listas Circulares

- Criação da lista circular
- Inserir no início (`inserirNoInicio`)
- Inserir no final (`inserirNoFim`)
- Excluir um nó (`deletarNo`)
- Mostrar elementos (`mostrar`)

Diferente das demais listas encadeadas, mantém apenas a referência início (sem fim): o último nó aponta de volta para início, fechando um ciclo. Por isso, inserir no início ou no final sempre percorre a lista inteira em busca do último nó, e mostrar usa um laço "faça...enquanto" (executa ao menos uma vez antes de comparar), já que não existe um ponteiro nulo natural para parar.

### Listas Duplamente Encadeadas

- Criação da lista duplamente encadeada
- Inserir no início (`inserirNoInicio`)
- Inserir no final (`inserirNoFim`)
- Remover um valor (`removerNo`)
- Mostrar elementos (`mostrar`)

Cada nó guarda uma referência para o próximo nó e outra para o anterior, permitindo navegação nos dois sentidos. Também mantém apenas início (sem fim), então inserir no final ainda percorre a lista; a vantagem do ponteiro anterior aparece em `removerNo`, que religa os vizinhos do nó removido sem precisar de uma referência auxiliar para "o nó de trás".

### Tabelas Hash

- Classe `EntradaChaveValor`
- Função hash (`funcaoHash`)
- Endereçamento aberto com sondagem linear: criar a tabela, `adicionar`, `buscar`, `remover` (marcando `DELETADO`) e `exibirTabela`
- Encadeamento separado: criar a tabela, `adicionar`, `buscar`, `remover` e `exibirTabela`

Todos os algoritmos são mostrados em pseudocódigo. Os dados são pares chave:valor (uma entrada pode ser marcada com `~` como já removida) e a capacidade da tabela é ajustável; clicar em uma entrada usa a chave dela como parâmetro.

### Árvore Binária de Busca

- Nó da árvore: a classe `No`, `CRIAR_NÓ` e a ligação como evento separado
- Anatomia: raiz, pai e filhos, folhas, arestas, subárvore, profundidade e altura
- Regra da ABB: a regra global e a árvore com erro da aula
- Inserir (`INSERIR`)
- Construir a árvore: inserções em sequência (exercício 1 da aula)
- Buscar (`BUSCAR`)
- Remover (`REMOVER`): folha, um filho e dois filhos (sucessor em ordem)

O pseudocódigo e os passos seguem os slides de teoria e de debug da aula: `INSERIR(45)` tem 20 passos, `BUSCAR(30)` 12, `REMOVER(10)` 29, `REMOVER(50)` 29 e `REMOVER(40)` 27. Os dados são os valores na ordem de inserção (inteiros de 0 a 999, até 12; iguais vão para a direita), e há atalhos para os exemplos da aula. Clicar em um nó usa o valor dele como parâmetro, e na remoção há botões para escolher uma folha, um nó com um filho ou com dois filhos.

### Percursos em Árvores Binárias

- Recursão: o fatorial de `n` (caso base, caso recursivo e a pilha de chamadas)
- Pré-ordem (`preorder`): raiz, esquerda, direita
- Em ordem (`inorder`): esquerda, raiz, direita (numa ABB, os valores saem em ordem crescente)
- Pós-ordem (`postorder`): esquerda, direita, raiz
- Em largura (`bfs`): nível por nível, com uma fila
- Comparação DFS × BFS: as quatro sequências na mesma árvore (exercício 1 da aula) e o custo de memória de cada uma

O pseudocódigo é o dos slides da aula (em PT-BR, com `NULO` no lugar de `NULL`) e cada passo é uma linha executada, com a pilha de chamadas dos percursos em profundidade, a fila do percurso em largura, o ponteiro `No`, o console com a saída e o selo de ordem de visita (1º, 2º...) sob cada nó. Os slides de debug mostram um quadro por chegada a um nó, então os passos do simulador (80 na árvore de 11 nós dos slides de pré-ordem) são um refinamento deles: todos os quadros dos slides aparecem, na mesma ordem, entre os passos. Os dados são os valores na ordem de inserção (inteiros de 0 a 999, até 15; iguais vão para a direita), e há atalhos para a árvore de cada percurso dos slides e para o exercício 1.

### Árvore AVL

- Altura e fator de balanceamento (`altura`, `fatorDeBalanceamento`): a árvore é AVL quando |FB| ≤ 1 em todos os nós
- Rotação simples à direita (`rotacaoDireita`) e à esquerda (`rotacaoEsquerda`), com a subárvore `T2` e a ordem em ordem inalterada
- Os quatro casos de desbalanceamento: LL, RR, LR e RL (rotação simples ou dupla)
- Inserir (`inserir`): recursivo, com altura, FB e rotação no caminho de volta
- Construir a árvore: inserções em sequência, comparando a altura com a de uma ABB comum
- Remover (`remover`): folha, um filho e dois filhos, com rebalanceamento em cada nível

O módulo junta as aulas 13 (conceito: FB, os casos e as rotações) e 14 (implementação: pseudocódigo e depuração). O pseudocódigo é o da aula 14 em PT-BR, e cada passo é uma linha executada, com a pilha de chamadas, as variáveis (`nó`, `y`, `x`, `T2`, `temp`), a altura guardada em cada nó e o FB já calculado. Os três exemplos depurados nos slides (`inserir(4)`, `inserir(12)` e `remover(80)`) têm as mesmas alturas e FB, na mesma ordem, e o simulador foi conferido contra o `ArvoreAVL.java` da aula em 1.520 inserções e remoções. Os dados são os valores na ordem de inserção (inteiros de 0 a 999, até 12, sem repetidos), montados com inserção AVL ou com ABB comum, e há atalhos para os exemplos e para os oito exercícios das aulas.

Onde as aulas se contradizem ou escorregam, o módulo corrige:

- **Sinal do fator de balanceamento.** A aula 13 define FB = hD − hE (positivo: rotação à esquerda); o código da aula 14 usa `altura(esquerdo) − altura(direito)` (positivo: rotação à direita). O módulo segue o código, então os exemplos da aula 13 aparecem com o sinal trocado. Nos slides 4, 5–12, 33–54 da aula 13 o sinal precisa ser invertido (ou a definição mudada) para as aulas combinarem.
- **`remover(80)` parte de uma árvore que não é AVL** (slide 66, aula 14): na raiz 50, a esquerda tem altura 2 e a direita, 0. O exemplo continua disponível, montado como ABB comum e avisado como "não é AVL". O atalho `remover(90)` é a versão corrigida: o mesmo exemplo com o 90 à direita do 80, que é AVL e também termina em LR.
- **Pseudocódigo.** `raiz ← ...` nos dois invólucros (os slides usam `=`), o `Fim se` que sobrava antes do `Senão` de `inserir`, o `Fim Se` e o `)` que faltavam em `remover` e os `Fim se` que faltavam em `altura` e `fatorDeBalanceamento`. Os slides chamam `menorValorNo` sem mostrá-la; o módulo traz o código do projeto Java.
- **Nomes dos casos.** A aula 13 fala em "Caso 1" e "Caso 2"; o módulo usa LL, RR, LR e RL, como o código da aula 14.
- **Árvore já desbalanceada.** Inserir numa ABB comum que já tinha |FB| = 2 pode chamar uma rotação sem o filho necessário (no Java, um erro de ponteiro nulo); o simulador mostra o aviso e segue.

### Árvore B

- Propriedades: ordem `m`, no máximo `m − 1` chaves e `m` filhos por nó, no mínimo `⌈m/2⌉ − 1` chaves (fora a raiz), filhos = chaves + 1, chaves em ordem e todas as folhas no mesmo nível, conferidos nó por nó
- Busca: em cada nó, a posição da chave (`posição`) decide o filho; cada nó lido é um acesso a disco
- Inserir (`inserir`): busca da folha, inserção ordenada, overflow, divisão na mediana, promoção ao pai, atualização dos ponteiros e raiz cheia
- Construir a árvore: as inserções em sequência, com as divisões, as da raiz, a altura final e a altura de uma ABB comum
- Remover (`remover`): Caso 1 (folha), 2a (predecessor), 2b (sucessor), 2c (fusão) e 3 (descer reforçando o filho com rotação ou fusão)

O pseudocódigo foi escrito a partir da descrição dos slides, que não trazem código, e cada passo é uma linha executada, com a pilha de chamadas (remoção) ou o caminho de pais (inserção), as fichas `nó`, `pai`, `irmão`, `x`, `y`, `z` e `c` sobre os nós e os nós de `m − 1` vagas desenhados como nos slides. Os dados são as chaves na ordem de inserção (inteiros de 0 a 999, até 16, sem repetidos) e a ordem `m` (3 a 7); há atalhos para os exemplos dos slides (inclusive a árvore de ordem 5 dos slides 7 a 19) e para três árvores que quebram uma regra. Os exemplos de inserção (12, 34 e 46) e de remoção (35, 10 em fusão e em rotação, 52, 68 e 85) terminam na árvore dos slides.

Onde a aula escorrega ou deixa em aberto, o módulo escolhe e avisa:

- **A mediana com número par de chaves.** Os slides 54 e 55 sobem a mediana de cima (`[10 27 46 52]` sobe o 46); as correções dos exercícios 2, 3 e 5 a 8 sobem a de baixo, o 4 usa a de cima e o 1 mistura as duas (sobe o 12 de `[3 5 12 18]` e o 18 de `[15 18 20 22]`). O módulo tem o parâmetro "Mediana" (superior, a da aula, é o padrão) (os exercícios da aula foram retirados da interface; com a inferior os exercícios 2, 3 e 5 a 8 reproduzem as correções); o exercício 1, com a superior, termina em `[12 20]` e não em `[12 18]`.
- **A descida preventiva da remoção só cabe com ordem par.** O slide 63 diz que a fusão de dois nós com `t − 1` chaves e a do pai tem `2t − 1` chaves, "a ocupação máxima": só é, se `m = 2t`. Com `m = 5` (t = 3) a fusão teria 5 chaves, uma a mais que o máximo 4, e a aula só remove com ordem 4. Com ordem par o simulador segue a aula; com ordem ímpar usa a variante "remover e consertar na volta" do slide 65 (a chave sai primeiro, e o nó que ficar abaixo do mínimo empresta do irmão ou se funde), com aviso no primeiro passo. A árvore final é válida, mas os passos não são os dos slides.
- **Slide 100 (Caso 2c)** para com o nó fundido `[31 85 87]`, sem tirar o 85 (o passo 4 do slide 95 manda continuar a remoção); o simulador termina em `[31 87]`.
- **Slide 7** desenha a folha `[13 14 15 18]` duas vezes; nos slides seguintes a folha do meio é `[21 22 23 24]`, que é a que o módulo usa.
- **"Nó interno" nas regras de ocupação** (slides 12 e 16): a regra de pelo menos `⌈m/2⌉ − 1` chaves vale para toda a árvore, folhas inclusas (os slides 67 e 70 a 78 tratam a folha assim); a contagem de filhos é que só vale para os nós internos.
- **Correção do exercício 6** (`ED2-Correcao-Exercicios-ArvoresB`): depois das três remoções do exercício 6 sobram dois slides repetidos do exercício 5 ("Removo o 15 / fusão" e "Removo o 25 / predecessor").
- **Pseudocódigo.** Não existe nos slides; é do módulo. O Caso 3 reforça o filho antes de descer mesmo que a chave não exista, como o slide 101 descreve; o simulador mostra isso e avisa no último passo.

## Algoritmos

### Recursão

- Soma de 1 até n: `soma(n) = n + soma(n − 1)`, com a pilha de chamadas crescendo até o caso base e se desfazendo na volta, a legenda de cada passo ("Insere na pilha", "Retorna 1", "Faz o 2 + 1 = 3") e a conta que a recursão monta (`5 + 4 + 3 + soma(2)`)
- Fatorial: `fatorial(n) = n × fatorial(n − 1)`, com o caso base `n < 1` do slide 39
- Maior elemento de um vetor: `maior(v, i)` olha o trecho `v[0..i]`, e cada chamada compara `v[i]` com o maior que recebeu (`maiorResto`)
- Inverter uma string: `inverter(texto)` inverte o texto sem o primeiro caractere e põe esse caractere no fim; cada frame guarda um pedaço menor do texto e o texto que volta aparece em células
- Iterativo × recursivo: a mesma soma com um laço, com um único frame na pilha, e a comparação com os `n` frames da versão recursiva
- Caso base inalcançável: `f(n)` chama `f(n + 1)` e a pilha estoura (`StackOverflowError`); com n ≤ 0 o caso base chega, e com n ≤ −8 a recursão está certa, mas funda demais para a pilha de 8 frames do simulador

O pseudocódigo da soma e do fatorial é o dos slides 31 e 39, em PT-BR, e a pilha dos slides 26 a 37 (`soma(5)`) aparece na mesma ordem: as 5 entradas, os 5 retornos e a pilha vazia. O maior elemento do vetor e a inversão da string não estão nos slides (são exemplos extras, diferentes dos exercícios 1 a 3 da aula); o laço e o caso base inalcançável vêm dos slides 3 a 8, 15, 40 e 45. A soma e o laço usam n de 1 a 8, o fatorial de 0 a 8, o vetor de 2 a 8 números e a palavra de 1 a 8 caracteres.

### Buscas

- Busca sequencial: `buscaSequencial` percorre o vetor da primeira à última posição (slides 6 a 16), com o cartão `vetor[i] = valorProcurado`, o contador de comparações e o valor ausente (devolve -1)
- Sequencial em vetor ordenado: o teste `vetor[i] > valorProcurado` encerra a busca assim que passa do valor (slides 21 a 30, procurar o 65); as posições que sobram nem são examinadas
- Busca binária iterativa: `inicio`, `centro` e `fim` sobre as células, o trecho candidato que encolhe pela metade (`[5..9]`, 5 candidatos) e os três testes do slide 37, um passo por linha, inclusive o terceiro `SE`, que roda mesmo depois do segundo
- Busca binária recursiva: a mesma busca com a pilha de chamadas (`buscaBinariaRecursiva(5, 9)`), uma chamada por metade examinada, e o valor voltando de chamada em chamada
- Sequencial × binária: a sequencial, a otimizada e a binária em paralelo, uma posição examinada por rodada (6 × 6 × 3 para o 56 e 10 × 8 × 4 para o 73, como nos slides 34 e 36)
- Melhor, médio e pior caso: as comparações de cada valor do vetor em barras (sequencial de 1 a n, binária até ⌊log₂ n⌋ + 1), o valor ausente e a média, que fecha em (n + 1) / 2 para a sequencial
- Crescimento do custo: para um n de 1 a 1.000.000.000, quantos candidatos sobram a cada comparação (n, n/2, n/4...), a binária zerando em ⌊log₂ n⌋ + 1 passos e a sequencial ainda com quase todos

O pseudocódigo é o dos slides 16, 22, 37 e 39, em PT-BR (`vetor` no lugar de `array`). A aula não traz uma execução passo a passo, então cada passo é uma linha do código, como num depurador; os números dos slides conferem: a binária faz 3 comparações para o 56 (centros 4, 7 e 5) e 4 para o 73 (centros 4, 7, 5 e 6), a sequencial ordenada faz 6 e 8, e o 62 do slide 14 está no índice 6, depois de 7 comparações. Cada posição examinada conta uma comparação, como na aula (a otimizada e a binária ainda fazem testes a mais por posição, só que constantes). Os vetores vão de 2 a 16 números, a busca binária e a otimizada ordenam o que for digitado, e o tamanho do último simulador vai de 1 a 1.000.000.000.

Onde a aula escorrega, o módulo corrige: o slide 39 tem um `fim-se` a mais no fim da função (o código fica com um só `FIM SE`); o slide 42 escreve `esq − dir` (o trecho é `fim − inicio`); o slide 21 fala em "retorna falso", mas o código devolve -1; e as complexidades dos slides 41 a 43 vêm escritas como `O(n) = log(n)`, que o módulo escreve como `O(log n)`.

### Shotgun Sort

- `isOrdenado`: compara pares vizinhos e para no primeiro fora de ordem
- Shotgun Sort: enquanto não estiver ordenado, embaralha e tenta de novo, com contadores de verificações e embaralhamentos
- Por que é o pior algoritmo: ordens possíveis, chance de acertar, tentativas esperadas (n!) e uma tabela comparando com o Selection Sort

O pseudocódigo segue o da aula, em base 0 (o laço de `isOrdenado` termina em `vetor.length - 2`; na aula, o último par sairia do vetor). Os dados são de 2 a 8 números e o simulador para em 100 tentativas, já que o algoritmo não tem limite. Dá para sortear outra execução com a mesma entrada ou usar um vetor já ordenado e ver o melhor caso (O(n)).

### Selection Sort

- Encontrar o menor: a varredura do sub-vetor, com posição inicial ajustável (clique em uma célula para escolher)
- Selection Sort: execução completa, com os marcadores `i`, `j` e `min`, o resultado de cada comparação e os contadores de comparações e trocas
- Complexidade de tempo: comparações por passada, o total `n(n−1)/2` e as trocas
- Adaptabilidade: o mesmo algoritmo em três vetores (já ordenado, ordem inversa e o seu), com contadores idênticos
- Estabilidade: valores repetidos marcados com letras, mostrando a troca que inverte a ordem relativa deles

O pseudocódigo segue o da aula (`para i ← 0 até tamanho - 1`, com a troca executada em todas as passadas). Os dados são de 2 a 10 números; há geração aleatória e, na estabilidade, um gerador de vetores com repetidos em que a inversão realmente acontece.

### Bubble Sort

- Uma varredura: compara pares vizinhos e leva o maior valor do trecho para o fim, com a última posição ajustável (clique em uma célula para escolher)
- Bubble Sort: execução completa, com os marcadores `i`, `j−1` e `j`, o resultado de cada comparação e os contadores de comparações e trocas
- Versão otimizada: a varredura encolhe a cada passada (n(n−1)/2 comparações)
- Complexidade de tempo: comparações e trocas por passada e o total `n(n−1)`
- Adaptabilidade: o mesmo algoritmo em três vetores, com as mesmas comparações e trocas diferentes
- Estabilidade: valores repetidos marcados com letras, mostrando o encontro de dois iguais, que não trocam

O pseudocódigo segue o da aula (`para i ← 0 até n - 1`, `para j ← 1 até n - 1`). Na versão otimizada o laço de `j` vai até `n - 1 - i` (o slide escreve `n - i`, que em base 0 sairia do vetor). Os dados são de 2 a 10 números.

### Insertion Sort

- Inserir um elemento: o laço interno sozinho, com a posição `i` ajustável (clique em uma célula para escolher) e o sub-vetor à esquerda já ordenado
- Insertion Sort: execução completa, com os marcadores `i`, `j−1` e `j`, o resultado de cada comparação e os contadores
- Complexidade de tempo: comparações e trocas por passada, do melhor caso (`n − 1`) ao pior (`n(n−1)/2`)
- Adaptabilidade: o mesmo algoritmo em três vetores, com contadores bem diferentes
- Estabilidade: valores repetidos marcados com letras, mostrando onde cada elemento para ao encontrar um igual

O pseudocódigo segue o da aula (`enquanto j > 0 e vetor[j - 1] > vetor[j]`). Os dados são de 2 a 10 números.

### Merge Sort

- Dividir o vetor: os trechos de cada nível da recursão, de cima para baixo, até sobrarem trechos de um elemento
- Intercalar duas metades: o `intercala` sozinho, com a posição `meio` ajustável (clique em uma célula para escolher), o vetor auxiliar `B` (a 1ª metade copiada em ordem e a 2ª invertida) e os índices `i`, `j` e `k`
- Merge Sort: execução completa, com a pilha de chamadas, as variáveis de cada chamada, o vetor auxiliar e os contadores de comparações e cópias
- Complexidade de tempo: as comparações de cada nível da recursão e o total, até `n · ⌈log₂ n⌉`
- Adaptabilidade: o mesmo algoritmo em três vetores, com comparações e cópias idênticas
- Estabilidade: valores repetidos marcados com letras, mostrando cada encontro de iguais no teste `B[i] ≤ B[j]` e o caso em que a cópia invertida da 2ª metade inverte dois iguais

O pseudocódigo é o dos slides 40 e 41 (`mergeSort` e `intercala`) e o passo a passo segue o debug da aula (slides 42 a 109, com o vetor `97, 81, 56, 64, 43, 39, 72`, que é o vetor inicial): os 65 passos dos slides aparecem, na mesma ordem e na chamada certa, entre os 201 do simulador, que também percorre o que o deck omite (como `intercala(2, 2, 3)`) e vai até o fim. Nos slides 106 a 108 o teste `B[i] ≤ B[j]` aparece como falso com `i = j` (97 ≤ 97); como no slide 71, o teste é verdadeiro, e o simulador segue o código. O `intercala` da aula não é estável em todos os vetores: quando a 1ª metade acaba antes, `i` passa a apontar o último valor da 2ª metade (copiada invertida) e, se ele for igual aos que restam ali, sai antes deles; o botão "Ver o caso que inverte" gera um vetor assim. Os dados são de 2 a 10 números.

### Quick Sort

- Particionar: a função `particionar` sozinha, com o início e o fim do trecho ajustáveis (clique em uma célula para escolher o pivô), os marcadores `i` e `j` e a variável `aux`
- Quicksort: execução completa, com a pilha de chamadas, `inicio`, `fim`, `meio`, `i` e `j`, o resultado de cada comparação com o pivô e os contadores
- Complexidade de tempo: comparações e trocas de cada particionamento, com o pior caso (vetor ordenado) e o melhor (pivôs na mediana) calculados para os mesmos valores
- Adaptabilidade: o mesmo algoritmo em quatro vetores (pivôs na mediana, já ordenado, ordem inversa e o seu), com custos bem diferentes
- Estabilidade: valores repetidos marcados com letras, mostrando qual particionamento inverte dois iguais

O pseudocódigo é o dos slides 52 e 53 (o pivô é `vetor[inicio]`) e o vetor inicial é o do debug da aula (slides 55 a 200, `12, 1, 100, 10, 97, 53, 46, 82`): 121 dos 123 passos de linhas executadas dos slides aparecem na mesma ordem (`FIM SE`, `SENÃO` e `FIM ENQUANTO` não são passos, como nos outros módulos), e o simulador segue até o fim da recursão, que o deck não percorre. Os dados são de 2 a 10 números.

### Heap Sort

- O heap binário: o vetor visto como árvore binária completa (pai em `(i − 1) / 2`, filhos em `2i + 1` e `2i + 2`), com a conferência da regra do max-heap nó por nó; clicar em uma célula mostra o pai e os filhos dela
- ArrumaHeap: a função sozinha, com o início e o fim do trecho ajustáveis (clique em uma célula para escolher o nó), os marcadores `raiz`, `filho` e `trocar` e o heap na árvore
- CriaHeap: o heap criado do último pai até a raiz
- Heapsort: execução completa, com a pilha de chamadas, as variáveis de cada chamada, o heap na árvore (o que já foi ordenado sai da árvore) e os contadores de comparações e trocas
- Complexidade de tempo: as voltas do laço de cada `ArrumaHeap` (no máximo `⌊log₂ n⌋`) e o total, da ordem de `n · log₂ n`
- Adaptabilidade: o mesmo algoritmo em quatro vetores (já ordenado, quase ordenado, ordem inversa e o seu), com custos parecidos
- Estabilidade: valores repetidos marcados com letras, mostrando a troca da raiz com o último elemento e os `ArrumaHeap` que invertem dois iguais

O pseudocódigo é o dos slides 87 a 90 (`heapsort`, `CriaHeap`, `ArrumaHeap` e `swap`) e o vetor inicial é o do debug da aula (slides 92 a 199, `6, 5, 3, 1, 8, 7, 2, 4`): 99 dos 103 pontos de parada dos slides aparecem na mesma ordem e com os mesmos marcadores, entre os 272 passos do simulador, que também percorre o que o deck abrevia (a partir do slide 167 o deck pula o interior de `ArrumaHeap`). Os outros 4 (slides 111, 126, 140 e 160, `inicio ← inicio - 1`) mostram a seta `inicio` ainda no valor antigo; o simulador mostra o valor já atualizado, como em todos os outros passos. Os slides 104, 167 e 168 destacam `Fim` onde o código executa `swap` e `ArrumaHeap`. Os dados são de 3 a 15 números (um heap de até quatro níveis); há também os vetores dos slides 19 a 84 (`9, 8, 6, 12, 4, 3, 7`) e do slide 9 (o max-heap `100, 19, 36, 17, 3, 25, 1, 2, 7`) nos botões de exemplo.

### Bucket Sort

- Bucket Sort: o algoritmo da aula passo a passo (slides 8 a 145): o maior valor, os buckets criados um a um (nulos, depois listas vazias), a fórmula `bucketIndex = piso((A[i] × numBuckets) / (max + 1))` com a conta de cada valor (`(60 × 10) / (200 + 1) = 600 / 201 = 2,98 → 2`), a ordenação de cada bucket e a recombinação em `A`; o número de buckets (2 a 12) é ajustável
- Melhor e pior caso: três vetores do mesmo tamanho (um valor por bucket, o seu e todos apertados no bucket 0) com o tamanho de cada bucket em barras e as comparações do Insertion Sort: de `O(n + k)` a `O(n²)`
- Adaptabilidade: o mesmo algoritmo em quatro vetores (já ordenado, quase ordenado, ordem inversa e o seu); distribuir e juntar custam o mesmo e só o Insertion Sort dos buckets muda o total
- Estabilidade: valores repetidos com letras; o algoritmo que ordena os buckets decide (Insertion Sort estável, Selection Sort instável) e "Gerar exemplo" monta um vetor em que o Selection Sort inverte dois iguais

O pseudocódigo é o do slide 8 (linhas 01 a 27, com o recuo e o `end` finais da aula) e o vetor inicial, o dos slides 9 a 145 (`60, 32, 20, 2, 100, 120, 200, 40, 86, 95`, 10 buckets). O simulador aceita só inteiros de 0 a 999, porque a fórmula usa `max + 1` e não admite negativos.

### Counting Sort

- Counting Sort: o algoritmo dos slides 9 a 99, com `encontrarMaior` passo a passo, o vetor `count` (de 0 até o maior valor) incrementado por `count[A[i]]`, e a reescrita de `A` com o `ENQUANTO count[i] > 0` (o slide 100, com contagens maiores que 1, é o exemplo "Repetidos")
- Versão estável: a soma acumulada de `count` ("adicione os valores da frequência dos anteriores", slide 8), o vetor `saida` montado de trás para a frente e a cópia de volta, com letras nos repetidos (slide 106: o Counting Sort é estável)
- Complexidade de tempo: o mesmo n com o maior valor multiplicado por 10 e por 100, em barras por fase (achar o maior, criar, contar, varrer e escrever): `O(n + maior)` e a desvantagem do slide 104 (um `count` enorme)
- Adaptabilidade: o mesmo custo nos quatro vetores (slide 105)

O pseudocódigo é o do slide 9 (linhas 01 a 16) e o vetor inicial, o dos slides 10 a 99 (`9, 8, 6, 10, 4, 3, 7`). O `return 0` do slide vira `FIM`, e os valores vão de 0 a 50 (uma célula de `count` por valor).

### Radix Sort

- Radix Sort com buckets: o algoritmo do slide 9 sobre `279, 230, 20, 692, 378, 895, 534` (slides 9 a 122): em cada passada, o dígito em destaque em cada número, os 10 buckets e a recombinação
- Radix Sort com Counting Sort: a mesma ideia, com a passada de dígito sendo um Counting Sort estável (o código de exemplo `RadixSort_Count`, vetor `170, 45, 75, 90, 802, 24, 2, 66`): `count` de 10 posições, soma acumulada e saída de trás para a frente
- LSD × MSD: as duas formas de ler os dígitos, passada por passada (slide 8: de 1 a 10, o LSD dá `1 2 … 10` e o MSD, `1 10 2 … 9`)
- Complexidade de tempo: `O(k · n)`, uma barra por passada, e a comparação com o Counting Sort simples quando o maior valor tem 6 e 9 dígitos
- Adaptabilidade: as `k` passadas acontecem em qualquer ordem inicial (slide 125)
- Estabilidade: a passada com fila (a da aula) contra uma passada com pilha, que inverte os iguais e deixa o vetor fora de ordem: o LSD só funciona porque cada passada é estável (slide 126)

O pseudocódigo é o do slide 9 (linhas 01 a 24), com `digitoPos ← 1` e `ENQUANTO maior / digitoPos > 0` no lugar do `PARA ... ATÉ maior / digitoPos > 0` do slide (uma condição escrita como limite de PARA), que é o laço do código de exemplo. `getMax` vem do código de exemplo. Os valores vão de 0 a 9999.

### Ordenação Parcial

- Seleção parcial: o Selection Sort do slide 27 com `k` passadas (o vetor dos slides 14 a 26, `64 25 12 22 11`, k = 3): a barra marca o limite dos k primeiros e só eles são ordenados; há uma troca por passada, inclusive a do menor com ele mesmo ("Já está ordenado!", slide 17)
- Inserção parcial: o Insertion Sort dos k primeiros e a varredura do resto (slides 40 e 41, `9 8 6 12 4 16`, k = 4): `x` contra `A[k - 1]`, o `expelled` que dá lugar ao valor que entra no bloco e volta para a posição de onde `x` saiu
- Heapsort parcial: o min-heap (vetor e árvore) e as k extrações do slides 72 e 73 (`9 8 6 12 4 3 7`, k = 3), com `buildMinHeap`, `minHeapify` recursivo e `trocar` na pilha de chamadas; os k menores ficam nas k últimas posições, em ordem decrescente da esquerda para a direita
- Quicksort parcial: o código dos slides 104 e 105 (pivô no último valor), com a pilha de chamadas: a chamada à direita só acontece se `pi + 1 < k`, e se `pi ≥ k` o lado direito é abandonado (`57 70 97 38 63 21 85 68 76`, k = 4, o primeiro particionamento leva o pivô 76 à posição 6)
- Comparando por k: os quatro métodos em vetores aleatórios (n de 10 a 200, padrão 100, média de 12 vetores) para k = 1, 2, 5, 10, 15, 25, 50, 75 e n, em barras de operações (comparações + movimentações): a inserção parcial para k pequeno e o Quicksort parcial para k grande (slides 106 e 107)

Os dados são de 3 a 12 números e o k vai de 1 até o tamanho (o exercício do slide 133 pede os 5 menores de 10 números). Onde a aula escorrega, o simulador segue o código dos slides 27, 40, 41, 72, 73, 104 e 105:

- o código do slide 27 numera 10 e depois 12 (pula o 11): a numeração aqui é corrida;
- o desenho do heap dos slides 45 a 61 monta o min-heap comparando cada pai com o filho da esquerda e depois com o da direita (de `9 8 6 12 4 3 7` sai `3 8 4 12 9 6 7`); o `buildMinHeap` do slide 72 e o `minHeapify` do slide 73 dão `3 4 6 12 8 9 7`, outro min-heap válido. Os dois deixam os mesmos três menores no fim (`6 4 3`), mas os vetores dos slides 63 a 71 saem do heap do desenho, e não aparecem nos passos;
- o Quicksort parcial dos slides 77 a 103 escolhe o primeiro valor como pivô e move cada menor para antes dele sem trocar a ordem dos outros, e o código dos slides 104 e 105 usa o último valor e a partição de Lomuto, que é o que o simulador executa. Os 4 menores são os mesmos (`21 38 57 63`, slide 103);
- a inserção parcial dos slides 31 a 39 mostra trocas de vizinhos (`vetor[0] > vetor[1]`), e o código dos slides 40 e 41 desloca os valores com `key`: o resultado é o mesmo (`4 6 8 9 12 16`);
- o slide 28 diz que o tempo é "linear no tamanho de k", o que vale para as trocas (há k); as comparações são cerca de n · k;
- os slides 43 e 44 falam em `A[1]` e `A[n]` (índices a partir de 1) e o código usa `A[0]` e `A[n - 1]`;
- o `partialQuickSort` tem a chamada da esquerda nos dois ramos do `SE pi ≥ k` (nada muda entre eles), e o `k` é uma posição absoluta do vetor, não uma contagem.

### Ordenação Mista

- Quick + Insertion: o Quick Sort que entrega ao Insertion Sort os trechos de até `CUTOFF` elementos (slides 113 a 116): `partition` (com ou sem mediana-de-três), o lado menor por recursão e o maior no laço, a pilha de chamadas, e os trechos do Insertion Sort e os pivôs em verde
- Merge + Insertion: o Merge Sort que divide até sobrarem `CUTOFF` elementos, ordena cada trecho com o Insertion Sort e depois intercala com um `merge` estável (slides 117 a 119), com `lo`, `mid` e `hi` sobre o vetor e a barra entre as duas metades
- Introsort: o pseudocódigo do slide 127, com o `depthLimit = 2 · ⌊log₂ n⌋`, o resgate do Heap Sort quando ele chega a 0 e o Insertion Sort nos trechos pequenos; o botão "Já ordenado, sem mediana" mostra o resgate, e o `depthLimit` pode ser trocado por um valor menor
- Adaptabilidade: os três híbridos em quatro vetores (ordenado, quase ordenado, invertido e o seu), com o custo em barras: o Merge + Insertion muda pouco, o Quick + Insertion depende dos pivôs e o Introsort contorna o pior caso com o Heap Sort (slides 116, 119 e 129)
- Estabilidade: valores repetidos com letras, rodando os três; só o Merge + Insertion preserva a ordem, e "Gerar exemplo" monta um vetor em que o Quick + Insertion e o Introsort a invertem

Os dados são de 4 a 24 números, com `CUTOFF` de 1 a 12 (os slides sugerem de 8 a 24; aqui o padrão é 4 porque os vetores são pequenos), a mediana-de-três ligada ou desligada e o `depthLimit`. As funções auxiliares (`partition`, `heapSortRange`, `insertionSortRange` e `merge`, slide 128) são um passo só cada; o interior delas está nos módulos de Quick Sort, Heap Sort, Insertion Sort e Merge Sort. Os slides só trazem o código do Introsort (slide 127): o do Quick + Insertion e o do Merge + Insertion foram escritos nesse molde, a partir das ideias dos slides 113 a 119.

Sobre os slides e o código de exemplo:

- o `IntroSort.java` de `sourcecode/` tem um erro no `heapSort(begin, end)`: `heapN = end - begin` deixa o último elemento do trecho fora do heap (deveria ser `end - begin + 1`), e o `heapSort(1, 2, 3, 10)` devolve `1 2 10 3`. Em 2.000 vetores aleatórios de 18 a 77 valores, o `heapSort` do trecho inteiro, que é o que o resgate faz quando o `depthLimit` chega a 0, ordenou errado 59; o caminho normal (`sortData`) saiu certo em todos, porque o resgate quase nunca acontece com dados aleatórios (o programa de exemplo ordena 50.000 aleatórios). O `IntrosortDemo.java` (`heapSortRange` com um vetor temporário) e o pseudocódigo do slide 127 estão certos;
- os slides sugerem `CUTOFF` de 8 a 32 (slide 112), 16 (slide 115) e 8 a 24 (slides 124 e 128), e o `IntroSort.java` usa `end - begin > 16`, ou seja, trechos de até 17 elementos vão para o Insertion Sort, contra 16 no `IntrosortDemo.java`;
- o slide 119 diz que o Merge Sort é estável "se implementado corretamente", o que o `merge` daqui é (empates saem pela esquerda); o `Intercala` do módulo de Merge Sort, que copia a segunda metade invertida, não é (veja a nota no catálogo do Merge Sort).

### Algoritmos Gulosos

- A escolha gulosa: o troco de 37 centavos com as pilhas de moedas e a pergunta "Conseguimos usar esta moeda?" (slides 15 a 23), sobre o pseudocódigo genérico do slide 10 (`melhor_opcao` é a maior moeda ainda não descartada, `viável` é caber no que falta e a solução está completa quando não falta nada)
- Troco guloso: o `TrocoGuloso` do slide 24 linha a linha, com o vetor `moedas`, a seta `moeda`, o `valor` e a `solucao`, como a execução de 91 centavos dos slides 25 a 53, e o contador de testes do `ENQUANTO`
- Quando o guloso falha: o guloso e o ótimo (programação dinâmica) lado a lado, como o `{1, 3, 4}` com troco de 6 do slide 54; também o caso em que o guloso trava sem a moeda de 1 (`{3, 5}` e 9)
- Sistemas de moedas: guloso × ótimo para cada valor de 1 até a soma das duas maiores moedas, onde aparece o menor contraexemplo, se houver (Kozen e Zaks, 1994)
- Seleção de atividades: o `SelecaoAtividades` do slide 66 linha a linha, com os cartões da memória, a `Solução`, `fim_atual` e a linha do tempo, como a execução dos slides 67 a 88
- Por que terminar mais cedo?: o critério da aula contra "começa mais cedo" e "mais curta", em paralelo, e o máximo possível (testando todos os subconjuntos)
- Mochila fracionária: o exercício 3 (slide 95), pela razão valor/peso, levando parte do último item
- Mochila 0/1: o mesmo critério sem fracionar, comparado no fim com a melhor mochila possível

Os dados são separados por simulador: as moedas (1 a 8, de 1 a 100 centavos) e o troco (1 a 500, com no máximo 40 moedas no resultado), as atividades (2 a 8, `nome(início, fim)` com horários de 0 a 24) e os itens (2 a 7, nome, peso e utilidade) com a capacidade da mochila. Os slides não trazem código para a mochila: o pseudocódigo é do módulo, no estilo dos outros dois.

Sobre os slides:

- o slide 53 destaca o `fim` depois da saída do `PARA`; quem roda ali é o `retorne solucao`, que o simulador mostra;
- o slide 69 já mostra a lista ordenada no passo do `solucao ← {primeira atividade}`, sem passar pela linha `ordenar atividades por tempo de término`; o simulador mostra a ordenação como um passo;
- os slides 15 a 23 dizem "0,37 centavos de troco"; são 37 centavos (ou R$ 0,37);
- a execução do troco (slides 25 a 53) não para no `fim-enquanto` e a das atividades (slides 67 a 88) para no `fim-se` de cada volta e no `fim-para`; o simulador segue o estilo de cada uma;
- a complexidade do troco no slide 55, O(n · m) com n = valor, é um limite seguro; a contagem exata de testes do `ENQUANTO` é k + m (k = moedas do troco), que o simulador mostra.

### Programação Dinâmica

Fibonacci
- Sem PD: `fib(n)` (Parte 1, slide 6) com a árvore de chamadas crescendo na ordem das chamadas, a pilha e, na memória, o valor de cada `fib(k)` já calculado; os nós iguais à chamada atual que já retornaram ficam marcados
- Top-down: `fib_memo(n, tabela)` (slide 13) linha a linha, como a execução de `fib_memo(3)` dos slides 14 a 36, com a tabela, a pilha e a árvore (as consultas que acham a resposta pronta ficam roxas)
- Bottom-up: `fib_bottom(n)` (slide 40), como a execução dos slides 41 a 48, com as fichas `i-2`, `i-1` e `i`

Caminhos em uma grade
- Sem PD: `caminhos(i, j)` (slide 56), como a execução de `caminhos(1, 1)` dos slides 59 a 66, com a árvore e a matriz com o número de caminhos de cada posição já calculada
- Com PD: `caminhosDP(m, n)` (slides 67 e 68), como a execução de `caminhosDP(2, 2)` dos slides 69 a 83; inclui a grade 5x4 dos exercícios

Troco com moedas (de quantas maneiras formar V)
- Sem PD: `maneiras_rec` (slide 89), como a execução com as moedas {1, 2} e V = 3 dos slides 92 a 102, que o simulador continua até o fim (15 chamadas)
- Top-down: `maneiras_topdown` (slide 105) com a tabela `memo[i][v]`
- Bottom-up: `maneiras_bottomup` (slide 107), como a execução dos slides 109 a 126; inclui {1, 2, 5} com V = 30 dos exercícios

Corte de hastes (arquivo do corte de hastes)
- Sem PD: `cutRod` (slides 9 e 11), com a árvore de chamadas da barra de 4
- Bottom-up 1D: `cutRodDP` (slide 13), como a execução com os preços 2, 5, 7 e 8 dos slides 16 a 51, com as contas de `max` de cada passo
- Top-down: `cutRodTopDown` e `solve` (slide 52), com `memo[0..n]`

Mochila 0/1 (arquivo da mochila)
- Sem PD: `knap(i, W)` (slides 17 e 18), com a árvore de chamadas de `knap(3, 4)` do slide 21
- Bottom-up 2D: `knapDP` (slide 28), como a execução com os itens (1, 1), (3, 4), (4, 5) e W = 4 dos slides 29 a 123
- Bottom-up 1D: `knapDP1D` (slide 125), com as posições já atualizadas em cada volta

Cada simulador tem os seus dados: n (Fibonacci, até 7 sem PD, 15 no top-down e 20 no bottom-up), a grade m x n, as moedas (1 a 4, de 1 a 10) e V, os preços (1 a 8; até 5 sem PD) e os itens (até 4 ou 5, peso de 1 a 10 e valor de 1 a 50) com W. As versões sem PD limitam o número de chamadas para a árvore caber. Os pseudocódigos seguem os slides, com as palavras-chave em maiúsculas e ← na atribuição; os blocos que os slides não fecham (o Fibonacci sem PD e o top-down do troco) ganharam `FIM SE` e `FIM`.

Sobre os slides e o código de exemplo:

- cada execução passo a passo tem o seu estilo, e o simulador segue cada uma: na de `fib_memo` e na de `caminhos` a chamada aparece na linha que a faz e não há passo de entrada nas chamadas internas; a de `fib_bottom` mostra a saída do `para` e o `fim-para`; a de `caminhosDP` resume cada laço de inicialização num passo; a de `cutRodDP` não mostra a saída dos laços; a de `knapDP` preenche a linha 0 num passo só e termina cada célula nos `fim-se` (ou `fim-se` e `fim-para`). Os simuladores sem execução nos slides seguem o estilo do mesmo problema. Todos começam com o passo da chamada inicial, que as execuções de `fib_bottom`, `caminhos` e `maneiras_bottomup` não têm;
- a execução de `fib_bottom(3)` termina no `fim-para` (slide 48) sem o `retornar tabela[n]`; o simulador mostra o retorno;
- a execução de `caminhosDP(2, 2)` mostra a saída do laço de j na linha 1 (slide 77), mas passa de `dp[2][2]` (slide 82) direto ao `retornar` (slide 83), sem as saídas dos dois laços; o simulador mostra as duas;
- o teste `se tabela[n] != 0` do `fib_memo` não distingue fib(0) = 0 de "ainda não calculado", então fib(0) é refeito a cada chamada (é um caso base, então o custo é pequeno); a explicação do passo comenta isso;
- o slide 102 diz que faltam "+ 12 vezes de chamadas" depois de `maneiras_rec(moedas, 1, 1)`; a execução inteira tem 15 chamadas, ou seja, 12 depois das 3 primeiras;
- o slide 123 do arquivo da mochila escreve `tabelal[4][4] = 5`; a resposta é `tabela[3][4] = 5` (n = 3 itens);
- o slide 17 do Fibonacci escreve `fib_nemo(3, tabela)` no balão da chamada inicial.

### Backtracking

A ideia do backtracking
- Labirinto: o pseudocódigo genérico do slide 7 (`BACKTRACK(estado)`) com o robô do slide 2: o estado é a casa e o caminho percorrido, as escolhas são as quatro direções (→, ↓, ←, ↑) e uma escolha é válida se a casa é livre e não está no caminho; aplicar é andar e desfazer é voltar. Mostra os becos sem saída e continua depois da primeira saída (o labirinto da aula tem 2 caminhos)

N-Rainhas
- Todas as soluções: `RAINHAS(linha)` do slide 28, com o tabuleiro (as rainhas que atacam e as casas entre elas), a árvore de busca no formato dos slides 12 a 27 (uma casa por coluna, ✕ nos conflitos) e a pilha
- Primeira solução: o `resolver(linha)` e o `seguro(l, c)` do código de exemplo (`NRainhas.java`) em pseudocódigo, com um passo por laço de `seguro` e as casas que ele varre; para N = 4, as rainhas entram e saem na ordem dos slides 12 a 27
- Contagem das soluções: o exercício (contar todas as soluções, N = 8), de N = 1 até o N escolhido (até 10), com as chamadas, os testes de SEGURO, N! e Nᴺ (a força bruta) e a primeira solução de cada N

Subset-Sum
- Subset-Sum: `subsetSum(i, soma)` do slide 37, com os itens dos aventureiros (slides 31 e 32), a árvore pega/não pega e a poda `soma > T`; com os pesos {3, 4, 5, 7, 12} e T = 12 são 49 chamadas e as soluções {3, 4, 5}, {5, 7} e {12}
- Mais podas e ordem de exploração (nosso): as perguntas 5 e 6 do slide 6 na mesma busca, com os itens em ordem decrescente e a poda `soma + resto[i] < T`; o exemplo da aula cai para 17 chamadas, e os 10 itens do exercício cabem, com um T possível (60) e um impossível (65)

Os dados são separados por simulador: o labirinto (2 a 7 linhas e colunas, até 80 chamadas), o N (até 5 em todas as soluções, até 7 na primeira solução, com até 200 chamadas de `seguro`, e até 10 na contagem) e os pesos (até 6, de 1 a 30, na versão da aula, e até 10, de 1 a 50, com mais podas; até 90 chamadas) com o alvo T. Os pseudocódigos seguem os slides, com as palavras-chave em maiúsculas e ← na atribuição.

Sobre os slides e o código de exemplo:

- a aula não tem execução linha a linha; o simulador segue o estilo dos módulos de Recursão e de Programação Dinâmica (ver `steps.js`);
- o slide 20 marca a coluna 1 da linha 2 como "Conflito" ao remover a rainha de (2, 1); a coluna não conflita: a rainha foi colocada ali e removida porque a linha 3 não teve posição segura. O simulador mostra a rainha removida, e não um ✕;
- no `SubsetSum.java`, o comentário do `return` depois de imprimir diz "se quiser só uma; retire para listar todas", mas o código já lista todas: o `return` só encerra aquele ramo. Para parar na primeira, o método precisaria devolver um booleano, como o `resolver` das N-Rainhas.

### Branch and Bound

Mochila 0/1
- Limite simples: `Knapsack(i, peso, valor)` do slide 16, com os itens do slide 14 ((2, 40), (3, 50), (4, 65) e W = 5); além da poda por peso (peso > W), o limite otimista soma os valores de todos os itens que faltam e poda o ramo se `limite < melhorValor`. Segue passo a passo a execução dos slides 17 a 148: 13 chamadas, três folhas que estouram o peso e a poda de Knapsack(2, 0, 0) (0 + 65 < 90); melhor valor 90, com os itens 0 e 1. Árvore no formato dos slides (cada nó com o limite embaixo), memória com v, p, W, melhorValor, limite e j, e a pilha
- Limite pela razão valor/peso (nosso): o "bound melhor" do slide 15, `limite ← valor + (W − peso) × v[i] / p[i]`, com os itens em ordem de v/p, do maior para o menor (a condição para o limite valer); o exemplo da aula cai de 13 para 7 chamadas
- Comparação das podas (nossa): a mesma mochila pelo backtracking (só a poda por peso), pelo limite simples e pelo limite pela razão, com as chamadas, as podas, o melhor valor e os itens; com os itens do exercício 1 (slide 152) o limite simples ganha, com 10 itens o limite pela razão faz 79 chamadas contra 1.023 do backtracking

Caixeiro viajante
- Rota de menor custo: o exercício 2 (slides 153 a 155), `busca(r, visitados, custo)` com `limite ← novoCusto + estimativaMinima(c, visitados)`; mapa com a rota atual, o candidato, as distâncias usadas na estimativa e a melhor rota, a matriz de distâncias, a árvore (os clientes podados aparecem sem chamada) e a pilha. Com a matriz da aula, a melhor rota é S → A → C → D → B → S, de custo 80, em 19 chamadas e 3 rotas completas das 24 possíveis

Os dados são separados por simulador: os itens (peso e valor; até 5 itens e 63 chamadas no limite simples, até 8 itens e 63 chamadas no limite pela razão e até 10 itens na comparação) com a capacidade W, e a matriz de distâncias do caixeiro (de 2 a 5 clientes, simétrica, até 90 nós na árvore). Os pseudocódigos seguem os slides, com as palavras-chave em maiúsculas e ← na atribuição.

Sobre os slides:

- nos slides 33, 47 e 88 a execução repete a linha do `procedimento` ao entrar em três das doze chamadas recursivas; nas outras nove vai direto para o primeiro `se`. O simulador segue a maioria: o `procedimento` só aparece na chamada inicial;
- o slide 15 dá o "bound melhor" `valorAtual + (W − pesoAtual) × (valor/peso do próximo item)` sem dizer que os itens precisam estar em ordem decrescente de valor/peso; sem essa ordem, ele pode ficar abaixo do que o ramo ainda alcança e podar a solução ótima. O simulador ordena os itens antes;
- o pseudocódigo genérico do slide 12 poda com `limite ≤ melhorValor`, e o da mochila (slide 16) com `limite < melhorValor`; o simulador usa o `<` do slide 16 nas duas mochilas;
- a tabela do slide 14 numera os itens de 1 a 3, mas o código e a árvore usam 0 a 2; o simulador usa 0 a 2;
- o slide 155 define a estimativa como a menor distância de c até "qualquer ponto não visitado" mais a menor distância de um ponto não visitado até S; o simulador não conta o próprio c (que daria distância 0) e, quando c é o último cliente, usa só dist[c][S]. A chamada inicial, que o slide não mostra, é `busca(S, { }, 0)`.

## Grafos

### Fundamentos de Grafos

Grafos de até 8 vértices (A a H) e 14 arestas ou arcos, digitados como `{A, B} {A, C}` (não dirigido) ou `(A, B) (A, C)` (dirigido); o peso é o terceiro valor (`{B, C, 7}`) e uma letra sozinha é um vértice isolado.

- Ordem, tamanho e graus: `n`, `m`, o contador de cada vértice aresta por aresta (um laço soma 2) e o lema do aperto de mãos. Clicar em um vértice mostra os adjacentes, as arestas incidentes e o grau
- Grafo dirigido: graus de saída e de entrada, arco por arco, e as duas somas iguais ao número de arcos
- Passeio, trilha, caminho e ciclo: a sequência é montada clicando nos vértices ou digitada, e o pseudocódigo confere cada trecho (aresta existente, aresta repetida, vértice repetido, sequência fechada). Arestas paralelas contam como arestas diferentes. Os exemplos usam um grafo de 6 vértices, diferente do da teoria e dos exercícios
- Falha de enlaces: derrubar e religar enlaces, escolher origem e destino, ver as componentes conexas e um caminho entre os dois. O cálculo das componentes é uma linha só (`componentes(G)`), porque depende das buscas em largura e em profundidade

### Representações de Grafos

Grafos simples (sem laços nem arestas repetidas) de até 8 vértices (A a H) e 16 arestas, dirigidos ou não, com ou sem peso, digitados como `{A, B}` ou `(A, B)`. O grafo padrão é a rede logística de 6 vértices e 8 vias.

- Matriz de adjacência, lista de adjacência e lista de arestas, montadas aresta por aresta; com peso, a matriz usa "–" para a ausência
- Matriz de incidência (complementar): 1 nos extremos sem direção, −1 na origem e +1 no destino com direção
- Existe a aresta (u, v)? e Listar vizinhos: a mesma consulta em cada uma das três estruturas, com o pseudocódigo da estrutura escolhida e a contagem de posições examinadas
- Inserir aresta (validação, laço, duplicata e sentido inverso) e Remover aresta (busca pelo valor nas listas)
- Memória e densidade: células da matriz, destinos das listas e registros de arestas a partir de V e E, até 1.000.000 de vértices

### Busca em Largura

Grafos simples de até 10 vértices (A, B, R1...) e 16 arestas, dirigidos ou não, digitados como `{R1, R2} {R1, R3}` (não dirigido) ou `(R1, R2)` (dirigido), com o peso como terceiro valor: `{A, B, 10}`. Os vizinhos são visitados em ordem alfabética. O grafo padrão é a rede de 8 roteadores.

- Busca em largura: o pseudocódigo linha a linha, com a fila, os vértices descobertos e ignorados, os níveis, a árvore de busca e a tabela de visitado, distância e predecessor
- Reconstruir o caminho: do destino à origem pelos predecessores, inclusive origem igual ao destino e destino inalcançável
- Alcance e maior distância: quantos vértices a origem alcança e a quantas conexões está o mais distante
- Marcar tarde demais: o erro de marcar o vértice só ao desenfileirar, com cópias na fila e distâncias sobrescritas
- Conexões ou tempo?: a rota com menos conexões contra outra escolhida, somando o tempo de cada trecho

### Busca em Profundidade

Mesmos limites e mesma digitação da Busca em Largura, sem pesos. O grafo padrão é a rede de 7 instalações.

- DFS recursiva: o pseudocódigo linha a linha, com as cores branco, cinza e preto, a pilha de chamadas, pai, tempos de descoberta e término e as ordens de descoberta e de retorno
- DFS com pilha: a versão iterativa, com o índice do próximo vizinho, que reproduz os mesmos pais e tempos
- Reconstruir o caminho: de t até s pelos pais, inclusive destino inalcançável
- DFS × BFS: as duas árvores e as duas rotas lado a lado
- Ordem dos vizinhos: a mesma busca em ordem crescente e decrescente
- Falhas e floresta: derrubar enlaces e reiniciar a busca em cada vértice branco
- Marcar depois da recursão: o erro que faz a busca voltar para quem a chamou

### Componentes Conexas

Mesmos limites e mesma digitação das buscas, só com grafos não dirigidos. O grafo padrão é a rede de 9 sensores.

- Alcançabilidade: reflexiva, simétrica e transitiva com caminhos do próprio grafo, e as classes de equivalência
- Uma busca não basta: a BFS a partir de uma origem, com os vértices que ficam sem visita
- Contar componentes: o laço externo e a BFS linha a linha, com o contador k (inclui o grafo vazio)
- Rotular componentes: o vetor rotulo[], a fila e a floresta de busca
- BFS × DFS: as duas florestas lado a lado e a mesma partição
- Integrar a rede: enlaces candidatos (digitados ou clicando em dois vértices), união de regiões e o mínimo de k − 1
- Erros de contagem: buscar uma única vez, incrementar por vértice e ignorar isolados

### Bipartidos e Ciclos

Grafos simples e não dirigidos, com vértices nomeados por letras (A, B, R1) ou dígitos (0 a 9).

- Grafo bipartido: conferir uma partição U/W aresta por aresta; clicar em um vértice troca o lado dele
- Ciclo par e ímpar: alternar os lados em um ciclo de 3 a 8 vértices até a aresta que o fecha
- 2-coloração com BFS: `BIPARTIDO` e `BFS_COR` linha a linha, com fila e cor[]; no conflito, o ciclo ímpar aparece no desenho
- Detectar ciclo com DFS: `TEM_CICLO` e `VISITA` com a pilha de chamadas, visitado[], pai[] e as arestas para o pai ignoradas
- Bipartido × ciclo: os dois testes no mesmo grafo e a tabela das quatro combinações
- Dois turnos (PO): seis serviços e conflitos novos (digitados ou clicando em dois serviços), com os turnos refeitos quando preciso
- Erros frequentes: só a primeira componente, qualquer ciclo como ímpar, cor na retirada da fila e a aresta para o pai como ciclo

### Grafos Dirigidos e DAGs

Dígrafos simples, com arcos digitados como (A, B) e vértices de letras (A, B, R1).

- Graus de entrada e saída: d⁻ e d⁺ arco a arco e a identidade Σ d⁻ = |A| = Σ d⁺
- Lista e matriz: cada arco entra só na lista da origem e em uma célula da matriz
- Caminhos e alcance: busca de s até t, com inversão dos dois para ver a assimetria
- DFS com três estados: `TEM_CICLO` e `DFS_CICLO` linha a linha, com a tabela de ações, cores (0, 1, 2) e pilha
- DAG e ordem válida: conferir uma ordem proposta (digitada ou clicando nos vértices)
- Precedências (PO): pipeline de sete atividades; retirar e devolver restrições e diagnosticar o ciclo
- Erros frequentes: arco inverso, todo visitado como ciclo, sem laço externo, teste do pai e preto cedo

### Ordenação Topológica

Dígrafos simples, com arestas digitadas como (A, B) e vértices de letras (A, B, R1).

- Validar uma ordem: tamanho, vértices sem repetição e pos[u] < pos[v] em cada aresta
- Algoritmo de Kahn: graus de entrada, fila FIFO e detecção de ciclo, com a opção de enfileirar as fontes na ordem inversa
- DFS em pós-ordem: estados branco, cinza e preto, pilha e inversão da pós-ordem
- Várias ordens válidas: Kahn com as fontes em duas ordens e a DFS no mesmo grafo
- Precedências (PO): implantação de software, posição p[v] de cada atividade; retirar e devolver restrições
- Erros frequentes: aresta invertida, ordem incompleta aceita, enfileirar cedo e ignorar a contagem
