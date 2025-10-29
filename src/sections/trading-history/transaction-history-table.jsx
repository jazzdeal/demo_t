import { format } from 'date-fns';
import { useMemo, useState, useCallback } from 'react';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';
import TablePagination from '@mui/material/TablePagination';
import CircularProgress from '@mui/material/CircularProgress';

import { useResponsive } from 'src/hooks/use-responsive';

import { isValidJSON } from 'src/utils/function';
import { exportToExcel } from 'src/utils/export-excel';
import { currencyFlagMap } from 'src/utils/constant/currency';

import { financeApi } from 'src/api/finance';
import { useAuthContext } from 'src/auth/hooks';
import { useLocales, useTranslate } from 'src/locales';
import { useDomainContext } from 'src/contexts/domain-context';

import Iconify from 'src/components/iconify';
import Scrollbar from 'src/components/scrollbar';
import { TableSkeleton } from 'src/components/table';
import { useSnackbar } from 'src/components/snackbar';

import { getCurrenciesList } from '../wallet/banking-modal';
import { TransactionDetailsModal } from './transaction-details-modal';

export const TransactionHistoryTable = ({
  perPage,
  currentPage,
  count,
  transactions,
  isLoading,
  onPageChange,
  onRowsPerPageChange,
  walletId,
}) => {
  const [transaction, setTransaction] = useState(null);
  const [openTransactionModal, setOpenTransactionModal] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  
  const { domainData: domainInfo } = useDomainContext();
  const currencies = getCurrenciesList(domainInfo);
  const { currentLang } = useLocales();
  const { enqueueSnackbar } = useSnackbar();
  const { tradingAccount, user, balance } = useAuthContext();

  const themeSettings = useMemo(
    () =>
      domainInfo?.internal_brand?.theme_setting
        ? JSON.parse(domainInfo?.internal_brand?.theme_setting)
        : {},
    [domainInfo]
  );

  const mdUp = useResponsive('up', 'md');

  const handleOpenTransactionDetails = (t) => {
    setTransaction(t);
    setOpenTransactionModal(true);
  };

  const handleCloseTransactionDetails = () => {
    setTransaction(null);
    setOpenTransactionModal(false);
  };

  const { t } = useTranslate();

  const handleMakeExcelData = async () => {
    try {
      setExportLoading(true);
      setExportProgress(0);
      const data = [];

      const checkParams = {
        wallet_id: walletId,
        page: 1,
        per_page: 1000,
        trading_account_id: tradingAccount || localStorage.getItem("trading_account"),
      };
      
      const checkRes = await financeApi.getTransactions(checkParams);
      const totalTransactions = checkRes?.data?.total_count;
      const perPageExport = 1000;
      const numPages = Math.ceil(totalTransactions / perPageExport);

      setExportProgress(10); // Initial progress

      const promises = [];
      for (let page = 1; page <= numPages; page += 1) {
        const newParams = {
          wallet_id: walletId,
          page,
          per_page: perPageExport,
          trading_account_id: tradingAccount || localStorage.getItem("trading_account"),
        };
        
        promises.push(financeApi.getTransactions(newParams));
      }

      setExportProgress(30); // After creating promises

      const responses = await Promise.all(promises);
      
      setExportProgress(70); // After fetching data

      responses.forEach((newRes) => {
        if (newRes?.data?.transactions) {
          data.push(
            ...newRes.data.transactions
          );
        }
      });

      setExportProgress(90); // After processing data

      setExportLoading(false);
      return data;
    } catch (error) {
      console.error(error);
      enqueueSnackbar(error?.response?.data?.message || 'Export failed', { variant: 'error' });
      setExportLoading(false);
      setExportProgress(0);
      return [];
    }
  };

  const handleExport = useCallback(async () => {
    const dateNow = new Date();
    const exportDate = format(dateNow, "dd.MM.yyyy");
    const excelData = await handleMakeExcelData();

    if (!excelData || excelData.length === 0) {
      setExportProgress(0);
      return;
    }

    const statuses = {
      1: 'APPROVED',
      2: 'PENDING',
      3: 'REJECTED',
      4: 'CANCELED',
      5: 'REFUNDED',
    };

    const transactionTypes = {
      1: 'WIRE',
      2: 'WITHDRAW',
    };

    const normalizedData = excelData
      ?.map((item) => {
        let provider = {};
        if (isValidJSON(item?.provider)) {
          const parsedForm = JSON.parse(item?.provider);
          provider = {...parsedForm};
        } else {
          provider.en = item?.provider;
        }

        return {
          status: statuses[item?.status] || '',
          transaction_type: transactionTypes[item?.transaction_type] || item?.transaction_type || '',
          currency: currencies?.find(c => c.key === item?.currency)?.name || '',
          provider: provider?.[currentLang.value]?.length > 0 ? provider?.[currentLang.value] : provider?.en || '',
          amount: item?.converted_amount ?? item?.amount ?? '',
          date: format(new Date(item?.created_at), 'do MMMM yyyy'),
        };
      });

    setExportProgress(100); // Final progress

    if (normalizedData) {
      exportToExcel(normalizedData, `transactions-export-${exportDate}`);
    }

    // Reset progress after a short delay to show completion
    setTimeout(() => {
      setExportProgress(0);
    }, 1000);

  }, [walletId, tradingAccount, currencies, currentLang, enqueueSnackbar]);

  const tableSettingRule = useMemo(() => {
    if (domainInfo?.internal_brand?.column_settings) {
      return JSON.parse(domainInfo?.internal_brand?.column_settings)?.transactionsTable ?? [];  
    }
    return [];
  }, [domainInfo?.internal_brand?.column_settings]);

  const defaultColumn = useMemo(
    () => {
      // Filter enabled columns and sort by tableSettingRule order
      const enabledColumns = tableSettingRule
        .filter(rule => rule.enabled)
        .map(rule => {
          // Find matching column from default config
          const defaultCol = [
            {
              id: 'status',
              label: t('Status'),
              enabled: true,
              width: 150,
              render: (row) =>
                row?.status === 1 ? (
                  <Typography color="success.main" fontSize={14}>
                    APPROVED
                  </Typography>
                ) : row?.status === 3 ? (
                  <Typography color="error.main" fontSize={14}>
                    REJECTED
                  </Typography>
                ) : row?.status === 2 ? (
                  <Typography color="info.main" fontSize={14}>
                    PENDING
                  </Typography>
                ) : row?.status === 4 ? (
                  <Typography color="error.main" fontSize={14}>
                    CANCELED
                  </Typography>
                ) : row?.status === 5 ? (
                  <Typography color="info.main" fontSize={14}>
                    REFUNDED
                  </Typography>
                ) : null,
            },
            {
              id: 'transaction_type',
              label: t('Transaction Type'), 
              width: 300,
              enabled: !!mdUp,
              render: (row) =>
                row?.transaction_type === 1 ? (
                  <Chip label="WIRE" color="warning" />
                ) : row?.transaction_type === 2 ? (
                  <Chip label="WITHDRAW" color="info" />
                ) : row?.transaction_type ? (
                  <Chip label={row?.transaction_type} color="default" />
                ) : null,
            },
            {
              id: 'currency',
              label: t('Currency'),
              width: 150,
              enabled: !!mdUp,
              render: (row) => (
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Iconify icon={row?.currency ? currencyFlagMap[row?.currency] : currencyFlagMap[1]} />
                  <Typography variant="subtitle2">
                  {currencies?.find(c => c.key === row?.currency) ? currencies?.find(c => c.key === row?.currency)?.name : ''}
                  </Typography>
                </Stack>
              ),
            },
            {
              id: 'payment_method',
              label: t('Payment Method'),
              width: 200,
              enabled: !!mdUp,
              render: (row) => <Typography variant="subtitle2">{row?.payment_method ?? "N/A"}</Typography>,
            },
            {
              id: 'provider',
              label: t('Provider'),
              width: 250,
              render: (row) => {
                let provider = { };
          
                if (isValidJSON(row?.provider)) {
                  const parsedForm = JSON.parse(row?.provider);
                  provider = {...parsedForm};
                } else {
                  provider.en = row?.provider;
                }
          
                return (
                  <Stack direction="row" justifyContent="start">
                    <Typography variant="subtitle2">
                      {provider?.[currentLang.value]?.length > 0 ? provider?.[currentLang.value] : provider?.en ?? ""}
                    </Typography>
                  </Stack>
                );
              },
              enabled: !!mdUp,
            },
            {
              id: 'amount',
              label: t('Margin'),
              width: 150,
              enabled: true,
              render: (row) => (
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography variant="subtitle2">{row?.converted_amount ?? row?.amount ?? ""}</Typography>
                </Stack>
              )
            },
            {
              id: 'created_time',
              label: 'Created Date',
              width: 350,
              render: (row) => format(new Date(row?.created_at), 'do MMMM yyyy'),
              enabled: !!mdUp,
            },
          ].find(col => col.id === rule.id);

          return defaultCol;
        });

      return [
        ...enabledColumns,
        {
          id: 'detail',
          label: '',
          width: 100,
          enabled: !mdUp,
          render: (row) => (
            <IconButton onClick={() => handleOpenTransactionDetails(row)}>
              <Iconify color="text.primary" icon="iconamoon:arrow-right-2" width={28} />
            </IconButton>
          ),
        },
      ];
    },
    [mdUp, t, currencies, tableSettingRule]
  );

  const renderNetDeposit = () => {
    if (!themeSettings?.show_net_deposit) return null;

    // Calculate net deposit from balance data or use placeholder
    // You can replace this with actual net_deposit calculation logic
    const netDeposit = user?.net_deposit || 0;
    const currency = balance?.total?.currency;
    const currencySymbol = currencies?.find(c => c.key === currency)?.symbol;

    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 2, mb: 1 }}>
        <Typography 
          variant="body2" 
          sx={{ 
            color: 'text.secondary',
            fontWeight: 400,
          }}
        >
          Net deposit:
        </Typography>
        <Chip
          label={
            !balance ? (
              <CircularProgress size={16} sx={{ color: 'success.main' }} />
            ) : (
              `${netDeposit} ${currencySymbol}`
            )
          }
          size="small"
          variant="outlined"
          sx={{
            height: 24,
            fontSize: '0.75rem',
            fontWeight: 500,
            color: 'success.main',
            borderColor: 'success.main',
            '& .MuiChip-label': {
              px: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            },
          }}
        />
      </Box>
    );
  };

  return (
    <Card>
      <Stack direction="row" alignItems="center" justifyContent={themeSettings?.show_net_deposit ? "space-between" : "flex-end"} px={2} pt={1}>
        {renderNetDeposit()}
        {themeSettings?.enable_transactions_history_export && (
          <Stack direction="row" alignItems="center" spacing={1}>
            {exportLoading ? (
              <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                <CircularProgress
                  variant="determinate"
                  value={exportProgress}
                  size={32}
                  thickness={4}
                  sx={{
                    color: 'primary.main',
                  }}
                />
                <Box
                  sx={{
                    top: 0,
                    left: 0,
                    bottom: 0,
                    right: 0,
                    position: 'absolute',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Typography
                    variant="caption"
                    component="div"
                    color="text.primary"
                    sx={{ 
                      fontWeight: 'bold',
                      fontSize: '0.7rem',
                    }}
                  >
                    {`${Math.round(exportProgress)}%`}
                  </Typography>
                </Box>
              </Box>
            ) : (
              <Tooltip title={t('Export')}>
                <IconButton
                  onClick={handleExport}
                  disabled={exportLoading}
                  sx={{ pl: 0 }}
                >
                  <Iconify 
                    icon="line-md:downloading-loop"
                    sx={{ 
                      width: 24, 
                      height: 24, 
                      color: 'text.primary',
                    }} 
                  />
                </IconButton>
              </Tooltip>
            )}
          </Stack>
        )}
      </Stack>
      <TableContainer
        sx={{
          borderRadius: 2,
        }}
      >
        <Scrollbar sx={{ width: 1, maxHeight: window.innerHeight - (mdUp ? 365 : 305) }}>
          <Table sx={{ minWidth: { md: 700, xs: 300, position: 'relative' } }}>
            <TableHead
              sx={{ position: 'sticky', top: 0, backgroundColor: 'background.paper', zIndex: 5000 }}
            >
              <TableRow sx={{ whiteSpace: 'nowrap' }}>
                {defaultColumn?.map((item) =>
                  item?.enabled ? (
                    <TableCell key={item.id} sx={{ width: item?.width }}>
                      {item.headerRender ? (
                        item.headerRender()
                      ) : (
                        <Typography sx={{ fontSize: 14, fontWeight: '600' }}>
                          {item.label}
                        </Typography>
                      )}
                    </TableCell>
                  ) : null
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableSkeleton rowCount={10} cellCount={mdUp ? 6 : 3} />
              ) : (
                transactions?.map((row) => (
                  <TableRow
                    hover
                    key={row?.id}
                    sx={{
                      whiteSpace: 'nowrap',
                      th: {
                        borderStyle: 'dotted solid',
                      },
                    }}
                  >
                    {defaultColumn?.map((column, index) =>
                      column?.enabled ? (
                        <TableCell key={row.id + index}>
                          {column?.render ? column?.render(row) : row[column?.id]}
                        </TableCell>
                      ) : null
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Scrollbar>
        <Divider />
        <TablePagination
          component="div"
          labelRowsPerPage="Per page"
          count={count}
          page={currentPage}
          rowsPerPage={perPage}
          rowsPerPageOptions={[5, 10, 25, 50, 100, 200]}
          onPageChange={onPageChange}
          onRowsPerPageChange={onRowsPerPageChange}
        />
      </TableContainer>
      {transaction ? (
        <TransactionDetailsModal
          open={openTransactionModal}
          onClose={handleCloseTransactionDetails}
          transaction={transaction}
        />
      ) : null}
    </Card>
  );
};
