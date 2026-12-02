import { urlArquivo } from '../api/client';
import cabos from './fotos/cabos.jpg';
import cavernaVazia from './fotos/caverna-vazia.jpg';
import portaFechada from './fotos/porta-fechada.jpg';
import tRex from './fotos/t-rex.jpg';

/** Fotos do hotel, servidas pela API (as mesmas do app). */
export const FOTOS_HOTEL = {
  entrada: urlArquivo('/fotos/hotel/entrada.jpg'),
  banqueteBrasa: urlArquivo('/fotos/hotel/banquete-brasa.jpg'),
  banqueteSalao: urlArquivo('/fotos/hotel/banquete-salao.jpg'),
  triboFogueira: urlArquivo('/fotos/hotel/tribo-fogueira.jpg'),
};

/** Fotos das telas de aviso: ficam no próprio site, porque aparecem também com a API fora do ar. */
export const FOTOS_AVISO = { cabos, cavernaVazia, portaFechada, tRex };
