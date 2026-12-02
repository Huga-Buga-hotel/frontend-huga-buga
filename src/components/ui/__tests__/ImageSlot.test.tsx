import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ImageSlot } from '../basics';

describe('ImageSlot', () => {
  it('mostra a foto quando há src', () => {
    const { container } = render(<ImageSlot caption="Vista pro vale" src="http://api/fotos/1.jpg" />);
    expect(container.querySelector('img')).toHaveAttribute('src', 'http://api/fotos/1.jpg');
    expect(container.querySelector('img')).toHaveAttribute('alt', 'Vista pro vale');
  });

  it('volta para o placeholder com a legenda se a foto não carregar', () => {
    const { container } = render(<ImageSlot caption="Vista pro vale" src="http://api/fotos/quebrada.jpg" />);
    fireEvent.error(container.querySelector('img')!);
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByText('Vista pro vale')).toBeInTheDocument();
  });

  it('sem src mostra o placeholder', () => {
    const { container } = render(<ImageSlot caption="O Banquete" />);
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByText('O Banquete')).toBeInTheDocument();
  });
});
