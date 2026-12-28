import { describe, expect, it } from 'vitest';
import { PAGE_HEIGHT, PAGE_WIDTH } from '../src/types';

describe('page dimensions', () => {
  it('uses the fixed 1240 x 1754 page coordinate space', () => {
    expect(PAGE_WIDTH).toBe(1240);
    expect(PAGE_HEIGHT).toBe(1754);
  });
});
