import numeral from 'numeral';
import { useMemo, useState, useEffect } from 'react';

import { Stack } from '@mui/system';
import {
  Card,
  Link,
  Button,
  IconButton,
  Typography,
  CardContent,
} from '@mui/material';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { useResponsive } from 'src/hooks/use-responsive';
import { useCopyToClipboard } from 'src/hooks/use-copy-to-clipboard';

import { useTranslate } from 'src/locales';
import { useAuthContext } from 'src/auth/hooks';
import { financeApi, useGetBalance } from 'src/api/finance';
import { useDomainContext } from 'src/contexts/domain-context';

import Iconify from 'src/components/iconify';
import { useSettingsContext } from 'src/components/settings';

import WithdrawalDialog from './wd-modal';
import { DepositModal } from './deposit-modal';
import { getCurrenciesList } from './banking-modal';

const useWallets = () => {
  const [wallets, setWallets] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuthContext();

  const getWallets = async () => {
    try {
      setIsLoading(true);
      const res = await financeApi.getWallets({ client_id: user?.id });
      if (res?.data?.wallets && Object.keys(res?.data?.wallets).length > 0) {
        setWallets(
          [
            ...res?.data?.wallets?.tron,
            ...res?.data?.wallets?.tether,
            ...res?.data?.wallets?.erc20,
            ...res?.data?.wallets?.ethereum,
            ...res?.data?.wallets?.bitcoin,
          ]?.filter((w) => w?.enabled)
        );
      }
      setIsLoading(false);
    } catch (error) {
      console.error('error: ', error);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getWallets();
  }, []);

  return { wallets, isLoading };
};

export const Wallets = (props) => {
  const [openDeposit, setOpenDeposit] = useState(false);
  const [openWithdraw, setOpenWithdraw] = useState(false);

  const { user, tradingAccount, accounts } = useAuthContext();
  const { domainData: domainInfo } = useDomainContext();
  const currencies = getCurrenciesList(domainInfo);

  const { wallets, isLoading } = useWallets();

  const { balance } = useGetBalance();

  const { copy } = useCopyToClipboard();

  const mdUp = useResponsive('up', 'md');

  const settings = useSettingsContext();

  const { t } = useTranslate();

  const currentBalance = useMemo(() => {
    if (tradingAccount) {
      return balance?.[tradingAccount];
    }
    if (localStorage.getItem("trading_account")) {
      return balance?.[localStorage.getItem("trading_account")];
    }
    return balance?.total ? balance?.total : {};
    
  }, [balance, tradingAccount]);

  const currency = useMemo(() => {
    if (tradingAccount) {
      const accountCurrency = accounts?.find(acc => acc?.id == tradingAccount)?.currency;
      return currencies?.find(curr => curr?.key === accountCurrency)?.symbol ?? "";
    } 
      const accountCurrency = accounts?.find(acc => acc?.id == localStorage.getItem("trading_account"))?.currency;
      return currencies?.find(curr => curr?.key === accountCurrency)?.symbol ?? "";
    
  }, [tradingAccount, accounts, currencies]);

  return (
    <>
      <Stack spacing={4}>
        <Card>
          <CardContent>
            <Stack spacing={3}>
              <Stack
                direction={mdUp ? 'row' : 'column'}
                alignItems="center"
                justifyContent="space-between"
                spacing={mdUp ? 0 : 2}
              >
                <Stack sx={{ alignItems: mdUp ? "" : "center" }}>
                  <Typography
                    sx={{ fontWeight: 500, fontSize: 18, lineHeight: '21px', color: '#637381' }}
                  >
                    {t("Balance")}
                  </Typography>
                  <Typography sx={{ fontSize: 26, fontWeight: 500, color: 'text.primary' }}>
                    {currency} {currentBalance?.balance ? numeral(currentBalance.balance).format('0,0.00') : "0.00"}
                  </Typography>
                </Stack>

                <Stack direction="row" alignItems="center" spacing={3}>
                  <Button
                    onClick={() => {
                      setOpenDeposit(true);
                    }}
                    variant="contained"
                    sx={{
                      backgroundColor: settings?.themeMode === 'dark' ? '' : '#212B36',
                      color: settings?.themeMode === 'dark' ? '#000' : '#fff',
                      width: 100,
                    }}
                  >
                    {t("Deposit")}
                  </Button>
                  <Button
                    onClick={() => setOpenWithdraw(true)}
                    variant="contained"
                    sx={{
                      backgroundColor: settings?.themeMode === 'dark' ? '' : '#212B36',
                      color: settings?.themeMode === 'dark' ? '#000' : '#fff',
                      width: 100,
                    }}
                  >
                    {t("Withdraw")}
                  </Button>
                </Stack>
              </Stack>

              <Stack
                direction={mdUp ? 'row' : 'column'}
                alignItems="center"
                justifyContent="space-between"
                spacing={mdUp ? 0 : 2}
              >
                <Stack
                  direction={mdUp ? 'row' : 'column'}
                  alignItems="center"
                  spacing={mdUp ? 4 : 2}
                >
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Iconify icon="mdi:account" color="#637381" />
                    <Typography
                      sx={{
                        fontWeight: 500,
                        fontSize: 14,
                        lineHeight: '16px',
                        color: '#637381',
                      }}
                    >
                      Account ID:
                    </Typography>
                    <Typography
                      sx={{
                        fontWeight: 500,
                        fontSize: 14,
                        lineHeight: '16px',
                        color: 'text.primary',
                      }}
                    >
                      {user ? `25384246${user.id}` : ""}
                    </Typography>
                    <IconButton onClick={() => copy(`25384246${user?.id}`)}>
                      <Iconify icon="ph:copy" color="primary.main" />
                    </IconButton>
                  </Stack>

                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Iconify icon="ion:wallet" color="#637381" />
                    <Typography
                      sx={{
                        fontWeight: 500,
                        fontSize: 14,
                        lineHeight: '16px',
                        color: '#637381',
                      }}
                    >
                      Wallet ID:
                    </Typography>
                    <Typography
                      sx={{
                        fontWeight: 500,
                        fontSize: 14,
                        lineHeight: '16px',
                        color: 'text.primary',
                      }}
                    >
                      73478273828
                    </Typography>
                    <IconButton onClick={() => copy('73478273828')}>
                      <Iconify icon="ph:copy" color="primary.main" />
                    </IconButton>
                  </Stack>
                </Stack>

                <Link
                  component={RouterLink}
                  href={`${paths.dashboard.trading_history}`}
                  sx={{
                    fontWeight: 600,
                    fontSize: 16,
                    lineHeight: '19px',
                    textDecoration: 'underline',
                    color: '#00A76F',
                    cursor: 'pointer',
                  }}
                >
                  {t("Transaction history")}
                </Link>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </Stack>

      <DepositModal
        open={openDeposit}
        onClose={() => setOpenDeposit(false)}
        wallets={wallets}
      />

      <WithdrawalDialog open={openWithdraw} onClose={() => setOpenWithdraw(false)} />
    </>
  );
};
