// Execução linha a linha. Os módulos descrevem os passos que mudam alguma coisa; aqui entram os que
// faltam entre eles (chamada, cabeçalho da função, testes, repetições, retorno), lendo o próprio
// pseudocódigo. Um passo acrescentado repete o estado anterior, porque essas linhas não mudam os dados.
import { tr } from './i18n.js';

const RX = {
  blank: /^\s*$/,
  comment: /^\s*(\/\/|#)/,
  end: /^\s*((fim|end)([\s_]+(se|para|enquanto|função|procedimento|método|construtor|if|for|while|function|procedure|method|constructor|loop|do))?\s*(\/\/.*)?$|\})/i,
  elseOnly: /^\s*(senão|else)\s*:?\s*(\/\/.*)?$/i,
  elseIf: /^\s*(senão\s+se|else\s+if)\b/i,
  head: /^\s*(função|procedimento|construtor|método|algoritmo|function|procedure|constructor|method|algorithm)\s+([\wÀ-ú]+)/i,
  // Cabeçalho sem palavra-chave, como "TrocoGuloso(valor, moedas)": só vale sem recuo e com um bloco abaixo.
  bare: /^([A-ZÀ-Úa-zà-ú_][\wÀ-ú]*)\s*\([^=←]*\)\s*:?\s*(\/\/.*)?$/,
  // "FAÇA ... ENQUANTO condição": o laço testa no fim.
  repeat: /^\s*(faça|repita|do|repeat)\s*(\/\/.*)?$/i,
  loop: /^\s*(para|enquanto|repita|for|while|repeat)\b/i,
  cond: /^\s*(se|if)\b/i,
  ret: /^\s*(retorne|retornar|devolva|devolver|lance|return|throw)\b/i,
  brk: /^\s*(interromper|pare|break)\b/i,
  // "SE ... ENTÃO RETORNE x" numa linha só: a condição pode retornar ou seguir adiante.
  inlineRet: /(\s(então|then)\s+(retorne|retornar|devolva|devolver|return|lance|throw)|:\s+(devolver|return))\b/i,
  ctor: /^\s*(construtor|constructor)\b/i,
  create: /^(criar_n[óo]|create_node)$/i,
  // Condição escrita em várias linhas: o conectivo fecha uma linha ou abre a seguinte.
  joinsNext: /\s(e|ou|and|or)\s*(\/\/.*)?$/i,
  joinsPrevious: /^\s*(e|ou|and|or)\s+(?![←=])/i,
};
const END = 'end';

/** Quantos argumentos há entre o parêntese aberto em `open` e o seu fechamento. */
const arity = (text, open) => {
  let depth = 0;
  let commas = 0;
  let filled = false;
  for (let index = open; index < text.length; index += 1) {
    const char = text[index];
    if (char === '(' || char === '[') depth += 1;
    else if (char === ')' || char === ']') {
      depth -= 1;
      if (!depth) break;
    } else if (char === ',' && depth === 1) commas += 1;
    else if (depth === 1 && char.trim()) filled = true;
    if (depth > 1) filled = true;
  }
  return filled ? commas + 1 : 0;
};
const MAX_PATH = 14;

/** Estrutura do pseudocódigo: para onde cada linha pode ir e que funções da tela ela chama. */
export function analyze(code) {
  const indent = code.map((text) => text.match(/^\s*/)[0].length);
  const headMatch = (j) => {
    const match = code[j].match(RX.head);
    if (match) return match[2];
    const bare = !indent[j] && indent[j + 1] > 0 && code[j].match(RX.bare);
    return bare && !RX.cond.test(code[j]) && !RX.loop.test(code[j]) ? bare[1] : null;
  };
  const isHead = (j) => headMatch(j) !== null;
  const skip = (j) => RX.blank.test(code[j]) || RX.comment.test(code[j]);
  const marker = (j) => skip(j) || RX.end.test(code[j]) || RX.elseOnly.test(code[j]);
  const funcs = new Map();
  code.forEach((text, i) => {
    const name = headMatch(i);
    if (name === null) return;
    const open = text.indexOf('(');
    funcs.set(name, [...(funcs.get(name) ?? []), { line: i, params: open < 0 ? 0 : arity(text, open) }]);
  });
  // Funções de mesmo nome (inserir(valor) e inserir(nó, valor)) se distinguem pelo número de argumentos.
  const headOf = (name, count) => {
    const list = funcs.get(name);
    return (list.find((item) => item.params === count) ?? list[0]).line;
  };

  const blockEnd = (i) => {
    let j = i + 1;
    while (j < code.length && (skip(j) || indent[j] > indent[i])) j += 1;
    return j;
  };
  const sibling = (j, level, rx) => j < code.length && indent[j] === level && rx.test(code[j]);
  const ownerOf = (j) => {
    for (let k = j - 1; k >= 0; k -= 1) {
      if (indent[k] === indent[j] && !marker(k) && !RX.elseIf.test(code[k])) return k;
      if (indent[k] < indent[j] && !skip(k)) return null;
    }
    return null;
  };

  /** Primeiras linhas executáveis a partir de j, atravessando fechamentos. */
  function from(j) {
    while (j < code.length) {
      if (isHead(j)) return [END];
      if (RX.elseIf.test(code[j]) || RX.elseOnly.test(code[j])) {
        const level = indent[j];
        while (sibling(j, level, RX.elseIf) || sibling(j, level, RX.elseOnly)) j = blockEnd(j);
        continue;
      }
      if (RX.end.test(code[j])) {
        const owner = ownerOf(j);
        if (owner !== null && RX.loop.test(code[owner])) return [owner];
        if (owner !== null && isHead(owner)) return [END];
        j += 1;
        continue;
      }
      if (skip(j)) { j += 1; continue; }
      return [j];
    }
    return [END];
  }

  /** O que vem depois de um bloco da linha `at`, de recuo `level`, que acaba antes de j. */
  function next(j, level, at) {
    while (j < code.length && skip(j)) j += 1;
    // Depois de um ramo, o resto da cadeia "senão" do mesmo "se" não roda: o que interessa é o que vem depois dela.
    while (j < code.length && indent[j] < level && (RX.elseIf.test(code[j]) || RX.elseOnly.test(code[j]))) {
      level = indent[j];
      j = blockEnd(j);
      while (j < code.length && skip(j)) j += 1;
    }
    if (j >= code.length || indent[j] < level) {
      // saiu do bloco: se um laço sem fechamento o envolve, a execução volta a ele
      for (let k = at, current = level; k >= 0; k -= 1) {
        if (skip(k) || indent[k] >= current) continue;
        current = indent[k];
        if (j < code.length && indent[j] > current) break;
        if (RX.loop.test(code[k])) return [k];
        if (isHead(k) || (j < code.length && indent[j] === current)) break;
      }
    }
    return from(j);
  }

  const after = (i) => next(blockEnd(i), indent[i], i);
  const afterLoop = (i) => {
    const end = blockEnd(i);
    return next(sibling(end, indent[i], RX.end) ? end + 1 : end, indent[i], i);
  };

  /** O "ENQUANTO" que fecha um "FAÇA" de mesmo recuo, e vice-versa. */
  const tailOf = (i) => {
    const end = blockEnd(i);
    return RX.repeat.test(code[i]) && sibling(end, indent[i], RX.loop) ? end : null;
  };
  const headOfTail = (i) => {
    const owner = RX.loop.test(code[i]) ? ownerOf(i) : null;
    return owner !== null && RX.repeat.test(code[owner]) ? owner : null;
  };

  /** Última linha da condição que começa em `h` (a própria `h` quando ela cabe numa linha). */
  const spanOf = (h) => {
    if (!RX.cond.test(code[h]) && !RX.elseIf.test(code[h]) && !RX.loop.test(code[h])) return h;
    let t = h;
    while (t + 1 < code.length && indent[t + 1] > indent[h] && (RX.joinsNext.test(code[t]) || RX.joinsPrevious.test(code[t + 1]))) t += 1;
    return t;
  };
  const continued = new Map();
  code.forEach((_, h) => {
    for (let j = h + 1; j <= spanOf(h); j += 1) continued.set(j, h);
  });

  function successors(at) {
    const i = continued.get(at) ?? at;
    const last = spanOf(i);
    if (at < last) return [at + 1];
    const text = code[i];
    if (RX.inlineRet.test(text)) return [END, ...after(i)];
    if (tailOf(i) !== null) return from(i + 1);
    const start = headOfTail(i);
    if (start !== null) return [...from(start + 1), ...next(i + 1, indent[i], i)];
    if (RX.cond.test(text) || RX.elseIf.test(text)) {
      const end = blockEnd(i);
      const body = from(last + 1);
      if (sibling(end, indent[i], RX.elseIf)) return [...body, end];
      if (sibling(end, indent[i], RX.elseOnly)) return [...body, ...from(end + 1)];
      return [...body, ...after(i)];
    }
    if (RX.loop.test(text)) return [...from(last + 1), ...afterLoop(i)];
    if (RX.brk.test(text)) {
      for (let k = i - 1, level = indent[i]; k >= 0; k -= 1) {
        if (skip(k) || indent[k] >= level) continue;
        level = indent[k];
        if (RX.loop.test(code[k])) return afterLoop(k);
      }
    }
    if (RX.ret.test(text)) return [END];
    if (isHead(i)) return from(i + 1);
    return after(i);
  }

  // "CRIAR_NÓ(x)" é a chamada do construtor do nó escrito no próprio pseudocódigo.
  const builder = [...funcs.values()].flat().find((item) => RX.ctor.test(code[item.line]));
  const called = (match, i) => {
    if (funcs.has(match[1])) return headOf(match[1], arity(code[i], match.index + match[0].length - 1));
    return RX.create.test(match[1]) && builder ? builder.line : null;
  };
  const calls = (i) => (isHead(i) || RX.comment.test(code[i]) ? [] : [...code[i].matchAll(/([\wÀ-ú]+)\s*\(/g)]
    .map((match) => called(match, i))
    .filter((line) => line !== null));

  /** Cabeçalho da função que contém a linha i. */
  const headAbove = (i) => {
    for (let k = i; k >= 0; k -= 1) if (isHead(k)) return k;
    return null;
  };

  return { successors, calls, marker, funcs, isHead, headAbove };
}

/**
 * Caminho mais curto entre a posição atual e a linha `target`, passando pelas chamadas e retornos.
 * Uma posição é { line, done, stack }: `done` conta as chamadas já feitas naquela linha.
 * Com `calling`, o passo é o de antes da chamada: não vale chegar na linha voltando dela.
 */
function findPath(flow, position, target, calling = false) {
  const queue = [{ ...position, path: [] }];
  const seen = new Set();
  const found = [];
  while (queue.length) {
    const node = queue.shift();
    if (found.length && node.path.length >= found[0].path.length) break;
    if (node.path.length > MAX_PATH) break;
    const moves = [];
    const pending = flow.calls(node.line);
    const enter = node.done < pending.length;
    if (enter) moves.push({ line: pending[node.done], done: 0, stack: [...node.stack, { line: node.line, done: node.done + 1 }] });
    // Uma linha com chamada também pode seguir adiante: o passo dela já é o "depois do retorno".
    for (const line of flow.successors(node.line)) {
      if (line !== END) moves.push({ line, done: 0, stack: node.stack, skipped: enter });
      else if (node.stack.length) {
        const caller = node.stack.at(-1);
        moves.push({ ...caller, stack: node.stack.slice(0, -1), returned: true });
      }
    }
    for (const move of moves) {
      const step = { ...node, ...move, path: [...node.path, { line: move.line, returned: Boolean(move.returned) }] };
      if (step.line === target && (!calling || step.done < flow.calls(target).length)) { found.push(step); continue; }
      const key = `${step.line}|${step.done}|${step.stack.map((item) => `${item.line}.${item.done}`).join(',')}`;
      if (seen.has(key)) continue;
      seen.add(key);
      queue.push(step);
    }
  }
  // Prefere o caminho que entra nas funções chamadas.
  return found.sort((a, b) => Number(Boolean(a.skipped)) - Number(Boolean(b.skipped)))[0] ?? null;
}

const describe = (flow, code, line, nextLine, returned) => {
  const text = code[line];
  if (returned) return tr('A chamada terminou e a execução volta para esta linha.', 'The call has finished and the execution comes back to this line.');
  const body = flow.successors(line)[0] === nextLine;
  if (RX.cond.test(text) || RX.elseIf.test(text)) {
    return body ? tr('A condição é verdadeira: o bloco é executado.', 'The condition is true: the block runs.')
      : tr('A condição é falsa: o bloco não é executado.', 'The condition is false: the block does not run.');
  }
  if (RX.loop.test(text)) {
    return body ? tr('O laço continua: mais uma repetição.', 'The loop goes on: one more repetition.')
      : tr('O laço termina e a execução segue depois dele.', 'The loop ends and the execution carries on after it.');
  }
  if (flow.isHead(line)) return tr('A execução entra na função.', 'The execution enters the function.');
  if (RX.ret.test(text)) return tr('A função retorna para quem a chamou.', 'The function returns to its caller.');
  if (flow.calls(line).length) return tr('A próxima linha a executar é a da função chamada.', 'The next line to run belongs to the called function.');
  return tr('Esta linha é executada.', 'This line runs.');
};

/**
 * Passos com várias linhas viram um passo por linha. As linhas anteriores à última ainda mostram o
 * estado de antes: o efeito do passo só aparece na última.
 */
const splitLines = (flow, code, steps) => steps.flatMap((step, index) => {
  if (!Array.isArray(step.line) || step.line.length < 2) return [step];
  const previous = steps[index - 1] ?? step;
  return step.line.map((line, at) => (at === step.line.length - 1
    ? { ...step, line, title: code[line].trim() }
    : {
      ...previous,
      line,
      title: code[line].trim(),
      description: step.description,
      changedIndices: [],
      action: undefined,
    }));
});

/** Completa os passos para que o pseudocódigo seja percorrido uma linha de cada vez. */
export function expandTrace(code, steps) {
  if (!code?.length || !steps.length) return steps;
  const flow = analyze(code);
  const out = [];
  let position = null;

  const all = splitLines(flow, code, steps);
  const lineOf = (step) => [].concat(step.line ?? [])[0];
  const moves = (line) => Number.isInteger(line) && code[line] !== undefined && !flow.marker(line);
  /**
   * O passo seguinte está numa função chamada nesta linha, e só dá para chegar nele passando por ela
   * de novo? Então o passo atual é o de antes da chamada, não o da volta.
   */
  const entersNext = (index, target) => {
    for (let next = index + 1; next < all.length; next += 1) {
      const line = lineOf(all[next]);
      if (!moves(line) || line === target) continue;
      const callee = flow.headAbove(line);
      if (!flow.calls(target).includes(callee) || flow.successors(target).includes(line)) return false;
      // Na recursão, qualquer linha é "da função chamada": só vale o começo dela.
      if (callee === flow.headAbove(target) && line !== callee && !flow.successors(callee).includes(line)) return false;
      const onwards = findPath(flow, { line: target, done: flow.calls(target).length, stack: [] }, line);
      return !onwards || onwards.path.some((move) => move.line === target);
    }
    return false;
  };

  for (const [index, step] of all.entries()) {
    const target = lineOf(step);
    // Linhas de fechamento ("FIM") e repetições da mesma linha não mudam a posição.
    if (!moves(target)) { out.push(step); continue; }
    if (!position) { out.push(step); position = { line: target, done: 0, stack: [] }; continue; }
    const calling = entersNext(index, target);
    if (position.line === target && (!calling || position.done < flow.calls(target).length)) { out.push(step); continue; }

    let found = findPath(flow, position, target, calling) ?? (calling ? findPath(flow, position, target) : null);
    if (!found) {
      // Sem caminho desde a linha atual: é uma função chamada de fora do pseudocódigo. Entra pelo cabeçalho.
      const head = flow.headAbove(target);
      const inside = head !== null && head !== target && findPath(flow, { line: head, done: 0, stack: [] }, target);
      if (inside) found = { ...inside, path: [{ line: head }, ...inside.path] };
    }
    if (found) {
      const previous = out.at(-1);
      found.path.slice(0, -1).forEach((move, index) => {
        out.push({
          ...previous,
          line: move.line,
          title: code[move.line].trim(),
          description: describe(flow, code, move.line, found.path[index + 1].line, move.returned),
          changedIndices: [],
          action: undefined,
          filled: true,
        });
      });
      position = { line: found.line, done: found.done, stack: found.stack };
    } else {
      position = { line: target, done: 0, stack: [] };
    }
    out.push(step);
  }
  return out;
}

/** Linhas que só controlam o laço: o elemento em uso continua o mesmo. */
const LOOP_CONTROL = /^\s*(para|enquanto|for|while)\b|^\s*(fim|end)[\s_-]+(para|enquanto|for|while)\b|novaLinha|newLine/i;

/** Campos de um passo que dizem qual é o elemento atual (vetores e matrizes). */
const CURRENT = ['activeIndices', 'activeCells', 'activeRows', 'activeCols', 'secondaryActiveCells'];

/** Nos vetores e matrizes, mantém o elemento atual marcado enquanto o laço passa à próxima volta. */
export function holdCurrent(code, steps) {
  let held = null;
  return steps.map((step) => {
    const marked = CURRENT.filter((key) => step[key]?.length);
    if (marked.length) {
      held = Object.fromEntries(marked.map((key) => [key, step[key]]));
      return step;
    }
    if (held && LOOP_CONTROL.test(code[[].concat(step.line)[0]] ?? '')) return { ...step, ...held };
    held = null;
    return step;
  });
}
