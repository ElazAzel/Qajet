import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import {
  COMMISSION_DEFAULT_PCT,
  COMMISSION_MAX_PCT,
  COMMISSION_MIN_PCT,
} from '@qajet/engine/commission';
import { describe, expect, it } from 'vitest';
import { commissionPolicyNote, commissionRangeLabel } from './commission-copy';

/**
 * Переход на 15% (миграция 0062) поменял движок и базу, но тексты экранов
 * остались прежними: консьерж читал «по умолчанию 23%, можно менять 21-24%»
 * рядом с формой, которая принимает только 10–15%. Ставка и диапазон —
 * параметр, поэтому тексты обязаны собираться из констант движка, а не
 * повторять число руками.
 */

describe('commissionRangeLabel', () => {
  it('собирает диапазон из констант движка', () => {
    expect(commissionRangeLabel()).toBe(`${COMMISSION_MIN_PCT}–${COMMISSION_MAX_PCT}%`);
  });
});

describe('commissionPolicyNote', () => {
  it('называет действующую ставку по умолчанию и действующий диапазон', () => {
    const note = commissionPolicyNote();
    expect(note).toContain(`${COMMISSION_DEFAULT_PCT}%`);
    expect(note).toContain(commissionRangeLabel());
  });
});

const APP_DIR = join(__dirname, '..');
const STALE = [/21\s?[-–]\s?24\s?%/, /по умолчанию 23\s?%/i, /\?\?\s*23\b/, /=\s*23;/];

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    if (!/\.(ts|tsx)$/.test(name) || /\.(test|spec)\.tsx?$/.test(name)) return [];
    return [path];
  });
}

describe('исходники приложения', () => {
  it('не содержат прежней ставки 23% и диапазона 21-24%', () => {
    const offenders = sourceFiles(APP_DIR).flatMap((path) => {
      const lines = readFileSync(path, 'utf8').split('\n');
      return lines.flatMap((line, index) =>
        STALE.some((pattern) => pattern.test(line))
          ? [`${relative(APP_DIR, path)}:${index + 1}: ${line.trim()}`]
          : [],
      );
    });
    expect(offenders).toEqual([]);
  });
});
