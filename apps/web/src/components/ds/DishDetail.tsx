'use client';

import { useRef, useState } from 'react';
import {
  checkPrototypeConfiguration, getPrototypeQuantityLimit, getPrototypeUnitPriceCents,
  type PrototypeConfiguration, type PrototypeMenuItem,
} from '@koma-b2c/domain';
import { DishArt } from './DishCard';
import { formatMoney } from './formatMoney';
import { IngredientTag } from './IngredientTag';
import { KomaIcon } from './KomaIcon';
import { LocalDialog } from './LocalDialog';
import { LocalSheetHandle } from './LocalSheetHandle';
import { QuantityStepper } from './QuantityStepper';

export interface ConfiguredDish {
  itemId: string;
  configuration: PrototypeConfiguration;
  quantity: number;
}

interface DishDetailProps {
  item: PrototypeMenuItem;
  restaurantName: string;
  orderingAvailable: boolean;
  orderingUnavailableReason?: string;
  onClose: () => void;
  onRegister?: () => void;
  onAdd: (payload: ConfiguredDish) => void;
}

export function DishDetail({ item, restaurantName, orderingAvailable, orderingUnavailableReason, onClose, onAdd, onRegister }: DishDetailProps) {
  const [sizeId, setSizeId] = useState<string>();
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const submitted = useRef(false);

  const required = item.requiredAddonGroup;
  const config = { sizeId, addonIds };
  const quantityLimit = getPrototypeQuantityLimit(item);
  const available = orderingAvailable && quantityLimit > 0;
  const canAdd = available && !checkPrototypeConfiguration(item, config);
  const total = getPrototypeUnitPriceCents(item, config) * quantity;

  function selectAddon(id: string, singleChoice: boolean) {
    setAddonIds((previous) => {
      if (singleChoice) return [...previous.filter((selected) => !required?.optionIds.includes(selected)), id];
      return previous.includes(id) ? previous.filter((value) => value !== id) : [...previous, id];
    });
  }

  function handleAdd() {
    if (!canAdd || submitted.current) return;
    submitted.current = true;
    onAdd({ itemId: item.id, configuration: config, quantity });
    onClose();
  }

  return (
    <LocalDialog label={item.name} onClose={onClose} sheet>
      <LocalSheetHandle onDismiss={onClose} />
      <div className="local-detail-art">
        <DishArt item={item} />
        <button type="button" aria-label="Fechar" className="local-icon-button" onClick={onClose}>
          <KomaIcon name="close" size={22} />
        </button>
      </div>

      <div className="local-detail-content">
        <div>
          <p>{restaurantName}</p>
          <h2>{item.name}</h2>
          <p>{item.description}</p>
        </div>
        {item.ingredients && item.ingredients.length > 0 && (
          <div style={{ display: 'grid', gap: 6 }}>
            <strong>Ingredientes cadastrados</strong>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {item.ingredients.map((ingredient) => <IngredientTag key={ingredient} label={ingredient} />)}
            </div>
          </div>
        )}
        {available && !!item.sizes?.length && (
          <fieldset>
            <legend>Escolha o tamanho</legend>
            {item.sizes.map((option) => (
              <label className="local-choice" key={option.id}>
                <span>
                  <input type="radio" name="dish-size" checked={sizeId === option.id} onChange={() => setSizeId(option.id)} />
                  {option.label}
                </span>
                {option.priceDeltaCents > 0 && <span className="koma-num">+ {formatMoney(option.priceDeltaCents)}</span>}
              </label>
            ))}
          </fieldset>
        )}
        {available && required && (
          <fieldset>
            <legend>{required.label}</legend>
            {item.addons?.filter((option) => required.optionIds.includes(option.id)).map((option) => (
              <label className="local-choice" key={option.id}>
                <span>
                  <input type="radio" name="dish-required-addon" checked={addonIds.includes(option.id)} onChange={() => selectAddon(option.id, true)} />
                  {option.label}
                </span>
                {option.priceDeltaCents > 0 && <span className="koma-num">+ {formatMoney(option.priceDeltaCents)}</span>}
              </label>
            ))}
          </fieldset>
        )}
        {available && item.addons?.some((option) => !required?.optionIds.includes(option.id)) && (
          <fieldset>
            <legend>Adicionais opcionais</legend>
            {item.addons.filter((option) => !required?.optionIds.includes(option.id)).map((option) => (
              <label className="local-choice" key={option.id}>
                <span>
                  <input type="checkbox" checked={addonIds.includes(option.id)} onChange={() => selectAddon(option.id, false)} />
                  {option.label}
                </span>
                <span className="koma-num">+ {formatMoney(option.priceDeltaCents)}</span>
              </label>
            ))}
          </fieldset>
        )}
        {available ? (
          <div className="local-detail-actions">
            <QuantityStepper
              qty={quantity}
              itemName={item.name}
              onDecrement={() => setQuantity((value) => Math.max(1, value - 1))}
              onIncrement={() => setQuantity((value) => Math.min(quantityLimit, value + 1))}
              decrementDisabled={quantity === 1}
              incrementDisabled={quantity >= quantityLimit}
            />
            <button type="button" className="koma-btn" disabled={!canAdd} onClick={handleAdd}>
              Adicionar <span className="koma-num">{formatMoney(total)}</span>
            </button>
          </div>
        ) : (
          <p>{orderingAvailable ? 'Item indisponível para pedido.' : (orderingUnavailableReason ?? 'Restaurante com pedidos indisponíveis agora.')}</p>
        )}
        {onRegister && <button type="button" className="local-text-button" onClick={onRegister}>
          <KomaIcon name="journal" size={18} /> Registrar no diário
        </button>}
      </div>
    </LocalDialog>
  );
}
