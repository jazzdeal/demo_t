import React, { useMemo, useState, useEffect } from 'react';

import { styled } from '@mui/system';
import Badge from '@mui/material/Badge';
import Stack from '@mui/material/Stack';
import Dialog from '@mui/material/Dialog';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import LoadingButton from '@mui/lab/LoadingButton';
import ToggleButton from '@mui/material/ToggleButton';
import InputAdornment from '@mui/material/InputAdornment';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

import { financeApi } from 'src/api/finance';
import { useAuthContext } from 'src/auth/hooks';
import { useDomainContext } from 'src/contexts/domain-context';

import Iconify from 'src/components/iconify';
import { useSnackbar } from 'src/components/snackbar';

import { getCurrenciesList } from 'src/sections/wallet/banking-modal';

const CustomTextField = styled(TextField)({
  '& input::placeholder': {
    textAlign: 'center',
  },
  '& input': {
    textAlign: 'center',
  },
});

export function PositionEditModal({ position, open, onClose, mutate, selectedPosition, setSelectedPosition }) {
  const { user, tradingAccount, accounts } = useAuthContext();
  const { enqueueSnackbar } = useSnackbar();
  const { domainData: domainInfo } = useDomainContext();
  const currencies = getCurrenciesList(domainInfo);

  const [leverage, setLeverage] = useState();
  const [sl, setSl] = useState('');
  const [tp, setTp] = useState('');
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState('');
  const [unit, setUnit] = useState('');
  const [isAmountType, setIsAmountType] = useState(true);
  const [actionLoading, setActionLoading] = useState({
    type: undefined,
    loading: false
  });

  useEffect(() => {
    if (position) {
      setLeverage(position?.leverage);
      if (position?.set_rate) {
        setRate(position?.set_rate);
      }
      if (position?.amount) setAmount(position?.amount);
      if (position?.sl) setSl(position?.sl);
      if (position?.tp) setTp(position?.tp);
      if (!position?.amount && position?.unit) {
        setIsAmountType(false);
        setUnit(position?.unit);
      }
    }
  }, [position]);

  const handleSwitchValue = (isPlus, key) => {
    if (isPlus) {
      switch (key) {
        case "sl":
          setSl(Number(Number(sl) + 1));
          break;
        case "tp":
          setTp(Number(Number(tp) + 1));
          break;
        default:
      }
    } else {
      switch (key) {
        case "sl":
          if (Number(sl) >= 2) setSl(Number(Number(sl) - 1));
          break;
        case "tp":
          if (Number(tp) >= 2) setTp(Number(Number(tp) - 1));
          break;
        default:
      }
    }
  };

  const playNotification = () => {
    const defaultSound = "/assets/sounds/ok.wav";
    const audio = new Audio(defaultSound);
    audio.play();
  }

  const handleClosePosition = async (type) => {
    try {
      setActionLoading({ type, loading: true });
      await financeApi.updatePosition(position?.id, { close: true, });
      mutate();
      setTimeout(() => {
        enqueueSnackbar('Position is closed successfully!');
        setActionLoading({ type, loading: false });
        playNotification();
        onClose();
      }, 1000);
    } catch (error) {
      console.error('error: ', error);
    }
    setSelectedPosition(undefined);
  };

  const handleUpdatePosition = async (type) => {
    try {
      setActionLoading({ type, loading: true });
      const data = {};
      if (sl) data.sl = sl;
      if (tp) data.tp = tp;
      data.positionId = position.id;
      if (tradingAccount) {
        data.trading_account_id = tradingAccount;
      } else {
        data.trading_account_id = localStorage.getItem("trading_account");
      }
      await financeApi.updatePosition(position?.id, data);
      mutate();
      setTimeout(() => {
        enqueueSnackbar('Position is updated successfully!');
        setActionLoading({ type, loading: false });
        playNotification();
        onClose();
      }, 1000);
    } catch (error) {
      console.error('error: ', error);
    }
    setSelectedPosition(undefined)
  };

  const currency = useMemo(() => {
    if (tradingAccount) {
      const accountCurrency = accounts?.find(acc => acc?.id == tradingAccount)?.currency;
      return currencies?.find(curr => curr?.key === accountCurrency)?.symbol ?? "";
    } 
      const accountCurrency = accounts?.find(acc => acc?.id == localStorage.getItem("trading_account"))?.currency;
      return currencies?.find(curr => curr?.key === accountCurrency)?.symbol ?? currencies?.find(curr => curr?.key === user?.trader_currency)?.symbol ?? "";
    
  }, [tradingAccount, accounts, user, currencies]);

  return (
    <Dialog
      open={open}
      fullWidth
      onClose={onClose}
      PaperProps={{
        sx: {
          maxWidth: 500,
          height: { md: 520, xs: 600 }
        },
      }}
    >
      <Container maxWidth="md">
        <Stack
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            pt: 4.5
          }}>
          <Stack direction="column" gap={3}>
            <Stack direction="row" alignItems="flex-end" justifyContent='center' sx={{ gap: 2 }}>
              <CustomTextField
                label="Set rate"
                sx={{ width: 1, textAlign: 'center', flexGrow: 1 }}
                placeholder='At market'
                InputLabelProps={{ shrink: true }}
                value={rate}
                type="number"
                disabled
              />
            </Stack>
            <Stack direction="row" alignItems="flex-end" justifyContent='center' sx={{ gap: 2 }}>
              <CustomTextField
                label={isAmountType ? 'Amount' : 'Units'}
                sx={{ width: 1, textAlign: 'center', flexGrow: 1 }}
                type="number"
                placeholder={`${isAmountType ? currency : ''}500.00`}
                InputLabelProps={{
                  shrink: true,
                }}
                value={isAmountType ? amount : unit}
                disabled
              />
            </Stack>
            <Stack
              justifyContent="space-between"
              sx={{ gap: { md: 2, xs: 3 }, flexDirection: { md: 'row', xs: 'column' }, width: 1, overflowX: 'hidden', overflowY: 'visible', pt: { md: 1.5, xs: 1.3 } }}
            >
              <Badge
                badgeContent={
                  <Iconify
                    onClick={() => setSl("")}
                    icon="charm:cross"
                    sx={{
                      p: 0.1,
                      color: 'text.primary',
                      backgroundColor: 'background.default',
                      borderRadius: 8,
                      border: 1,
                      borderColor: 'text.disabled',
                      mr: 2.5
                    }} />
                }
                invisible={!sl}
                sx={{
                  cursor: 'pointer',
                }}
              >
                <CustomTextField
                  label="Stop loss"
                  sx={{ width: { md: 215, xs: 1 } }}
                  type='number'
                  value={sl}
                  onChange={(event) => setSl(event?.target?.value)}
                  InputLabelProps={{ shrink: true }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <IconButton
                          size='small'
                          onClick={() => handleSwitchValue(false, 'sl')}
                        >
                          <Iconify icon="akar-icons:minus" sx={{ color: 'text.primary' }} />
                        </IconButton>
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="start">
                        <IconButton
                          size='small'
                          onClick={() => handleSwitchValue(true, 'sl')}
                        >
                          <Iconify icon="akar-icons:plus" sx={{ color: 'text.primary' }} />
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Badge>
              <Badge
                badgeContent={
                  <Iconify
                    onClick={() => setTp("")}
                    icon="charm:cross"
                    sx={{
                      p: 0.1,
                      color: 'text.primary',
                      backgroundColor: 'background.default',
                      borderRadius: 8,
                      border: 1,
                      borderColor: 'text.disabled',
                      mr: 2.5
                    }} />
                }
                invisible={!tp}
                sx={{
                  cursor: 'pointer',
                }}
              >
                <CustomTextField
                  label="Take Profit"
                  sx={{ width: { md: 215, xs: 1 } }}
                  type='number'
                  value={tp}
                  onChange={(event) => setTp(event?.target?.value)}
                  InputLabelProps={{ shrink: true }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <IconButton
                          onClick={() => handleSwitchValue(false, 'tp')}
                        >
                          <Iconify icon="akar-icons:minus" sx={{ color: 'text.primary' }} />
                        </IconButton>
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="start">
                        <IconButton
                          onClick={() => handleSwitchValue(true, 'tp')}
                        >
                          <Iconify icon="akar-icons:plus" sx={{ color: 'text.primary' }} />
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Badge>
            </Stack>
          </Stack>

          <Stack>
            <Stack direction='row' sx={{ px: 1.5, justifyContent: 'space-between' }}>
              <Typography variant='subtitle2' sx={{ color: 'text.secondary' }}>Leverage</Typography>
            </Stack>
            <ToggleButtonGroup
              exclusive
              value="1"
              sx={{ backgroundColor: "background.paper" }}
            >
              <ToggleButton value="1" sx={{ width: 1, border: 'none' }}>
                {leverage ?? 1}x
              </ToggleButton>
            </ToggleButtonGroup>
          </Stack>

          <Divider sx={{ borderStyle: 'dashed' }} />
        </Stack>
        <Stack direction='column' gap={2} pt={2}>
          <LoadingButton
            loading={actionLoading.type === 2 && actionLoading.loading === true}
            onClick={() => handleUpdatePosition(2)}
            fullWidth
            size='large'
            variant='contained'
            color='success'
            sx={{ display: "flex", flexDirection: "column" }}
          >
            <Typography variant='subtitle2'>
              Update Position
            </Typography>
          </LoadingButton>
          <LoadingButton
            loading={actionLoading.type === 1 && actionLoading.loading === true}
            onClick={() => handleClosePosition(1)}
            size='large'
            fullWidth
            variant='contained'
            color='error'
            sx={{ display: "flex", flexDirection: "column" }}
          >
            <Typography variant='subtitle2'>
              Close Position
            </Typography>
          </LoadingButton>
        </Stack>
      </Container>
    </Dialog>
  );
}
