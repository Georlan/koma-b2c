import type { Page, Locator } from '@playwright/test';

const NUMBERS: Record<string, number> = { 'Limoeiro do Norte': 120, Russas: 240, 'Tabuleiro do Norte': 360 };

export async function setKomiBrowseAddress(picker: Locator, city: string) {
  const number = NUMBERS[city];
  if (!number) throw new Error('Unknown synthetic address: ' + city);
  await picker.getByRole('textbox', { name: 'Buscar por endereço' }).fill(`Rua Exemplo, ${number}, ${city}`);
  await picker.getByRole('button', { name: 'Buscar', exact: true }).click();
  await picker.getByRole('button', { name: new RegExp(`Rua Exemplo, ${number} · ${city}`) }).click();
}

export async function selectKomiCity(page: Page, label: string) {
  await page.getByRole('button', { name: /^Cidade, / }).click();
  const picker = page.getByRole('dialog', { name: 'Localização para explorar' });
  if (label === 'Todas as cidades') await picker.getByRole('button', { name: 'Explorar todo o catálogo' }).click();
  else await setKomiBrowseAddress(picker, label);
}
