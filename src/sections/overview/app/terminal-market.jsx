import numeral from 'numeral';
import React, { useMemo, useState, useEffect } from 'react';

import { styled } from '@mui/system';
import Card from '@mui/material/Card';
import Badge from '@mui/material/Badge';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import LoadingButton from '@mui/lab/LoadingButton';
import ToggleButton from '@mui/material/ToggleButton';
import InputAdornment from '@mui/material/InputAdornment';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { Select, Tooltip, MenuItem, OutlinedInput } from '@mui/material';

import { useLocalDomainInfo } from 'src/hooks/use-local-domain-info';

import { getImageSrc } from 'src/utils/get-image-src';
import { formatNumber } from 'src/utils/format-number';

import { useTranslate } from 'src/locales';
import { useAuthContext } from 'src/auth/hooks';
import { financeApi, useGetTicker } from 'src/api/finance';

import Iconify from 'src/components/iconify';
import SvgColor from 'src/components/svg-color';
import Scrollbar from 'src/components/scrollbar';
import { useSnackbar } from 'src/components/snackbar';
import TickerInfoModal from 'src/components/ticker-info';

import { getCurrenciesList } from 'src/sections/wallet/banking-modal';

const CustomTextField = styled(TextField)({
  '& input::placeholder': {
    textAlign: 'center',
  },
  '& input': {
    textAlign: 'center',
  },
});

export function TerminalMarketCard({ ticker, lastPrice, positionMutate, mobile }) {
  const { user, tradingAccount, accounts } = useAuthContext();
  const { enqueueSnackbar } = useSnackbar();
  const { ticker: fetchedTicker, isLoading } = useGetTicker(ticker?.id, {
    trading_account_id: tradingAccount || localStorage.getItem('trading_account'),
  });
  const { domainData } = useLocalDomainInfo();
  const currencies = getCurrenciesList(domainData);

  const { t } = useTranslate();

  const [leverage, setLeverage] = useState();
  const [isLeverageCustom, setIsLeverageCustom] = useState(false);
  const [sl, setSl] = useState('');
  const [tp, setTp] = useState('');
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState('');
  const [unit, setUnit] = useState('');
  const [lot, setLot] = useState('');
  const [disabledRate, setDisabledRate] = useState(true);
  const [disabledButton, setDisabledButton] = useState(true);
  const [sellPrice, setSellPrice] = useState();
  const [buyPrice, setBuyPrice] = useState();
  const [marketPrice, setMarketPrice] = useState('');
  const [actionLoading, setActionLoading] = useState({ type: undefined, loading: false });
  const [isCalculations, setIsCalculations] = useState(false);
  const [isCalculationBuy, setIsCalculationBuy] = useState(true);
  const [calculationLeverage, setCalculationLeverage] = useState(1);
  const [entryPrice, setEntryPrice] = useState();
  const [tickerModalOpen, setTickerModalOpen] = useState(false);
  const [positionType, setPositionType] = useState('amount');

  const [requiredMarginApi, setRequiredMarginApi] = useState('');
  const [requiredMarginApiCalculation, setRequiredMarginApiCalculation] = useState('');
  const [tpError, setTpError] = useState('');
  const [slError, setSlError] = useState('');

  const handleSwitchValue = (isPlus, key) => {
    if (isPlus) {
      switch (key) {
        case 'rate':
          setRate(Number(Number(rate) + 1).toFixed(2));
          break;
        case 'amount':
          setAmount(Number(Number(amount) + 10));
          break;
        case 'unit':
          setUnit(Number(Number(unit) + 10));
          break;
        case 'lot':
          setLot(Number(Number(lot) + 1));
          break;
        case 'sl':
          setSl(Number(Number(sl) + 1));
          break;
        case 'tp':
          setTp(Number(Number(tp) + 1));
          break;
        case 'leverage':
          setLeverage(Number(Number(leverage) + 1));
          break;
        default:
      }
    } else {
      switch (key) {
        case 'rate':
          if (Number(rate) >= 2) setRate(Number(Number(rate) - 1).toFixed(2));
          break;
        case 'amount':
          if (Number(amount) >= 20) setAmount(Number(Number(amount) - 10));
          break;
        case 'unit':
          if (Number(unit) >= 20) setUnit(Number(Number(unit) - 10));
          break;
        case 'lot':
          if (Number(lot) >= 2) setLot(Number(Number(lot) - 1));
          break;
        case 'sl':
          if (Number(sl) >= 2) setSl(Number(Number(sl) - 1));
          break;
        case 'tp':
          if (Number(tp) >= 2) setTp(Number(Number(tp) - 1));
          break;
        case 'leverage':
          if (Number(leverage) >= 2) setLeverage(Number(Number(leverage) - 1));
          break;
        default:
      }
    }
  };

  const leveragedAmount = useMemo(() => {
    if (positionType === 'amount') {
      if (fetchedTicker?.l_leverage_type === 1) {
        const value =
          Number(amount) *
          Number(fetchedTicker?.l_leverage_amount)
        return numeral(value).format('0,0.00');
      }
      const value = Number(amount) * Number(leverage) * fetchedTicker?.client_currency;
      return numeral(value).format('0,0.00');
    }
    if (positionType === 'units') {
      if (fetchedTicker?.l_leverage_type === 1) {
        const value =
          Number(unit) *
          Number(fetchedTicker?.l_leverage_amount) *
          fetchedTicker?.client_currency;
        return numeral(value).format('0,0.00');
      }
      const value =
        Number(unit) *
        Number(leverage) *
        fetchedTicker?.client_currency;
      return numeral(value).format('0,0.00');
  }
  if (positionType === 'lot') {
    if (fetchedTicker?.l_leverage_type === 1) {
      const value =
        Number(lot) * Number(fetchedTicker?.lot_size) *
        Number(marketPrice || fetchedTicker?.current_value) *
        fetchedTicker?.client_currency;
        return numeral(value).format('0,0.00');
    }
    const value =
      Number(lot) * Number(fetchedTicker?.lot_size) *
      Number(marketPrice || fetchedTicker?.current_value) *
      fetchedTicker?.client_currency;
    return numeral(value).format('0,0.00');
  }
  }, [amount, leverage, fetchedTicker, positionType, unit, marketPrice, lot]);

  const calculationLeveragedAmount = useMemo(() => {
    if (positionType === 'amount') {
      const value =
        Number(amount) * Number(calculationLeverage) * fetchedTicker?.client_currency;
      return value;
    }
    if (positionType === 'units') {
      const value =
        Number(unit) *
        Number(entryPrice) *
        Number(calculationLeverage) *
        fetchedTicker?.client_currency;
      return numeral(value).format('0,0.00');
    }
    if (positionType === 'lot') {
      const value =
        Number(lot) * Number(fetchedTicker?.lot_size) *
        Number(entryPrice) *
        Number(calculationLeverage) *
        fetchedTicker?.client_currency;
      return numeral(value).format('0,0.00');
    }
  }, [
    amount,
    calculationLeverage,
    positionType,
    unit,
    lot,
    entryPrice,
    fetchedTicker?.client_currency,
    fetchedTicker?.lot_size,
  ]);

  const calculationDivideLeveragedAmount = useMemo(() => {
    if (positionType === 'amount') {
      const value = Number(amount);
      return value;
    }
    if (positionType === 'units') {
      const value =
        ((Number(unit) * Number(entryPrice)) / Number(calculationLeverage)) *
        fetchedTicker?.client_currency;
      return numeral(value).format('0,0.00');
    }
    if (positionType === 'lot') {
      const value =
        ((Number(lot) * Number(fetchedTicker?.lot_size) * Number(entryPrice)) / Number(calculationLeverage)) *
        fetchedTicker?.client_currency;
      return numeral(value).format('0,0.00');
    }
  }, [
    amount,
    calculationLeverage,
    positionType,
    unit,
    lot,
    entryPrice,
    fetchedTicker?.client_currency,
    fetchedTicker?.lot_size,
  ]);

  const price = useMemo(() => {
    if (marketPrice) {
      return numeral(marketPrice).format('0,0.00');
    }
    if (fetchedTicker) {
      return fetchedTicker?.current_value;
    }
    return 1;
  }, [fetchedTicker, marketPrice]);

  const themeSetting = useMemo(() => {
    if (domainData?.internal_brand) {
      const settings = domainData?.internal_brand?.theme_setting
        ? JSON.parse(domainData?.internal_brand?.theme_setting)
        : {};
      return settings;
    }
    return null;
  }, [domainData?.internal_brand]);

  useEffect(() => {
    if (themeSetting) {
      if (themeSetting?.enable_position_amount !== false) {
        setPositionType('amount');
      } else if (themeSetting?.enable_position_units !== false) {
        setPositionType('units');
      } else if (themeSetting?.enable_position_lot_size !== false) {
        setPositionType('lot');
      }
    }
  }, [themeSetting, domainData?.internal_brand]);

  const handleCreatePosition = async (posType) => {
    setActionLoading({ type: posType, loading: true });
    try {
      if (leveragedAmount < 1) {
        enqueueSnackbar('Minimum leveraged amount is 1 USD', { variant: 'warning' });
        setActionLoading({ type: undefined, loading: false });
        return;
      }

      if (
        fetchedTicker?.l_leverage_type === 2 &&
        Number(leverage) > Number(fetchedTicker.l_leverage_amount)
      ) {
        enqueueSnackbar(`Leverage should not be higher than ${fetchedTicker.l_leverage_amount}`, {
          variant: 'warning',
        });
        setActionLoading({ type: undefined, loading: false });
        return;
      }

      // Validate TP and SL based on position type
      const currentPrice = Number(marketPrice || fetchedTicker?.current_value);
      
      if (posType === 1) { // BUY position
        if (tp && Number(tp) <= currentPrice) {
          enqueueSnackbar('Take Profit must be higher than current price for BUY positions', { variant: 'error' });
          setActionLoading({ type: undefined, loading: false });
          return;
        }
        if (sl && Number(sl) >= currentPrice) {
          enqueueSnackbar('Stop Loss must be lower than current price for BUY positions', { variant: 'error' });
          setActionLoading({ type: undefined, loading: false });
          return;
        }
      } else if (posType === 2) { // SELL position
        if (tp && Number(tp) >= currentPrice) {
          enqueueSnackbar('Take Profit must be lower than current price for SELL positions', { variant: 'error' });
          setActionLoading({ type: undefined, loading: false });
          return;
        }
        if (sl && Number(sl) <= currentPrice) {
          enqueueSnackbar('Stop Loss must be higher than current price for SELL positions', { variant: 'error' });
          setActionLoading({ type: undefined, loading: false });
          return;
        }
      }

      const data = {};
      data.ticker_id = ticker.id;
      if (positionType === 'amount') data.amount = amount;
      if (positionType !== 'amount') data.unit = unit;
      if (positionType === 'lot') data.unit = Number(lot) * Number(fetchedTicker?.lot_size || 1);
      if (!disabledRate) data.set_rate = rate;
      if (sl) data.sl = sl;
      if (tp) data.tp = tp;
      data.position_type = posType;
      if (fetchedTicker?.l_leverage_type === 1) {
        data.leverage = fetchedTicker.l_leverage_amount;
      } else {
        data.leverage = leverage;
      }
      if (tradingAccount) {
        data.trading_account_id = tradingAccount;
      } else {
        data.trading_account_id = localStorage.getItem('trading_account');
      }
      await financeApi.createPosition(data);
      // positionMutate();
      setTimeout(() => {
        setActionLoading({ type: undefined, loading: false });
        enqueueSnackbar('Position is created successfully!');
        playNotification();
      }, 1000);
    } catch (error) {
      console.error('error: ', error);
      enqueueSnackbar(error, { variant: 'error' });
      setActionLoading({ type: undefined, loading: false });
    }
  };

  useEffect(() => {
    setMarketPrice('');
    setSl('');
    setTp('');
    setAmount('');
    setRate('');
    setUnit('');
    setLot('');
    setDisabledButton(true);
    setSellPrice('');
    setBuyPrice('');
    setIsCalculations(false);
    setIsCalculationBuy(true);
    setCalculationLeverage(1);
    setEntryPrice(fetchedTicker?.current_value);
    setTpError('');
    setSlError('');
  }, [fetchedTicker?.id]);

  useEffect(() => {
    const priceValue =
      lastPrice &&
      lastPrice?.ticker ===
        `${fetchedTicker?.base_currency_symbol}-${fetchedTicker?.currency_symbol}`
        ? Number(lastPrice?.price)
        : Number(fetchedTicker?.current_value);

    if (
      buyPrice &&
      lastPrice?.ticker !==
        `${fetchedTicker?.base_currency_symbol}-${fetchedTicker?.currency_symbol}`
    ) {
      if (!fetchedTicker?.current_value) return;
      if (fetchedTicker?.l_spread_on === 1 || fetchedTicker?.l_spread_on === 3) {
        setBuyPrice(
          parseFloat(
            Number(fetchedTicker?.current_value + Number(fetchedTicker?.l_spread)).toFixed(5)
          )
        );
      } else {
        setBuyPrice(parseFloat(fetchedTicker?.current_value.toFixed(5)));
      }
      return;
    }

    if (fetchedTicker?.l_spread_on === 1 || fetchedTicker?.l_spread_on === 3) {
      setBuyPrice(parseFloat(Number(priceValue + Number(fetchedTicker?.l_spread)).toFixed(5)));
    } else {
      setBuyPrice(parseFloat(priceValue.toFixed(5)));
    }
  }, [lastPrice, fetchedTicker, buyPrice]);

  useEffect(() => {
    const priceValue =
      lastPrice &&
      lastPrice?.ticker ===
        `${fetchedTicker?.base_currency_symbol}-${fetchedTicker?.currency_symbol}`
        ? Number(lastPrice?.price)
        : Number(fetchedTicker?.current_value);

    if (
      sellPrice &&
      lastPrice?.ticker !==
        `${fetchedTicker?.base_currency_symbol}-${fetchedTicker?.currency_symbol}`
    ) {
      if (!fetchedTicker?.current_value) return;
      if (fetchedTicker?.l_spread_on === 2 || fetchedTicker?.l_spread_on === 3) {
        setSellPrice(
          parseFloat(
            Number(fetchedTicker?.current_value - Number(fetchedTicker?.l_spread)).toFixed(5)
          )
        );
      } else {
        setSellPrice(parseFloat(fetchedTicker?.current_value.toFixed(5)));
      }
      return;
    }

    if (fetchedTicker?.l_spread_on === 2 || fetchedTicker?.l_spread_on === 3) {
      setSellPrice(parseFloat(Number(priceValue - Number(fetchedTicker?.l_spread)).toFixed(5)));
    } else {
      setSellPrice(parseFloat(priceValue.toFixed(5)));
    }
  }, [lastPrice, fetchedTicker, sellPrice]);

  useEffect(() => {
    if (fetchedTicker && lastPrice) {
      const priceValue =
        lastPrice &&
        lastPrice?.ticker ===
          `${fetchedTicker?.base_currency_symbol}-${fetchedTicker?.currency_symbol}`
          ? Number(lastPrice?.price)
          : Number(fetchedTicker?.current_value);
      setMarketPrice(parseFloat(Number(priceValue).toFixed(5)));
    }
  }, [lastPrice, fetchedTicker]);

  useEffect(() => {
    if ((leverage || fetchedTicker?.l_leverage_type === 1) && (amount || unit || lot) && ((!disabledRate && rate) || disabledRate)) {
      setDisabledButton(false);
    } else {
      setDisabledButton(true);
    }
  }, [leverage, amount, rate, unit, lot, disabledRate, fetchedTicker]);

  useEffect(() => {
    if (fetchedTicker?.l_leverage_type === 2) {
      setLeverage(1);
    }
  }, [fetchedTicker])

  useEffect(() => {
    if (leverage) setCalculationLeverage(leverage);
  }, [leverage]);

  const profitFromTp = useMemo(() => {
    if (isCalculationBuy) {
      if (positionType === 'amount' && amount) {
        return numeral(
          Number(amount / entryPrice) *
            (Number(tp) - Number(entryPrice)) *
            fetchedTicker?.client_currency_value *
            calculationLeverage
        ).format('0,0.000').replace(/\.?0+$/, '');
      }
      if (positionType === 'units' && unit) {
        return numeral(
          (Number(tp) - Number(entryPrice)) * Number(unit) * Number(fetchedTicker?.client_currency_value) * Number(calculationLeverage)
        ).format('0,0.000').replace(/\.?0+$/, '');
      }
      if (positionType === 'lot' && lot) {
        return numeral(
          (Number(tp) - Number(entryPrice)) * Number(lot) * Number(fetchedTicker?.lot_size) * Number(fetchedTicker?.client_currency_value) * Number(calculationLeverage)
        ).format('0,0.000').replace(/\.?0+$/, '');
      }
    } else {
      if (positionType === 'amount' && amount) {
        return numeral(
          Number(amount / entryPrice) *
            (Number(entryPrice) - Number(tp)) *
            fetchedTicker?.client_currency_value *
            calculationLeverage
        ).format('0,0.000').replace(/\.?0+$/, '');
      }
      if (positionType === 'units' && unit) {
        return numeral(
          (Number(entryPrice) - Number(tp)) * Number(unit) * Number(fetchedTicker?.client_currency_value) * Number(calculationLeverage)
        ).format('0,0.000').replace(/\.?0+$/, '');
      }
      if (positionType === 'lot' && lot) {
        return numeral(
          (Number(entryPrice) - Number(tp)) * Number(lot) * Number(fetchedTicker?.lot_size) * Number(fetchedTicker?.client_currency_value) * Number(calculationLeverage)
        ).format('0,0.000').replace(/\.?0+$/, '');
      }
    }
    return null;
  }, [
    amount,
    unit,
    lot,
    entryPrice,
    calculationLeveragedAmount,
    isCalculationBuy,
    positionType,
    tp,
    fetchedTicker?.client_currency_value,
    fetchedTicker?.lot_size,
  ]);

  const lossFromSl = useMemo(() => {
    if (isCalculationBuy) { 
      if (positionType === 'amount' && amount) {
        return numeral(
          Number(amount / entryPrice) *
            (Number(entryPrice) - Number(sl)) *
            Number(calculationLeverage) *
            fetchedTicker?.client_currency_value
        ).format('0,0.000').replace(/\.?0+$/, '');
      }
      if (positionType === 'units' && unit) {
        return numeral(
          (Number(entryPrice) - Number(sl)) * Number(unit) * Number(fetchedTicker?.client_currency_value) * Number(calculationLeverage)
        ).format('0,0.000').replace(/\.?0+$/, '');
      }
      if (positionType === 'lot' && lot) {
        return numeral(
          (Number(entryPrice) - Number(sl)) * Number(lot) * Number(fetchedTicker?.lot_size) * Number(fetchedTicker?.client_currency_value) * Number(calculationLeverage)
        ).format('0,0.000').replace(/\.?0+$/, '');
      }
    } else {
      if (positionType === 'amount' && amount) {
        return numeral(
          Number(amount / entryPrice) *
            (Number(sl) - Number(entryPrice)) *
            Number(calculationLeverage) *
            fetchedTicker?.client_currency_value
        ).format('0,0.000').replace(/\.?0+$/, '');
      }
      if (positionType === 'units' && unit) {
        return numeral(
          (Number(sl) - Number(entryPrice)) * Number(unit) * Number(fetchedTicker?.client_currency_value) * Number(calculationLeverage)
        ).format('0,0.000').replace(/\.?0+$/, '');
      }
      if (positionType === 'lot' && lot) {
        return numeral(
          (Number(sl) - Number(entryPrice)) * Number(lot) * Number(fetchedTicker?.lot_size) * Number(fetchedTicker?.client_currency_value) * Number(calculationLeverage)
        ).format('0,0.000').replace(/\.?0+$/, '');
      }
    }
    return null;
  }, [
    calculationLeverage,
    amount,
    unit,
    lot,
    entryPrice,
    calculationLeveragedAmount,
    isCalculationBuy,
    positionType,
    sl,
    fetchedTicker?.client_currency_value,
    fetchedTicker?.lot_size,
  ]);

  const roeLoss = useMemo(() => {
    if (!sl) return 'NA';

    if (positionType === 'amount' && amount) {
      return numeral(Number(lossFromSl / amount) * 100 * -1).format('0,0.00').replace(/\.?0+$/, '');
    }
    if (positionType === 'units' && unit) {
      return numeral(Number((Number(sl) - Number(entryPrice)) / Number(entryPrice) * Number(unit) * 100)).format('0,0.00').replace(/\.?0+$/, '');
    }
    if (positionType === 'lot' && lot) {
      return numeral(Number((Number(sl) - Number(entryPrice)) / Number(entryPrice) * Number(lot) * Number(fetchedTicker?.lot_size) * 100)).format('0,0.00').replace(/\.?0+$/, '');
    }
  }, [
    amount,
    unit,
    lot,
    sl,
    positionType,
    lossFromSl,
    fetchedTicker?.lot_size,
  ]);

  const roeProfit = useMemo(() => {
    if (!tp) return 'NA';
    if (positionType === 'amount' && amount) {
      return numeral(Number(profitFromTp / amount) * 100).format('0,0.00').replace(/\.?0+$/, '');
    }
    if (positionType === 'units' && unit) {
      return numeral(Number((Number(tp) - Number(entryPrice)) / Number(entryPrice) * Number(unit) * 100)).format('0,0.00').replace(/\.?0+$/, '');
    }
    if (positionType === 'lot' && lot) {
      return numeral(Number((Number(tp) - Number(entryPrice)) / Number(entryPrice) * Number(lot) * Number(fetchedTicker?.lot_size) * 100)).format('0,0.00').replace(/\.?0+$/, '');
    }
  }, [
    amount,
    unit,
    lot,
    isCalculationBuy,
    entryPrice,
    sl,
    tp,
    positionType,
    profitFromTp,
    fetchedTicker?.lot_size,
  ]);

  const requiredMargin = useMemo(() => {
    if (positionType === 'amount') {
      if (fetchedTicker?.l_leverage_type === 1) {
        const value = Number(amount);
        return numeral(value).format('0,0.00').replace(/\.?0+$/, '');
      }
      const value = Number(amount);
      return numeral(value).format('0,0.00').replace(/\.?0+$/, '');
    }
    if (positionType === 'units') {
      if (fetchedTicker?.l_leverage_type === 1) {
        const value =
          ((Number(unit) * Number(price)) / Number(fetchedTicker?.l_leverage_amount))
        return numeral(value).format('0,0.00').replace(/\.?0+$/, '');
      }
  
      const value =
        ((Number(unit) * Number(price)) / Number(leverage));
  
      return numeral(value).format('0,0.00').replace(/\.?0+$/, '');
    }
    if (positionType === 'lot') {
      if (fetchedTicker?.l_leverage_type === 1) {
        const value =
          ((Number(lot) * Number(fetchedTicker?.lot_size) * Number(price)) / Number(fetchedTicker?.l_leverage_amount))
        return numeral(value).format('0,0.00').replace(/\.?0+$/, '');
      }
      const value =
        ((Number(lot) * Number(fetchedTicker?.lot_size) * Number(price)) / Number(leverage));
  
      return numeral(value).format('0,0.00').replace(/\.?0+$/, '');
    }
  }, [positionType, fetchedTicker, unit, price, amount, lot, leverage, fetchedTicker?.lot_size]);

  const lots = useMemo(() => {
    if (isCalculations) {
      if (positionType === 'amount') {
        if (fetchedTicker?.market === 'fx' && entryPrice) {
          return (
            Number(
              ((Number(requiredMargin) / fetchedTicker?.client_currency_value) *
                Number(calculationLeverage)) /
                Number(entryPrice)
            ) / 100000
          );
        }
      } else if (fetchedTicker?.market === 'fx') {
        return Number(unit) / 100000;
      }
    } else if (positionType === 'amount') {
        if (fetchedTicker?.market === 'fx') {
          return (
            Number(
              ((Number(requiredMargin) / fetchedTicker?.client_currency_value) *
                Number(calculationLeverage)) /
                Number(fetchedTicker?.current_value)
            ) / 100000
          );
        }
      } else if (fetchedTicker?.market === 'fx') {
        return Number(unit) / 100000;
      }
  }, [
    isCalculations,
    positionType,
    fetchedTicker?.market,
    fetchedTicker?.client_currency_value,
    entryPrice,
    requiredMargin,
    calculationLeverage,
    unit,
  ]);

  const currency = useMemo(() => {
    if (tradingAccount) {
      const accountCurrency = accounts?.find((acc) => acc?.id == tradingAccount)?.currency;
      return currencies?.find(curr => curr?.key === accountCurrency)?.symbol ?? "";
    }
    const accountCurrency = accounts?.find(
      (acc) => acc?.id == localStorage.getItem('trading_account')
    )?.currency;
    return currencies?.find(curr => curr?.key === accountCurrency)?.symbol ?? currencies?.find(curr => curr?.key === user?.trader_currency)?.symbol ?? "";
  }, [tradingAccount, accounts, user, currencies]);

  const playNotification = () => {
    const defaultSound = "/assets/sounds/ok.wav";
    const audio = new Audio(defaultSound);
    audio.play();
  }

  const validateTpSl = (type, value, tradePositionType = null) => {
    const currentPrice = Number(marketPrice || fetchedTicker?.current_value);
    const numValue = Number(value);
    
    if (!value || !currentPrice) {
      return '';
    }

    // For calculation mode, use isCalculationBuy
    // For regular trading mode, we need to validate against both BUY and SELL scenarios
    const isBuyMode = tradePositionType === 1 || isCalculationBuy;

    if (type === 'tp') {
      if (isBuyMode) {
        return numValue <= currentPrice ? 'TP must be higher than current price for BUY' : '';
      }
      return numValue >= currentPrice ? 'TP must be lower than current price for SELL' : '';
    }
    if (type === 'sl') {
      if (isBuyMode) {
        return numValue >= currentPrice ? 'SL must be lower than current price for BUY' : '';
      }
      return numValue <= currentPrice ? 'SL must be higher than current price for SELL' : '';
    }
    return '';
  };


  const getRequiredMargin = async () => {
    const response = await financeApi.getRequiredMargin({
      ticker_id: fetchedTicker?.id,
      trading_account_id: tradingAccount || localStorage.getItem('trading_account'),
      unit: positionType === 'units' ? unit : (lot * Number(fetchedTicker?.lot_size) / (fetchedTicker?.l_leverage_type === 1 ? fetchedTicker?.l_leverage_amount : leverage)),
    });
    setRequiredMarginApi(response?.data?.margin);
  }

  const getRequiredMarginCalculation = async () => {
    const response = await financeApi.getRequiredMargin({
      ticker_id: fetchedTicker?.id,
      trading_account_id: tradingAccount || localStorage.getItem('trading_account'),
      unit: positionType === 'units' ? unit : (lot * Number(fetchedTicker?.lot_size) / Number(calculationLeverage)),
    });
    setRequiredMarginApiCalculation(response?.data?.margin);
  }

  useEffect(() => {
    if (unit || lot) {
      getRequiredMarginCalculation();
    }
  }, [positionType, unit, lot, fetchedTicker?.lot_size, tradingAccount, calculationLeverage]);

  useEffect(() => {
    if (unit || lot) {
      getRequiredMargin();
    }
  }, [positionType, unit, lot, fetchedTicker?.lot_size, tradingAccount]);

  // Update TP and SL validation errors (only for calculation mode)
  useEffect(() => {
    if (isCalculations) {
      setTpError(validateTpSl('tp', tp));
      setSlError(validateTpSl('sl', sl));
    } else {
      // Clear errors in regular trading mode
      setTpError('');
      setSlError('');
    }
  }, [tp, sl, isCalculationBuy, isCalculations, marketPrice, fetchedTicker?.current_value]);

  return (
    <Card
      sx={{
        py: mobile ? 3 : 2,
        px: 2,
        width: 1,
      }}
    >
      {domainData?.internal_brand?.enable_calculator ? (
        <Tooltip title="Calculations">
          <IconButton
            onClick={() => {
              setIsCalculations(!isCalculations);
              if (themeSetting?.enable_position_units !== false) {
                setPositionType('units');
              } else if (themeSetting?.enable_position_lot_size !== false) {
                setPositionType('lot');
              }
            }}
            sx={{
              position: 'absolute',
              right: fetchedTicker?.market === "fx" ? 10 : 40,
              top: 5,
              zIndex: 10000,
            }}
          >
            <Iconify icon="mdi:calculator" />
          </IconButton>
        </Tooltip>
      ) : null}
      {fetchedTicker?.market !== "fx" && (
        <Tooltip title="Information">
          <IconButton
            onClick={() => setTickerModalOpen(true)}
            sx={{
              position: 'absolute',
              right: 10,
              top: 5,
              zIndex: 10000,
            }}
          >
            <Iconify icon="material-symbols:info-outline" />
          </IconButton>
        </Tooltip>
      )}
      {isCalculations ? (
        <Scrollbar
          sx={{
            height: { md: 500, xs: window.innerHeight - 210 },
            pb: mobile ? 1.5 : 0,
            pr: window.innerHeight < 720 ? 1 : 0,
            position: 'relative',
          }}
        >
          <Stack
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 2.5,
              pt: 0.1,
              width: 1,
              overflowX: 'hidden',
            }}
          >
            <Typography variant="h6" textAlign="center" mt={2}>
              Calculations for {ticker?.base_currency_symbol}-{ticker?.currency_symbol}
            </Typography>

            <Stack>
              <ToggleButtonGroup
                exclusive
                value={isCalculationBuy ? 'buy' : 'sell'}
                sx={{ backgroundColor: 'background.paper' }}
                onChange={(event) => setIsCalculationBuy(event?.target?.value === 'buy')}
              >
                <ToggleButton value="buy" sx={{ width: 1 / 2 }} color="success">
                  BUY
                </ToggleButton>
                <ToggleButton value="sell" sx={{ width: 1 / 2 }} color="error">
                  SELL
                </ToggleButton>
              </ToggleButtonGroup>
            </Stack>

            <Stack direction="row" alignItems="flex-end" sx={{ gap: 2, mb: 1.6 }}>
              <CustomTextField
                label="Entry price"
                type="number"
                disabled
                placeholder="Type entry price.."
                InputLabelProps={{
                  shrink: true,
                }}
                sx={{ width: 1 }}
                value={entryPrice}
                // onChange={(event) => setEntryPrice(event?.target?.value)}
              />
              {/* <Tooltip title="Make default price">
                <Button
                  onClick={() => {
                    setEntryPrice(fetchedTicker?.current_value);
                  }}
                  sx={{
                    py: 1.7,
                    borderRadius: 1.5,
                  }}
                  variant="outlined"
                >
                  <SvgColor src="/assets/icons/terminal/reload.svg" />
                </Button>
              </Tooltip> */}
            </Stack>

            <Stack
              direction="row"
              alignItems="flex-start"
              justifyContent="center"
              sx={{ gap: 2, mb: 1.6 }}
            >
              <Badge
                badgeContent={
                  <Iconify
                    onClick={() => {
                      if (positionType === 'amount') {
                        setAmount('');
                      } else {
                        setUnit('');
                      }
                    }}
                    icon="charm:cross"
                    sx={{
                      p: 0.1,
                      color: 'text.primary',
                      backgroundColor: 'background.default',
                      borderRadius: 8,
                      border: 1,
                      borderColor: 'text.disabled',
                    }}
                  />
                }
                invisible={positionType === 'amount' ? !amount : !unit}
                sx={{
                  cursor: 'pointer',
                }}
              >
                <CustomTextField
                  label={positionType === 'amount' ? t('Amount') : positionType === 'units' ? t('Units') : t('Lots')}
                  type="number"
                  placeholder={`${positionType === 'amount' ? currency : ''}500.00`}
                  InputLabelProps={{
                    shrink: true,
                  }}
                  sx={{ width: 190 }}
                  value={positionType === 'amount' ? amount : positionType === 'lot' ? lot : unit}
                  onChange={(event) => {
                    if (positionType === 'amount') {
                      setAmount(event.target.value);
                    } else if (positionType === 'lot') {
                      setLot(event.target.value);
                    } else {
                      setUnit(event.target.value);
                    }
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <IconButton
                          onClick={() =>
                            handleSwitchValue(false, positionType === 'amount' ? 'amount' : positionType === 'lot' ? 'lot' : 'unit')
                          }
                        >
                          <Iconify icon="akar-icons:minus" sx={{ color: 'text.primary' }} />
                        </IconButton>
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="start">
                        <IconButton
                          onClick={() =>
                            handleSwitchValue(true, positionType === 'amount' ? 'amount' : positionType === 'lot' ? 'lot' : 'unit')
                          }
                        >
                          <Iconify icon="akar-icons:plus" sx={{ color: 'text.primary' }} />
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  helperText={
                    fetchedTicker?.market === 'fx' 
                      ? positionType === 'lot'
                        ? `${(Number(lot || 0) * Number(fetchedTicker?.lot_size || 1))} units`
                        : `${lots ?? 0} lots`
                      : ''
                  }
                />
              </Badge>


              {((themeSetting?.enable_position_units !== false) ||
                (themeSetting?.enable_position_lot_size !== false)) ? (
                <Select
                  onChange={(e) => {
                    setPositionType(e.target.value);
                    setAmount('');
                    setUnit('');
                    setLot('');
                  }}
                  value={positionType}
                  sx={{
                    width: 110,
                    borderRadius: 1.5,
                  }}
                >
                  {/* {themeSetting?.enable_position_amount !== false && (
                    <MenuItem key="amount" value="amount">
                      Amount
                    </MenuItem>
                  )} */}
                  {themeSetting?.enable_position_units !== false && (
                    <MenuItem key="units" value="units">
                      Units
                    </MenuItem>
                  )}
                  {themeSetting?.enable_position_lot_size !== false && (
                    <MenuItem key="lot" value="lot">
                      Lots
                    </MenuItem>
                  )}
                </Select>
              ) : (
                <Button
                  variant="outlined"
                  disabled
                  sx={{
                    width: 110,
                    borderRadius: 1.5,
                    height: 55,
                  }}
                >
                  {themeSetting?.enable_position_amount !== false ? 'Amount' : 
                   themeSetting?.enable_position_units !== false ? 'Units' :
                   themeSetting?.enable_position_lot_size !== false ? 'Lots' : 'Amount'}
                </Button>
              )}
            </Stack>
            <Stack
              direction="row"
              alignItems="flex-start"
              justifyContent={mobile ? 'center' : 'space-between'}
              sx={{ gap: 2, width: 1 }}
            >
              <Badge
                badgeContent={
                  <Iconify
                    onClick={() => setSl('')}
                    icon="charm:cross"
                    sx={{
                      p: 0.1,
                      color: 'text.primary',
                      backgroundColor: 'background.default',
                      borderRadius: 8,
                      border: 1,
                      borderColor: 'text.disabled',
                      mr: 2.5,
                    }}
                  />
                }
                invisible={!sl}
                sx={{
                  cursor: 'pointer',
                }}
              >
                <CustomTextField
                  label="Stop loss"
                  sx={{ width: 150 }}
                  type="number"
                  value={sl}
                  onChange={(event) => setSl(event?.target?.value)}
                  InputLabelProps={{ shrink: true }}
                  error={!!slError}
                  helperText={slError}
                />
              </Badge>
              <Badge
                badgeContent={
                  <Iconify
                    onClick={() => setTp('')}
                    icon="charm:cross"
                    sx={{
                      p: 0.1,
                      color: 'text.primary',
                      backgroundColor: 'background.default',
                      borderRadius: 8,
                      border: 1,
                      borderColor: 'text.disabled',
                      mr: 2.5,
                    }}
                  />
                }
                invisible={!tp}
                sx={{
                  cursor: 'pointer',
                }}
              >
                <CustomTextField
                  label="Take Profit"
                  sx={{ width: 140 }}
                  type="number"
                  value={tp}
                  onChange={(event) => setTp(event?.target?.value)}
                  InputLabelProps={{ shrink: true }}
                  error={!!tpError}
                  helperText={tpError}
                />
              </Badge>
            </Stack>

            <Stack spacing={2} px={2} py={2}>
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Typography>Leverage</Typography>
                <Stack direction="row" alignItems="center" spacing={1}>
                  1 :{' '}
                  <OutlinedInput
                    size="small"
                    type="number"
                    placeholder="Leverage"
                    sx={{ maxWidth: 100 }}
                    value={calculationLeverage}
                    onChange={(e) => setCalculationLeverage(e?.target?.value)}
                  />
                </Stack>
              </Stack>

              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Typography>Required Margin</Typography>
                <Typography>
                  {currency}
                  
                  {positionType === 'amount' ? amount : formatNumber(requiredMarginApiCalculation)}
                  {/* {calculationDivideLeveragedAmount} */}
                </Typography>
              </Stack>

              {tp && (amount || unit || lot) && (
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                  <Typography>Profit from TP</Typography>
                  <Typography>
                    {currency} {profitFromTp ?? ''}
                  </Typography>
                </Stack>
              )}

              {sl && (amount || unit || lot) && (
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                  <Typography>Loss from SL</Typography>
                  <Typography>
                    {currency} {lossFromSl ?? ''}
                  </Typography>
                </Stack>
              )}

              {(sl || tp) && (amount || unit || lot) && (
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                  <Typography>ROE (L/P)</Typography>
                  <Typography>
                    <span style={{ color: roeLoss > 0 ? 'green' : 'red' }}>{roeLoss ?? ''}%</span> /{' '}
                    <span style={{ color: roeProfit > 0 ? 'green' : 'red' }}>
                      {roeProfit ?? ''}%
                    </span>
                  </Typography>
                </Stack>
              )}
            </Stack>
          </Stack>
        </Scrollbar>
      ) : (
        <Scrollbar
          sx={{
            height: { md: 550, xs: window.innerHeight - 210 },
            pb: mobile ? 1.5 : 0,
            pr: 1,
            position: 'relative',
          }}
        >
          <Stack
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 1.4,
              pt: 0.1,
              width: 1,
              overflowX: 'hidden',
            }}
          >
            {fetchedTicker?.market !== "fx" && (
              <img src={getImageSrc(fetchedTicker?.base_currency_symbol)} alt="Currency logo" height={20} width={20} />
            )}
            <Typography
              sx={{
                textAlign: 'center',
                color: 'text.primary',
                position: 'sticky',
                top: 0,
                backgroundColor: 'background.paper',
                zIndex: 5000,
              }}
            >
              {ticker ? ticker?.base_currency_symbol : ''}-{ticker ? ticker?.currency_symbol : ''}
            </Typography>
            <Stack direction="column" gap={2} py={mobile ? 1 : 0}>
              <Stack
                direction="row"
                alignItems="flex-start"
                justifyContent="center"
                sx={{ gap: 2, mb: 1.6 }}
              >
                <Badge
                  badgeContent={
                    <Iconify
                      onClick={() => setRate('')}
                      icon="charm:cross"
                      sx={{
                        p: 0.1,
                        color: 'text.primary',
                        backgroundColor: 'background.default',
                        borderRadius: 8,
                        border: 1,
                        borderColor: 'text.disabled',
                      }}
                    />
                  }
                  invisible={!rate}
                  sx={{
                    cursor: 'pointer',
                  }}
                >
                  <CustomTextField
                    label={t('Set rate')}
                    sx={{ width: 190, textAlign: 'center', flexGrow: 1 }}
                    placeholder={
                      disabledRate
                        ? t('At market')
                        : typeof marketPrice === 'number'
                          ? marketPrice
                          : 66.25
                    }
                    InputLabelProps={{ shrink: true }}
                    value={rate}
                    type="number"
                    onChange={(event) => setRate(event?.target?.value)}
                    InputProps={{
                      startAdornment: disabledRate ? null : (
                        <InputAdornment position="start">
                          <IconButton onClick={() => handleSwitchValue(false, 'rate')}>
                            <Iconify icon="akar-icons:minus" sx={{ color: 'text.primary' }} />
                          </IconButton>
                        </InputAdornment>
                      ),
                      endAdornment: disabledRate ? null : (
                        <InputAdornment position="start">
                          <IconButton onClick={() => handleSwitchValue(true, 'rate')}>
                            <Iconify icon="akar-icons:plus" sx={{ color: 'text.primary' }} />
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                    disabled={disabledRate}
                  />
                </Badge>
                <Button
                  sx={{ width: 110, py: 1.7, borderRadius: 1.5 }}
                  startIcon={
                    <SvgColor
                      src="/assets/icons/terminal/reload.svg"
                      sx={{ width: 18, height: 18 }}
                    />
                  }
                  variant="outlined"
                  onClick={() => {
                    setDisabledRate((prev) => !prev);
                    setRate('');
                  }}
                >
                  {t('Rate')}
                </Button>
              </Stack>
              <Stack
                direction="row"
                alignItems="flex-start"
                justifyContent="center"
                sx={{ gap: 2, mb: 1.6 }}
              >
                <Badge
                  badgeContent={
                    <Iconify
                      onClick={() => {
                        if (positionType === 'amount') {
                          setAmount('');
                        } else {
                          setUnit('');
                        }
                      }}
                      icon="charm:cross"
                      sx={{
                        p: 0.1,
                        color: 'text.primary',
                        backgroundColor: 'background.default',
                        borderRadius: 8,
                        border: 1,
                        borderColor: 'text.disabled',
                      }}
                    />
                  }
                  invisible={positionType === 'amount' ? !amount : !unit}
                  sx={{
                    cursor: 'pointer',
                  }}
                >
                  <CustomTextField
                    label={positionType === 'amount' ? t('Amount') : positionType === 'units' ? t('Units') : t('Lots')}
                    type="number"
                    placeholder={`${positionType === 'amount' ? currency : ''}500.00`}
                    InputLabelProps={{
                      shrink: true,
                    }}
                    sx={{ width: 190 }}
                    value={positionType === 'amount' ? amount : positionType === 'lot' ? lot : unit}
                    onChange={(event) => {
                      if (positionType === 'amount') {
                        setAmount(event.target.value);
                      } else if (positionType === 'lot') {
                        setLot(event.target.value);
                      } else {
                        setUnit(event.target.value);
                      }
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <IconButton
                            onClick={() =>
                              handleSwitchValue(false, positionType === 'amount' ? 'amount' : positionType === 'lot' ? 'lot' : 'unit')
                            }
                          >
                            <Iconify icon="akar-icons:minus" sx={{ color: 'text.primary' }} />
                          </IconButton>
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="start">
                          <IconButton
                            onClick={() =>
                              handleSwitchValue(true, positionType === 'amount' ? 'amount' : positionType === 'lot' ? 'lot' : 'unit')
                            }
                          >
                            <Iconify icon="akar-icons:plus" sx={{ color: 'text.primary' }} />
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                    helperText={
                    fetchedTicker?.market === 'fx' 
                      ? positionType === 'lot'
                        ? `${(Number(lot || 0) * Number(fetchedTicker?.lot_size || 1))} units`
                        : `${lots ?? 0} lots`
                      : ''
                  }
                  />
                </Badge>
                {((themeSetting?.enable_position_amount !== false) ||
                  (themeSetting?.enable_position_units !== false) ||
                  (themeSetting?.enable_position_lot_size !== false)) ? (
                  <Select
                    onChange={(e) => {
                      setPositionType(e.target.value);
                      setAmount('');
                      setUnit('');
                      setLot('');
                    }}
                    value={positionType}
                    sx={{
                      width: 110,
                      borderRadius: 1.5,
                    }}
                  >
                    {themeSetting?.enable_position_amount !== false && (
                      <MenuItem key="amount" value="amount">
                        Amount
                      </MenuItem>
                    )}
                    {themeSetting?.enable_position_units !== false && (
                      <MenuItem key="units" value="units">
                        Units
                      </MenuItem>
                    )}
                    {themeSetting?.enable_position_lot_size !== false && (
                      <MenuItem key="lot" value="lot">
                        Lots
                      </MenuItem>
                    )}
                  </Select>
                ) : (
                  <Button
                    variant="outlined"
                    disabled
                    sx={{
                      width: 110,
                      borderRadius: 1.5,
                      height: 55,
                    }}
                  >
                    {themeSetting?.enable_position_amount !== false ? 'Amount' : 
                     themeSetting?.enable_position_units !== false ? 'Units' :
                     themeSetting?.enable_position_lot_size !== false ? 'Lots' : 'Amount'}
                  </Button>
                )}
              </Stack>
              <Stack
                direction="row"
                alignItems="flex-end"
                justifyContent={mobile ? 'center' : 'space-between'}
                sx={{ gap: 2, width: 1 }}
              >
                <Badge
                  badgeContent={
                    <Iconify
                      onClick={() => setSl('')}
                      icon="charm:cross"
                      sx={{
                        p: 0.1,
                        color: 'text.primary',
                        backgroundColor: 'background.default',
                        borderRadius: 8,
                        border: 1,
                        borderColor: 'text.disabled',
                        mr: 2.5,
                      }}
                    />
                  }
                  invisible={!sl}
                  sx={{
                    cursor: 'pointer',
                  }}
                >
                  <CustomTextField
                    label="Stop loss"
                    sx={{ width: 150 }}
                    type="number"
                    value={sl}
                    onChange={(event) => setSl(event?.target?.value)}
                    InputLabelProps={{ shrink: true }}
                    error={!!slError}
                    helperText={slError}
                  />
                </Badge>
                <Badge
                  badgeContent={
                    <Iconify
                      onClick={() => setTp('')}
                      icon="charm:cross"
                      sx={{
                        p: 0.1,
                        color: 'text.primary',
                        backgroundColor: 'background.default',
                        borderRadius: 8,
                        border: 1,
                        borderColor: 'text.disabled',
                        mr: 2.5,
                      }}
                    />
                  }
                  invisible={!tp}
                  sx={{
                    cursor: 'pointer',
                  }}
                >
                  <CustomTextField
                    label="Take Profit"
                    sx={{ width: 140 }}
                    type="number"
                    value={tp}
                    onChange={(event) => setTp(event?.target?.value)}
                    InputLabelProps={{ shrink: true }}
                    error={!!tpError}
                    helperText={tpError}
                  />
                </Badge>
              </Stack>
            </Stack>

            {(domainData?.internal_brand?.enable_leverage || domainData?.internal_brand?.enable_leverage === undefined) ? (
              <Stack>
                <Stack direction="row" sx={{ px: 1.5, justifyContent: 'space-between' }}>
                  <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
                    {t('Leverage')}
                  </Typography>
                  {fetchedTicker?.l_leverage_type === 1 || isLoading ? null : (
                    <Typography
                      variant="subtitle2"
                      sx={{
                        color: 'primary.main',
                        cursor: 'pointer',
                        userSelect: 'none',
                      }}
                      onClick={() => setIsLeverageCustom((prev) => !prev)}
                    >
                      Custom
                    </Typography>
                  )}
                </Stack>
                {fetchedTicker?.l_leverage_type === 1 || isLoading ? (
                  <ToggleButtonGroup
                    exclusive
                    value={leverage?.toString()}
                    sx={{ backgroundColor: 'background.paper' }}
                  >
                    <ToggleButton value="1" sx={{ width: 1, border: 'none' }}>
                      1:{fetchedTicker?.l_leverage_amount ?? '1'}
                    </ToggleButton>
                  </ToggleButtonGroup>
                ) : !isLeverageCustom ? (
                  <ToggleButtonGroup
                    exclusive
                    value={leverage?.toString()}
                    sx={{ backgroundColor: 'background.paper' }}
                    onChange={(event) => setLeverage(Number(event?.target?.value))}
                  >
                    <ToggleButton value="1" sx={{ width: 1 / 3 }}>
                      1:1
                    </ToggleButton>
                    <ToggleButton value="2" sx={{ width: 1 / 3 }}>
                      1:2
                    </ToggleButton>
                    <ToggleButton value="3" sx={{ width: 1 / 3 }}>
                      1:3
                    </ToggleButton>
                  </ToggleButtonGroup>
                ) : (
                  <CustomTextField
                    sx={{ width: 1, pt: 0.6 }}
                    type="number"
                    value={leverage}
                    onChange={(event) => setLeverage(event?.target?.value)}
                    InputLabelProps={{ shrink: true }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <IconButton onClick={() => handleSwitchValue(false, 'leverage')}>
                            <Iconify icon="akar-icons:minus" sx={{ color: 'text.primary' }} />
                          </IconButton>
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="start">
                          <IconButton onClick={() => handleSwitchValue(true, 'leverage')}>
                            <Iconify icon="akar-icons:plus" sx={{ color: 'text.primary' }} />
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              </Stack>
            ) : null}

            <Divider sx={{ borderStyle: 'dashed' }} />
            <Stack direction="column">
              <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
                <Typography sx={{ color: 'text.secondary' }}>Asset:</Typography>
                <Typography sx={{ color: 'text.primary' }}>
                  {ticker ? ticker.base_currency_symbol : ''}-{ticker ? ticker.currency_symbol : ''}
                </Typography>
              </Stack>
              <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
                <Typography sx={{ color: 'text.secondary' }}>{t('Market price')}:</Typography>
                <Typography sx={{ color: 'text.primary' }}>
                  {currency}
                  {marketPrice
                    ? numeral(marketPrice).format('0,0.00')
                    : fetchedTicker
                      ? fetchedTicker?.current_value
                      : 'N/A'}
                </Typography>
              </Stack>
              {/* {leverage || fetchedTicker?.l_leverage_type === 1 ? (
                <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
                  <Typography sx={{ color: 'text.secondary' }}>{t('Required margin')}:</Typography>
                  <Typography sx={{ color: 'text.primary' }}>
                    {currency}
                    {leveragedAmount ?? ''}
                  </Typography>
                </Stack>
              ) : null} */}
              {amount || unit || lot ? (
                <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
                  <Typography sx={{ color: 'text.secondary' }}>{t('Required margin')}:</Typography>
                  <Typography sx={{ color: 'text.primary' }}>
                    {currency}
                    {positionType === 'amount' ? amount : positionType === 'units' ? (requiredMarginApi / (fetchedTicker?.l_leverage_type === 1 ? fetchedTicker?.l_leverage_amount : leverage)) : requiredMarginApi}
                  </Typography>
                </Stack>
              ) : null}
            </Stack>
          </Stack>
          <Stack direction="row" gap={1} pt={1.4} pb={0.8}>
            <LoadingButton
              loading={actionLoading.type === 2 && actionLoading.loading === true}
              onClick={() => handleCreatePosition(2)}
              fullWidth
              variant="contained"
              color="error"
              disabled={disabledButton}
              sx={{ display: 'flex', flexDirection: 'column' }}
            >
              <Typography variant="subtitle2">{t('SELL')}</Typography>
              <Typography variant="subtitle2">{numeral(sellPrice).format('0,0.00000').replace(/0+$/, '') || ''}</Typography>
            </LoadingButton>
            <LoadingButton
              loading={actionLoading.type === 1 && actionLoading.loading === true}
              onClick={() => handleCreatePosition(1)}
              fullWidth
              variant="contained"
              color="success"
              disabled={disabledButton}
              sx={{ display: 'flex', flexDirection: 'column' }}
            >
              <Typography variant="subtitle2">{t('BUY')}</Typography>
              <Typography variant="subtitle2">{numeral(buyPrice).format('0,0.00000').replace(/0+$/, '') || ''}</Typography>
            </LoadingButton>
          </Stack>
        </Scrollbar>
      )}

      <TickerInfoModal
        open={tickerModalOpen}
        onClose={() => setTickerModalOpen(false)}
        tickerSymbol={fetchedTicker?.base_currency_symbol}
        tickerName={fetchedTicker?.base_currency_name}
      />
    </Card>
  );
}
