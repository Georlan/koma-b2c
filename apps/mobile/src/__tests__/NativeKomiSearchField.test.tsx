import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { NativeKomiSearchField } from '../components/NativeKomiSearchField';

describe.each(['light', 'dark'] as const)('Busca KÔMI no tema %s', theme => {
  test.each(['home', 'guide', 'menu'] as const)('limpa o texto pelo botão próprio no contexto %s', async variant => {
    const clear = variant === 'menu' ? 'Limpar busca no cardápio' : variant === 'home' ? 'Limpar busca de restaurantes' : 'Limpar busca';
    function Search() {
      const [value, setValue] = useState('');
      return <NativeKomiSearchField theme={theme} variant={variant} value={value} onChange={setValue}
        label="Buscar restaurantes" placeholder="Buscar restaurantes" />;
    }
    await render(<Search />);
    const input = screen.getByLabelText('Buscar restaurantes');
    expect(input).toHaveProp('clearButtonMode', 'never');
    expect(screen.queryByRole('button', { name: clear })).toBeNull();
    await fireEvent.changeText(input, 'Açaí');
    expect(input).toHaveDisplayValue('Açaí');
    await fireEvent.press(screen.getByRole('button', { name: clear }));
    expect(input).toHaveDisplayValue('');
    expect(screen.queryByRole('button', { name: clear })).toBeNull();
  });
});
