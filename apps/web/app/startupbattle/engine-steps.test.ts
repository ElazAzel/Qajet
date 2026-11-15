import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MIN_CLOSED_ORDERS_BEFORE_LEARNED_WEIGHTS } from '../lib/match-weights';
import { ENGINE_STEPS, engineLearningNote } from './engine-steps';

/**
 * Публичная страница питча описывала технологию тремя общими шагами, хотя
 * движок состоит из пяти расчётных модулей. Страница — то, что жюри открывает
 * по QR, поэтому каждый заявленный шаг привязан к существующему модулю:
 * нельзя оставить на странице шаг, которого нет в коде.
 */
const ENGINE_SRC = join(__dirname, '../../../../packages/engine/src');

describe('ENGINE_STEPS', () => {
  it('описывает пять шагов движка в порядке работы', () => {
    expect(ENGINE_STEPS.map((s) => s.module)).toEqual([
      'intake',
      'estimate',
      'match',
      'combine',
      'leadtime',
    ]);
  });

  it('каждый шаг существует как модуль движка', () => {
    for (const step of ENGINE_STEPS) {
      expect(existsSync(join(ENGINE_SRC, step.module)), step.module).toBe(true);
    }
  });

  it('нумерация идёт подряд, тексты непустые', () => {
    ENGINE_STEPS.forEach((step, index) => {
      expect(step.step).toBe(String(index + 1).padStart(2, '0'));
      expect(step.heading.length).toBeGreaterThan(3);
      expect(step.body.length).toBeGreaterThan(20);
    });
  });
});

describe('engineLearningNote', () => {
  it('называет действующий порог включения обученных весов', () => {
    expect(engineLearningNote()).toContain(String(MIN_CLOSED_ORDERS_BEFORE_LEARNED_WEIGHTS));
  });

  it('не обещает генеративный AI', () => {
    expect(engineLearningNote()).toMatch(/не активная функция/);
  });
});
