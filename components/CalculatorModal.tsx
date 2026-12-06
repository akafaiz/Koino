'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { X, Check, Copy, Minus, Plus, Divide, RotateCcw, Calculator } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { scaleIn, fadeIn } from './Motion';

interface CalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onResult?: (value: number) => void;
  initialValue?: string;
}

const KEY_LAYOUT = [
  ['C', '\u232B', '%', '\u00F7'],
  ['7', '8', '9', '\u00D7'],
  ['4', '5', '6', '-'],
  ['1', '2', '3', '+'],
  ['00', '0', '.', '='],
];

export function CalculatorModal({ isOpen, onClose, onResult, initialValue = '' }: CalculatorModalProps) {
  const [display, setDisplay] = useState(initialValue || '0');
  const [expression, setExpression] = useState('');
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [memory, setMemory] = useState<number | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const displayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setDisplay(initialValue || '0');
      setExpression('');
      setJustEvaluated(false);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen, initialValue]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); handleEquals(); return; }
      if (e.key === 'Backspace') { e.preventDefault(); handleBackspace(); return; }
      if (e.key === 'Delete' || e.key === 'Escape') { handleClear(); return; }
      if (['0','1','2','3','4','5','6','7','8','9','.'].includes(e.key)) { e.preventDefault(); handleNumber(e.key); return; }
      if (['+','-','*','/'].includes(e.key)) { e.preventDefault(); handleOperator(e.key === '*' ? '\u00D7' : e.key === '/' ? '\u00F7' : e.key); return; }
      if (e.key === '%') { e.preventDefault(); handlePercent(); return; }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleNumber = useCallback((num: string) => {
    if (justEvaluated) { setDisplay(num === '.' ? '0.' : num); setJustEvaluated(false); return; }
    if (display === '0' && num !== '.') { setDisplay(num); return; }
    if (num === '.' && display.includes('.')) return;
    if (display.length >= 16) return;
    setDisplay(prev => prev + num);
  }, [display, justEvaluated]);

  const handleOperator = useCallback((op: string) => {
    const ops = { '+': '+', '-': '-', '\u00D7': '*', '\u00F7': '/' };
    const lastChar = expression.slice(-1);
    if (['+', '-', '*', '/'].includes(lastChar)) {
      setExpression(prev => prev.slice(0, -1) + ops[op as keyof typeof ops]);
      return;
    }
    const newExpr = expression + display + ops[op as keyof typeof ops];
    setExpression(newExpr);
    setDisplay('0');
    setJustEvaluated(false);
  }, [display, expression]);

  const handleEquals = useCallback(() => {
    try {
      const expr = expression + display;
      let result = Function('\"use strict\"; return (' + expr.replace(/\u00D7/g, '*').replace(/\u00F7/g, '/') + ')')();
      if (!isFinite(result)) throw new Error('Invalid');
      result = Math.round(result * 100000000) / 100000000;
      setDisplay(String(result));
      setExpression('');
      setJustEvaluated(true);
      onResult?.(result);
    } catch {
      setDisplay('Error');
      setTimeout(() => { setDisplay('0'); setExpression(''); setJustEvaluated(false); }, 1500);
    }
  }, [display, expression, onResult]);

  const handleClear = useCallback(() => {
    setDisplay('0');
    setExpression('');
    setJustEvaluated(false);
  }, []);

  const handleBackspace = useCallback(() => {
    if (justEvaluated || display === '0' || display === 'Error') return;
    setDisplay(prev => prev.length <= 1 ? '0' : prev.slice(0, -1));
  }, [display, justEvaluated]);

  const handlePercent = useCallback(() => {
    const val = parseFloat(display);
    if (isNaN(val)) return;
    setDisplay(String(val / 100));
    setJustEvaluated(false);
  }, [display]);

  const handleMemoryClear = useCallback(() => setMemory(null), []);
  const handleMemoryRecall = useCallback(() => { if (memory !== null) { setDisplay(String(memory)); setJustEvaluated(false); } }, [memory]);
  const handleMemoryAdd = useCallback(() => { const val = parseFloat(display); if (!isNaN(val)) setMemory(prev => (prev || 0) + val); }, [display]);
  const handleMemorySub = useCallback(() => { const val = parseFloat(display); if (!isNaN(val)) setMemory(prev => (prev || 0) - val); }, [display]);

  if (!isOpen) return null;

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      exit="exit"
      variants={fadeIn}
      className='fixed inset-0 z-50 flex items-center justify-center p-4'
      onClick={onClose}
      role='dialog'
      aria-modal='true'
      aria-label='Calculator'
    >
      <motion.div
        initial="hidden"
        animate="visible"
        exit="exit"
        variants={fadeIn}
        className='absolute inset-0 bg-[var(--color-pond-deep)]/80 backdrop-blur-[4px]'
        aria-hidden='true'
      />
      <motion.div
        ref={modalRef}
        initial="hidden"
        animate="visible"
        exit="exit"
        variants={scaleIn}
        className='relative w-full max-w-sm card-glass y2k-card'
        onClick={e => e.stopPropagation()}
      >
        <div className='window-titlebar flex items-center justify-between p-4 border-b border-[var(--color-border-glass)]'>
          <div className='flex items-center gap-2'>
            <div className='w-8 h-8 rounded-[var(--radius-md)] bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-hover)] flex items-center justify-center'>
              <Calculator className='w-5 h-5 text-white' />
            </div>
            <span className='window-title'>Calculator</span>
          </div>
          <button
            onClick={onClose}
            className='window-control window-control-close p-1 hover:scale-110 transition-transform'
            aria-label='Close calculator'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        <div className='p-4 space-y-4'>
          <div className='memory-bar flex items-center gap-2' role='status' aria-live='polite'>
            {memory !== null && (
              <span className='badge badge-cyan text-xs flex items-center gap-1'>
                <span className='w-1.5 h-1.5 rounded-full bg-[var(--color-cyan)]' />
                M
              </span>
            )}
            <div className='flex-1' />
            <div className='flex items-center gap-1.5'>
              <button onClick={handleMemoryClear} className='calculator-key text-xs px-2 py-1' aria-label='Memory Clear'>MC</button>
              <button onClick={handleMemoryRecall} className='calculator-key text-xs px-2 py-1' aria-label='Memory Recall'>MR</button>
              <button onClick={handleMemoryAdd} className='calculator-key text-xs px-2 py-1' aria-label='Memory Add'>M+</button>
              <button onClick={handleMemorySub} className='calculator-key text-xs px-2 py-1' aria-label='Memory Subtract'>M-</button>
            </div>
          </div>

          <motion.div
            ref={displayRef}
            className='calculator-display relative'
            initial="hidden"
            animate="visible"
            variants={fadeIn}
            transition={{ delay: 0.1 }}
          >
            {expression && (
              <div className='expression text-right text-xs text-[var(--color-fg-subtle)] font-mono mb-1 min-h-[18px] tabular-nums'>
                {expression.replace(/\*/g, '\u00D7').replace(/\//g, '\u00F7')}
              </div>
            )}
            <div className='display-value text-right text-4xl sm:text-5xl font-mono font-bold tabular-nums text-[var(--color-fg)] min-h-[60px] flex items-end justify-end px-2 overflow-x-auto'>
              {display === 'Error' ? <span className='text-[var(--color-error)] animate-shake'>Error</span> : display}
            </div>
          </motion.div>

          <motion.div
            className='calculator-grid gap-2'
            style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}
            initial="hidden"
            animate="visible"
            variants={{ ...fadeIn, visible: { transition: { staggerChildren: 0.02 } } }}
          >
            {KEY_LAYOUT.map((row, rowIdx) =>
              row.map((key, colIdx) => {
                let keyType: 'default' | 'operator' | 'action' | 'danger' = 'default';
                let ariaLabel = key;
                if (['\u00F7', '\u00D7', '-', '+'].includes(key)) { keyType = 'operator'; ariaLabel = key === '\u00F7' ? 'Divide' : key === '\u00D7' ? 'Multiply' : key === '-' ? 'Subtract' : 'Add'; }
                else if (key === '=') { keyType = 'action'; ariaLabel = 'Equals'; }
                else if (['C', '\u232B', '%'].includes(key)) { keyType = 'danger'; ariaLabel = key === 'C' ? 'Clear' : key === '\u232B' ? 'Backspace' : 'Percent'; }
                else { ariaLabel = key === '00' ? 'Double Zero' : key; }

                return (
                  <motion.button
                    key={rowIdx + '-' + colIdx}
                    initial="hidden"
                    animate="visible"
                    variants={scaleIn}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      if (keyType === 'operator') handleOperator(key);
                      else if (key === '=') handleEquals();
                      else if (key === 'C') handleClear();
                      else if (key === '\u232B') handleBackspace();
                      else if (key === '%') handlePercent();
                      else handleNumber(key);
                    }}
                    className={cn(
                      'calculator-key relative aspect-square',
                      keyType === 'operator' && 'calculator-key-operator',
                      keyType === 'action' && 'calculator-key-action',
                      keyType === 'danger' && 'calculator-key-danger',
                      key === '0' && 'col-span-2'
                    )}
                    aria-label={ariaLabel}
                    style={{ gridColumn: key === '0' ? 'span 2' : 'auto' }}
                  >
                    {key === '\u232B' ? <RotateCcw className='w-5 h-5' /> : key === '\u00F7' ? <Divide className='w-5 h-5' /> : key === '\u00D7' ? <X className='w-5 h-5' /> : key === '-' ? <Minus className='w-5 h-5' /> : key === '+' ? <Plus className='w-5 h-5' /> : key === '=' ? <Check className='w-5 h-5' /> : key}
                  </motion.button>
                );
              })
            )}
          </motion.div>

          <motion.div
            className='pt-2 flex items-center justify-between border-t border-[var(--color-border)]'
            initial="hidden"
            animate="visible"
            variants={fadeIn}
            transition={{ delay: 0.15 }}
          >
            <button
              onClick={() => { if (display !== '0' && display !== 'Error') { navigator.clipboard.writeText(display); } }}
              className='btn btn-ghost text-xs gap-1.5'
              aria-label='Copy result'
            >
              <Copy className='w-4 h-4' />
              Copy
            </button>
            <button
              onClick={() => { onResult?.(parseFloat(display) || 0); onClose(); }}
              className='btn btn-primary text-xs'
              disabled={display === 'Error'}
            >
              Use Result
            </button>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}