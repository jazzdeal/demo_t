import { useState } from 'react';

import { LoadingButton } from '@mui/lab';
import { Stack, Dialog, Container, IconButton, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';
import { useAuthContext } from 'src/auth/hooks';
import { useTraderAccounts } from 'src/layouts/common/account-popover';

import Iconify from 'src/components/iconify';
import RHFInput from 'src/components/hook-form/rhf-input';
import { RHFSelectMenu } from 'src/components/hook-form/rhf-select-menu';

import { WITHDRAWAL_TYPES } from './constants';
import Scrollbar from '../../components/scrollbar';
import { WithdrawalInfo } from './components/withdrawal-info';
import { useWithdrawalForm } from './hooks/use-withdrawal-form';

export const WithdrawModal = ({ open, onClose }) => {
  const [showInfo, setShowInfo] = useState(false);
  const { t } = useTranslate();
  const { user } = useAuthContext();
  const { accounts } = useTraderAccounts(user?.id);

  const {
    control,
    onSubmit,
    formState: { isSubmitting, isValid },
    reset,
    type,
  } = useWithdrawalForm({
    onSuccess: handleClose,
  });

  function handleClose() {
    onClose();
    reset();
    setTimeout(() => {
      setShowInfo(false);
    }, 500);
  }

  return (
    <Dialog open={open} onClose={() => handleClose()} fullWidth>
      <Container maxWidth="md" sx={{ p: {md: 6, xs: 3}, minHeight: 300, overflowY: 'hidden' }}>
        <form onSubmit={onSubmit}>
          <IconButton
            onClick={() => handleClose()}
            sx={{
              position: 'absolute',
              top: {md: 20, xs: 10},
              right: {md: 20, xs: 10},
            }}
            size="large"
          >
            <Iconify icon="ic:round-close" color="#637381" />
          </IconButton>
          {showInfo && (
            <IconButton
              onClick={() => setShowInfo(false)}
              sx={{
                position: 'absolute',
                top: {md: 20, xs: 10},
                left: {md: 20, xs: 10},
              }}
              size="large"
            >
              <Iconify icon="ph:arrow-left" color="text.disabled" />
            </IconButton>
          )}
          {showInfo ? (
            <WithdrawalInfo />
          ) : (
            <Stack spacing={3}>
              <Stack direction="row" alignItems="center" alignSelf="center" mt={3}>
                <Typography
                  sx={{
                    fontWeight: 700,
                    fontSize: 26,
                    lineHeight: '32px',
                    color: 'success.main',
                    textAlign: 'center',
                  }}
                >
                  {t('Withdraw')}
                </Typography>
                <IconButton onClick={() => setShowInfo(true)}>
                  <Iconify icon="ph:info" color="primary.main"/>
                </IconButton>
              </Stack>
              <Stack sx={{overflowY: 'auto', maxHeight: `calc(100vh - 300px)`}} width={1} >
                <Scrollbar>
                  <Stack spacing={{md: 3, xs: 2}} p={1}>
                      <RHFInput label="Enter Amount" name="amount" control={control} type="number" />
                      <RHFSelectMenu
                        control={control}
                        name="withdrawal_type"
                        label="Withdrawal Type"
                        list={WITHDRAWAL_TYPES}
                      />
                      <RHFSelectMenu
                        control={control}
                        name="trading_account_id"
                        label={t('Trader Account')}
                        list={accounts?.map((acc) => ({ label: acc?.name, value: acc?.id }))}
                      />
                      {type === 'crypto' ? (
                        <>
                          <RHFInput label="Chain" name="chain" control={control} />
                          <RHFInput label="Contract (optional)" name="contract" control={control} />
                          <RHFInput label="Wallet Address" name="wallet_address" control={control} />
                        </>
                      ) : (
                        <>
                          <RHFInput label="Bank Name" name="bank_name" control={control} />
                          <RHFInput
                            label="Bank Account Number"
                            name="bank_amount_number"
                            control={control}
                            type="number"
                          />
                          <RHFInput label="Client Name" name="client_name" control={control} />
                          <RHFInput
                            label="Sort Code"
                            name="sort_code"
                            control={control}
                            placeholder="e.g. XX 00-00-00"
                          />
                        </>
                      )}
                  </Stack>
                </Scrollbar>
              </Stack>
              <Stack direction="row" justifyContent="center">
                <LoadingButton
                  type="submit"
                  variant="contained"
                  size="large"
                  disabled={!isValid}
                  loading={isSubmitting}
                  sx={{ ml: 2, width: 100 }}
                >
                  {t('Withdraw')}
                </LoadingButton>
              </Stack>
            </Stack>
          )}
        </form>
      </Container>
    </Dialog>
  );
};
