import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchBar } from './SearchBar.tsx';
import type { SearchQuery } from '../types.ts';

function renderSearchBar() {
  const onSearch = vi.fn<(query: SearchQuery) => void>();
  const user = userEvent.setup();
  render(<SearchBar onSearch={onSearch} />);
  return {
    onSearch,
    user,
    input: screen.getByRole('textbox', { name: /city/iu }),
    select: screen.getByRole('combobox', { name: /units/iu }),
    button: screen.getByRole('button', { name: 'Search' }),
  };
}

describe('SearchBar', () => {
  it('sends the city and default units when Search is clicked', async () => {
    const { user, input, button, onSearch } = renderSearchBar();
    await user.type(input, 'Paris');
    await user.click(button);
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith({ city: 'Paris', units: 'metric' });
  });

  it('submits when Enter is pressed in the city field', async () => {
    const { user, input, onSearch } = renderSearchBar();
    await user.type(input, 'Paris{Enter}');
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith({ city: 'Paris', units: 'metric' });
  });

  it('trims spaces around the city', async () => {
    const { user, input, button, onSearch } = renderSearchBar();
    await user.type(input, '  Paris  ');
    await user.click(button);
    expect(onSearch).toHaveBeenCalledWith({ city: 'Paris', units: 'metric' });
  });

  it('does not search when the city is only spaces', async () => {
    const { user, input, button, onSearch } = renderSearchBar();
    await user.type(input, '   ');
    await user.click(button);
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('does not search when the city is empty', async () => {
    const { user, button, onSearch } = renderSearchBar();
    await user.click(button);
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('sends imperial units when Imperial is picked', async () => {
    const { user, input, select, button, onSearch } = renderSearchBar();
    await user.type(input, 'Paris');
    await user.selectOptions(select, 'imperial');
    await user.click(button);
    expect(onSearch).toHaveBeenCalledWith({ city: 'Paris', units: 'imperial' });
  });

  it('sends metric again after switching back from Imperial', async () => {
    const { user, input, select, button, onSearch } = renderSearchBar();
    await user.type(input, 'Paris');
    await user.selectOptions(select, 'imperial');
    await user.selectOptions(select, 'metric');
    await user.click(button);
    expect(onSearch).toHaveBeenCalledWith({ city: 'Paris', units: 'metric' });
  });

  it('shows the typed text in the input', async () => {
    const { user, input } = renderSearchBar();
    await user.type(input, 'Paris');
    expect(input).toHaveValue('Paris');
  });
});
