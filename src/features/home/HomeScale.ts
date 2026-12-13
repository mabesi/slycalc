import { createContext, useContext } from 'react';

/** Fator de escala do desenho (base 390×844) para a tela atual. */
export const HomeScaleContext = createContext(1);

export function useHomeScale(): number {
  return useContext(HomeScaleContext);
}
