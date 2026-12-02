import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import i18n from '../../../i18n';
import { ToastProvider } from '../../../components/ui/overlay';
import PagamentoPage from '../PagamentoPage';
import type { ReservaRes } from '../../../api/types';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const amanha = new Date(Date.now() + 86_400_000 * 10).toISOString().slice(0, 10);
const depois = new Date(Date.now() + 86_400_000 * 12).toISOString().slice(0, 10);

const reserva: ReservaRes = {
  codigo: 'HB-TEST', status: 'PENDENTE', cavernaId: 'c1', cavernaNome: 'Gruta do Casal', unidadeCodigo: 'G-01',
  checkIn: amanha, checkOut: depois, noites: 2, adultos: 2, criancas: 0,
  expiraEm: new Date(Date.now() + 15 * 60_000).toISOString(), prorrogada: false,
  responsavelNome: 'Marina Souza', responsavelEmail: 'marina@example.com', celular: '+55 54 99999-0000',
  hospedes: [], extras: [], combo: null, cupom: null, pedidoEspecial: null, lateCheckout: false,
  valorDiarias: 78000, valorExtras: 0, valorCombo: 0, desconto: 0, total: 78000, pago: false, checkinOnlineEm: null, fotoUrl: null,
};

function renderizar() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <ToastProvider>
        <MemoryRouter initialEntries={['/reserva/HB-TEST/pagamento']}>
          <Routes>
            <Route path="/reserva/:codigo/pagamento" element={<PagamentoPage />} />
          </Routes>
        </MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe('PagamentoPage', () => {
  const fetchMock = vi.fn<typeof fetch>();
  beforeAll(async () => { await i18n.changeLanguage('pt-BR'); });
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('abre o modal de recusa com o final do cartão e o motivo traduzido quando a API responde 422', async () => {
    fetchMock.mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.endsWith('/reservas/HB-TEST/pagamentos') && init?.method === 'POST') {
        return json(422, {
          status: 422, codigo: 'PAGAMENTO_RECUSADO', titulo: 'Ugh! O pagamento não passou.',
          mensagem: 'O banco recusou o cartão final 0002 (saldo insuficiente).', ref: 'HB-ABCD',
          dados: { motivo: 'SALDO_INSUFICIENTE', cartaoFinal: '0002' },
        });
      }
      if (url.endsWith('/reservas/HB-TEST')) return json(200, reserva);
      return json(404, { status: 404, codigo: 'NAO_ENCONTRADO' });
    });
    const user = userEvent.setup();
    renderizar();

    await user.type(await screen.findByLabelText('Número do cartão'), '4000000000000002');
    await user.type(screen.getByLabelText('Validade'), '1230');
    await user.type(screen.getByLabelText('CVV'), '123');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getAllByRole('button', { name: /Pagar R\$/ })[0]);

    const modal = await screen.findByRole('dialog', { name: 'Ugh! O pagamento não passou' });
    expect(modal).toHaveTextContent('0002');
    expect(modal).toHaveTextContent('saldo insuficiente');
    expect(modal).not.toHaveTextContent('SALDO_INSUFICIENTE');
    // a recusa não aparece duplicada como banner de erro
    expect(screen.queryByText('O banco recusou o cartão final 0002 (saldo insuficiente).')).not.toBeInTheDocument();

    // "Usar outro cartão" fecha o modal e limpa o número
    await user.click(screen.getByRole('button', { name: 'Usar outro cartão' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Número do cartão')).toHaveValue('');
  });
});
