import {
  COMMISSION_DEFAULT_PCT,
  COMMISSION_MAX_PCT,
  COMMISSION_MIN_PCT,
} from '@qajet/engine/commission';

/**
 * Тексты о комиссии для экранов сотрудников. Ставка и диапазон — параметр
 * (qajet-master-spec.md §7), и при переходе на 15% экраны продолжали называть
 * прежнюю ставку и прежний диапазон рядом с формой, принимающей уже другой.
 * Поэтому число в тексте не пишется руками: оно берётся из констант движка,
 * тех же, которыми проверяется ввод.
 */

export function commissionRangeLabel(): string {
  return `${COMMISSION_MIN_PCT}–${COMMISSION_MAX_PCT}%`;
}

export function commissionPolicyNote(): string {
  return `По умолчанию ${COMMISSION_DEFAULT_PCT}% на каждую позицию. Консьерж может менять ставку по позиции в пределах ${commissionRangeLabel()}.`;
}
