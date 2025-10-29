import numeral from 'numeral';
import CurrencyFlag from 'react-currency-flags';
import { useState, useEffect, useCallback } from 'react';

import { alpha } from '@mui/system';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import { getImageSrc } from 'src/utils/get-image-src';

import { financeApi } from 'src/api/finance';

import Iconify from 'src/components/iconify';
import SvgColor from 'src/components/svg-color';
import { useSnackbar } from 'src/components/snackbar';

function formatCryptoPrice(price) {
  if (!price || !Number.isFinite(price)) {
    return '0';
  }

  if (Number.isInteger(price)) {
    return numeral(price).format('0,0');
  }
  if (price >= 1 && price < 10) {
    return price.toFixed(5);
  }
  if (price > 10) {
    return numeral(price).format('0,0.000');
  }

  const str = price.toString();
  
  if (str.includes('e-') || str.includes('E-')) {
    const fixedStr = price.toFixed(20);
    const trimmed = fixedStr.replace(/0+$/, '');
    const nonZeroIndex = trimmed.search(/[^0.]/);
    
    if (nonZeroIndex === -1 || nonZeroIndex < 2) {
      return '0.00000';
    }
    
    const significantPart = trimmed.slice(nonZeroIndex, nonZeroIndex + 5);
    const leadingZeros = nonZeroIndex - 2;
    return `0.${'0'.repeat(leadingZeros)}${significantPart}`;
  }

  const nonZeroIndex = str.search(/[^0.]/);
  
  if (nonZeroIndex === -1 || nonZeroIndex < 2) {
    return '0.00000';
  }

  const significantDigits = str.slice(nonZeroIndex, nonZeroIndex + 5);
  return `0.${'0'.repeat(nonZeroIndex - 2)}${significantDigits}`;
}

// ----------------------------------------------------------------------

export default function TerminalEntity({
  market,
  entity,
  mutate,
  setLastPrice,
  selected,
  onClick = () => {},
}) {
  const { enqueueSnackbar } = useSnackbar();

  const [price, setPrice] = useState(entity?.current_value);
  const [diff, setDiff] = useState('');
  const [status, setStatus] = useState({
    id: undefined,
    loading: false,
  });

  useEffect(() => {
    if (entity && price) {
      const diffResult = (Number(entity?.current_value) * 100) / Number(price);
      const diffValue = diffResult - 100;
      setDiff(diffValue);
    }
  }, [entity, price]);

  useEffect(() => {
    if (entity?.current_value) {
      setPrice(parseFloat(Number(entity?.current_value)));
      if (selected) {
        setLastPrice({
          price: parseFloat(Number(entity?.current_value)),
          ticker: `${entity?.base_currency_symbol}-${entity?.currency_symbol}`,
        });
      }
    }
  }, [entity, selected]);

  const handleTickerFavorite = useCallback(
    async (e) => {
      e.stopPropagation();
      try {
        setStatus({ id: entity?.id, loading: true });
        if (entity && entity.favoriete) {
          await financeApi.removeFavoriteTicker(entity?.id);
          setTimeout(() => {
            setStatus({ id: undefined, loading: false });
            enqueueSnackbar('Ticker is removed from favorites!');
          }, 1000);
        } else {
          await financeApi.addFavoriteTicker({ ticker_id: entity?.id });
          setTimeout(() => {
            setStatus({ id: undefined, loading: false });
            enqueueSnackbar('Ticker is added to favorites!');
          }, 1000);
        }
        mutate();
      } catch (error) {
        console.error('error: ', error);
        setTimeout(() => setStatus({ id: undefined, loading: false }), 1000);
      }
    },
    [entity, mutate]
  );

  const getCurrencySymbol = (baseSymbol, symbol) => {
    switch (baseSymbol) {
      case 'XAU':
        return 'Gold';
      case 'XAG':
        return 'Silver';
      case 'XPD':
        return 'Palladium';
      case 'XPT':
        return 'Platinum';
      case 'XAL':
        return 'Aluminium';
      case 'UKOIL':
        return 'Brent Crude Oil';
      case 'USOIL':
        return 'Crude Oil';
      case 'USCCA':
        return 'Cocoa';
      case 'USCFE':
        return 'Coffee';
      case 'XNG':
        return 'Natural Gas';
      case 'CPPR':
        return 'Copper';
      case 'CTTN':
        return 'Cotton';
      case 'NAC':
        return 'NASDAQ 100';
      case 'DJI':
        return 'DOW JONES INDUSTRIAL 30';
      case 'RUSS2000':
        return 'Russel 2000';
      case 'UKC':
        return 'UK 100';
      case 'AXC':
        return 'Australia 200';
      case 'SWI20':
        return 'Switzerland 20';
      case 'SPC':
        return 'US SPC 500';
      case 'JPC':
        return 'Japan 225';
      case 'FRC':
        return 'France 40';
      case 'CHC':
        return 'China A50';
      case 'ES35':
        return 'Spain 35';
      default:
        return `${baseSymbol}-${symbol}`;
    }
  };

  return (
    <Tooltip title={`${entity?.base_currency_name} - ${entity?.currency_name}`}>
      <Stack
        direction="column"
        onClick={onClick}
        sx={{
          cursor: 'pointer',
          ...(selected && {
            backgroundColor: (theme) => alpha(theme.palette.primary.main, 0.09),
          }),
          ...(!selected && {
            backgroundColor: (theme) => theme.palette.background.paper,
            '&:hover': {
              backgroundColor: (theme) => alpha(theme.palette.primary.main, 0.06),
            },
          }),
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          px={1}
          gap={1}
          width={1}
        >
          <Stack direction="row" alignItems="center" gap={1} py={1}>
            {market !== 'forex' && (
              <img
                src={getImageSrc(entity?.base_currency_symbol)}
                alt="Currency logo"
                height={20}
                width={20}
              />
            )}
            {market === 'forex' && (
              <>
                <CurrencyFlag currency={entity?.base_currency_symbol ?? ''} width={20} />
                <CurrencyFlag currency={entity?.currency_symbol ?? ''} width={20} />
                <Typography component="span" sx={{ fontSize: 13.5, minWidth: 72 }}>
                  {entity?.base_currency_symbol}-{entity?.currency_symbol}
                </Typography>
              </>
            )}
            {market === 'crypto' && (
              <Typography sx={{ fontSize: 13.5, minWidth: 72 }}>
                {entity?.base_currency_name}
              </Typography>
            )}

            {market !== 'crypto' && market !== 'forex' && (
              <Typography component="span" sx={{ fontSize: 13.5, minWidth: 72 }}>
                {getCurrencySymbol(entity?.base_currency_symbol, entity?.currency_symbol)}
              </Typography>
            )}
          </Stack>
          <Stack direction="row" alignItems="center" gap={1}>
            <Stack direction="row" alignItems="center" gap={0.5}>
              {diff >= 0 ? (
                <Iconify icon="ph:arrow-up" width={18} sx={{ color: 'success.main' }} />
              ) : (
                <Iconify icon="ph:arrow-down" width={18} sx={{ color: 'error.main' }} />
              )}
              <Typography
                sx={{
                  pl: 0.5,
                  fontWeight: 600,
                  fontSize: 13,
                  color: 'text.primary',
                }}
              >
                {formatCryptoPrice(price)}
              </Typography>
            </Stack>
            <Typography
              className="percentage-text"
              sx={{
                fontWeight: 600,
                fontSize: '13px',
                color: `${entity?.changes < 0 ? 'error.main' : 'success.main'}`,
              }}
            >
              {entity?.changes > 0 ? '+' : ''}
              {numeral(entity?.changes).format('0,0.00')}%
            </Typography>
            {status?.id === entity?.id && status?.loading ? (
              <CircularProgress size={16} />
            ) : (
              <SvgColor
                onClick={handleTickerFavorite}
                sx={{
                  width: 16,
                  height: 16,
                  cursor: 'pointer',
                  color: entity?.favoriete ? '#ffc107' : 'text.disabled',
                }}
                src="/assets/icons/market/favorites.svg"
              />
            )}
          </Stack>
        </Stack>
        <Divider sx={{ borderStyle: 'dashed' }} />
      </Stack>
    </Tooltip>
  );
}
