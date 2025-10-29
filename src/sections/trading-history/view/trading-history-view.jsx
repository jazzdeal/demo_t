import { useState, useEffect } from 'react';

import { Stack, Container } from '@mui/system';
import { Link, Typography } from '@mui/material';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';
import { useSearchParams } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { financeApi } from 'src/api/finance';
import { useAuthContext } from 'src/auth/hooks';

import Iconify from 'src/components/iconify';

import { TransactionHistoryTable } from '../transaction-history-table';

export default function TradingHistoryView() {
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [count, setCount] = useState(0);

  const params = useSearchParams();

  const { tradingAccount } = useAuthContext();

  const { t } = useTranslate();

  const getTransactions = async () => {
    try {
      setIsLoading(true);
      const res = await financeApi.getTransactions({
        wallet_id: params?.get('wallet_id'),
        page: currentPage + 1,
        per_page: perPage,
        trading_account_id: tradingAccount || localStorage.getItem("trading_account"),
      });
      if (res?.data?.transactions) {
        setTransactions(res?.data?.transactions);
        setCount(res?.data?.total_count);
      }
      setIsLoading(false);
    } catch (error) {
      console.error('error: ', error);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getTransactions();
  }, [perPage, currentPage, params, tradingAccount]);

  return (
    <Container maxWidth="lg" sx={{ mt: 10 }}>
      <Stack direction='column' sx={{ gap: { md: 7, xs: 3 } }}>
        <Link
          component={RouterLink}
          href={paths.dashboard.wallet}
          sx={{
            display: 'flex',
            alignItems: 'center',
            direction: 'row',
            position: 'absolute',
            top: { md: 120, xs: 90 },
            left: { md: 30, xs: 10 },
          }}
        >
          <Iconify icon="iconamoon:arrow-left-2" color='text.secondary' width={26} />
          <Typography
            sx={{
              fontSize: 18,
              fontWeight: 400,
              color: 'text.secondary',
            }}
          >
            {t("Back to Wallet")}
          </Typography>
        </Link>

        <Typography
          sx={{
            fontWeight: 700,
            fontSize: 26,
            lineHeight: '30px',
            textAlign: 'center',
            color: 'success.main',
          }}
        >
          {t("Transaction history")}
        </Typography>

        <TransactionHistoryTable
          perPage={perPage}
          currentPage={currentPage}
          transactions={transactions}
          count={count}
          isLoading={isLoading}
          walletId={params?.get('wallet_id')}
          onPageChange={(event, index) => setCurrentPage(index)}
          onRowsPerPageChange={(event) => setPerPage(event?.target?.value)}
        />
      </Stack>
    </Container>
  );
}
