import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useDebounce } from '@/hooks/use-debounce';

describe('useDebounce', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should return initial value immediately', () => {
    const { result } = renderHook(() => useDebounce('initial', 500));
    expect(result.current).toBe('initial');
  });

  it('should debounce value changes', async () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'initial', delay: 500 } }
    );

    expect(result.current).toBe('initial');

    // Cambiar el valor
    rerender({ value: 'updated', delay: 500 });
    
    // El valor no debe cambiar inmediatamente
    expect(result.current).toBe('initial');

    // Avanzar el tiempo y ejecutar timers
    act(() => {
      vi.advanceTimersByTime(500);
    });

    // El valor debe haberse actualizado
    expect(result.current).toBe('updated');
  });

  it('should cancel previous timeout on rapid changes', async () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 500),
      { initialProps: { value: 'initial' } }
    );

    // Cambios rápidos
    rerender({ value: 'first' });
    act(() => {
      vi.advanceTimersByTime(200);
    });
    
    rerender({ value: 'second' });
    act(() => {
      vi.advanceTimersByTime(200);
    });
    
    rerender({ value: 'third' });
    act(() => {
      vi.advanceTimersByTime(200);
    });

    // El valor aún debe ser el inicial
    expect(result.current).toBe('initial');

    // Completar el último timeout
    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(result.current).toBe('third');
  });

  it('should work with different data types', () => {
    // Number
    const { result: numberResult } = renderHook(() => useDebounce(42, 500));
    expect(numberResult.current).toBe(42);

    // Boolean
    const { result: boolResult } = renderHook(() => useDebounce(true, 500));
    expect(boolResult.current).toBe(true);

    // Object
    const obj = { name: 'test' };
    const { result: objResult } = renderHook(() => useDebounce(obj, 500));
    expect(objResult.current).toEqual(obj);

    // Array
    const arr = [1, 2, 3];
    const { result: arrResult } = renderHook(() => useDebounce(arr, 500));
    expect(arrResult.current).toEqual(arr);
  });

  it('should use custom delay', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'initial', delay: 1000 } }
    );

    rerender({ value: 'updated', delay: 1000 });
    
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(result.current).toBe('initial');

    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(result.current).toBe('updated');
  });
});