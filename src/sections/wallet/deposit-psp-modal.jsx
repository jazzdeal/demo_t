import { useState } from 'react';

import { Stack } from '@mui/system';
import { Chip, Link, Alert, Button, Dialog, Typography, OutlinedInput } from '@mui/material';

import { RouterLink } from 'src/routes/components';

import { useTranslate } from 'src/locales';
import { financeApi } from 'src/api/finance';
import { useDomainContext } from 'src/contexts/domain-context';

export const DepositPspDialog = ({ open, onClose, psp, paymentProviderId }) => {
  const [amount, setAmount] = useState('');
  const [amountError, setAmountError] = useState(false);

  const { domainData } = useDomainContext();

  const getQuickOptions = () => {
    const DEFAULT_OPTIONS = [250, 500, 1000];
    
    try {
      const themeSettings = domainData?.internal_brand?.theme_setting;
      if (!themeSettings) {
        return DEFAULT_OPTIONS;
      }

      const parsedSettings = typeof themeSettings === 'string' 
        ? JSON.parse(themeSettings) 
        : themeSettings;

      if (parsedSettings?.deposit_quick_options) {
        try {
          const quickOptions = JSON.parse(parsedSettings?.deposit_quick_options);
          return Array.isArray(quickOptions)
            ? quickOptions 
            : DEFAULT_OPTIONS;
        } catch {
          return DEFAULT_OPTIONS;
        }
      }

      return DEFAULT_OPTIONS;
    } catch (error) {
      console.error('Error parsing quick options:', error);
      return DEFAULT_OPTIONS;
    }
  };

  const { t } = useTranslate();

  const handleDepositSend = async () => {
    try {
      if (amount < 20) {
        setAmountError(true);
        return;
      }
      setAmountError(false);
      const request = {
        domain: window?.location?.origin,
        psp,
        amount: Number(amount),
        trading_account_id: localStorage.getItem("trading_account"),
      };
      const res = await financeApi.sendDeposit(request);
      if (res?.data?.url) {
        window.open(res.data.url);
      }
      onClose();
      setAmount(null);
    } catch (error) {
      console.error('error: ', error);
    }
  };

  const handlePaymentSend = async () => {
    try {
      if (amount < 20) {
        setAmountError(true);
        return;
      }
      setAmountError(false);
      const request = {
        amount: Number(amount),
        trading_account_id: localStorage.getItem("trading_account"),
        domain: window?.location?.origin,
      };
      const res = await financeApi.createPayment(paymentProviderId, request);
      if (res?.data?.payment_url) {
        window.open(res.data.payment_url);
      }
      onClose();
      setAmount(null);
    } catch (error) {
      console.error('error: ', error);
    }
  };

  const handleAmountOptionSet = async (value) => setAmount(value);

  return (
    <Dialog fullWidth open={open} onClose={onClose}>
      <Stack px={4} py={7} spacing={5}>
        <Typography variant="h3" color="#00A76F" textAlign="center">
          {t("Deposit")}
        </Typography>

        <Typography variant="body1">{t("Enter how much you would like to deposit")}.</Typography>

        <Stack spacing={2}>
          <OutlinedInput
            value={amount}
            placeholder="Type an amount..."
            type="number"
            onChange={(e) => setAmount(e?.target?.value)}
          />
          {!!amountError && <Alert severity="error">Amount should be more than 20!</Alert>}
          <Stack
            alignItems="center"
            sx={{
              flexDirection: {
                md: 'row',
                xs: 'column',
              },
              gap: { md: 0, xs: 2 },
              justifyContent: { md: 'space-between', xs: '' },
            }}
          >
            {getQuickOptions()?.length > 0 && (
              <Stack direction="row" spacing={1}>
                <Typography>{t("Quick options")}:</Typography>
                {getQuickOptions()?.map((value) => (
                  <Chip
                    key={value}
                    color="primary"
                    size="small"
                    label={value}
                    onClick={() => handleAmountOptionSet(value)}
                  />
                ))}
              </Stack>
            )}
            <Button
              variant="contained"
              color="inherit"
              disabled={!amount}
              onClick={domainData?.internal_brand?.payment_type_id === 2 ? handlePaymentSend : handleDepositSend}
              sx={{
                width: { md: 'inherit', xs: 1 },
              }}
            >
              {t("Deposit")}
            </Button>
          </Stack>
        </Stack>
        {psp === 'ico' ? (
          <Typography variant="body1">
            <b>Note: </b> This is a non-refunadable transaction, by continuing you are agreeing to
            the{' '}
            <Link component={RouterLink} href="/terms">
              Terms
            </Link>{' '}
            and{' '}
            <Link component={RouterLink} href="/privacy-policy">
              Privacy Policy
            </Link>
          </Typography>
        ) : null}
      </Stack>
    </Dialog>
  );
};
