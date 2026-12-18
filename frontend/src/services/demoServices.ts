/** Frontend-only demo adapters. Replace these with authenticated API clients and WebSocket transport in production. */
export const demoAuthService = {
  async signIn(email: string, _password: string) {
    await new Promise(resolve => window.setTimeout(resolve, 450));
    return { email };
  },
  async signUp(email: string, name: string) {
    await new Promise(resolve => window.setTimeout(resolve, 550));
    return { email, name };
  },
  async sendResetLink(_email: string) {
    await new Promise(resolve => window.setTimeout(resolve, 500));
    return { accepted: true };
  },
};

export const demoRoomService = {
  async run(language: string, source: string) {
    await new Promise(resolve => window.setTimeout(resolve, 650));
    const lastLog = source.match(/console\.log\((['"`])([\s\S]*?)\1\)/);
    const pythonPrint = source.match(/print\((['"])([\s\S]*?)\1\)/);
    const output = lastLog?.[2] ?? pythonPrint?.[2] ?? (source.trim() ? `${language} run completed in demo mode.` : 'No source to run.');
    return { output, exitCode: 0, duration: '0.42s' };
  },
};

export function evaluateCalc(source: string): number | null {
  const expression = source.trim().replace(/^\/calc\s*/i, '').replace(/=\s*$/, '').trim();
  if (!expression || !/^[\d+\-*/().\s%]+$/.test(expression)) return null;
  const tokens = expression.match(/\d+(?:\.\d+)?|[()+\-*/%]/g);
  if (!tokens || tokens.join('').replace(/\s/g, '') !== expression.replace(/\s/g, '')) return null;
  const precedence: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2, '%': 2, 'u-': 3 };
  const output: string[] = [];
  const ops: string[] = [];
  let previous = '';
  for (const token of tokens) {
    if (/^\d/.test(token)) output.push(token);
    else if (token === '(') ops.push(token);
    else if (token === ')') {
      while (ops.length && ops[ops.length - 1] !== '(') output.push(ops.pop()!);
      if (ops.pop() !== '(') return null;
    } else {
      const op = token === '-' && (!previous || '(+-*/%'.includes(previous)) ? 'u-' : token;
      while (ops.length && ops[ops.length - 1] !== '(' && precedence[ops[ops.length - 1]] >= precedence[op]) output.push(ops.pop()!);
      ops.push(op);
    }
    previous = token;
  }
  while (ops.length) { const op = ops.pop()!; if (op === '(') return null; output.push(op); }
  const stack: number[] = [];
  for (const token of output) {
    if (/^\d/.test(token)) stack.push(Number(token));
    else if (token === 'u-') { const a = stack.pop(); if (a === undefined) return null; stack.push(-a); }
    else { const b = stack.pop(); const a = stack.pop(); if (a === undefined || b === undefined) return null; const result = token === '+' ? a + b : token === '-' ? a - b : token === '*' ? a * b : token === '/' ? a / b : a % b; if (!Number.isFinite(result)) return null; stack.push(result); }
  }
  return stack.length === 1 ? stack[0] : null;
}
