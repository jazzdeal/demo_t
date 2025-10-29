import numeral from 'numeral';
import { isEqual } from 'lodash';
import { format } from 'date-fns';
import { useMemo, useState, useEffect, useCallback } from 'react';

// mui
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Tabs from '@mui/material/Tabs';
import Badge from '@mui/material/Badge';
import Table from '@mui/material/Table';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import { alpha } from '@mui/material/styles';
import TableBody from '@mui/material/TableBody';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import LoadingButton from '@mui/lab/LoadingButton';
import TableContainer from '@mui/material/TableContainer';
import CircularProgress from '@mui/material/CircularProgress';

import { useBoolean } from 'src/hooks/use-boolean';
import { useLocalDomainInfo } from 'src/hooks/use-local-domain-info';

import { exportToExcel } from 'src/utils/export-excel';

import { useTranslate } from 'src/locales';
// api
import { financeApi } from 'src/api/finance';
import { useAuthContext } from 'src/auth/hooks';

import Label from 'src/components/label';
import Iconify from 'src/components/iconify';
import SvgColor from 'src/components/svg-color';
import Scrollbar from 'src/components/scrollbar';
import { useSnackbar } from 'src/components/snackbar';
import { ConfirmDialog } from 'src/components/custom-dialog';
// components
import {
  useTable,
  TableNoData,
  TableSkeleton,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

import { getCurrenciesList } from 'src/sections/wallet/banking-modal';

import PositionTableRow from './position-table-row';
import { TableModal } from './table-settings-modal';
import { PositionEditModal } from './position-edit-modal';
import { GET_DEFAULT_COLUMN } from './position-table-column';

const originTableSetting = [
  {id: 'direction', enabled: true, label: 'Direction', order: 0},
  {id: 'id', enabled: true, label: 'ID', order: 1},
  {id: 'symbol', enabled: true, label: 'Symbol', order: 2},
  {id: 'status', enabled: true, label: 'Status', order: 3},
  {id: 'amount', enabled: true, label: 'Margin', order: 4},
  {id: 'swap', enabled: true, label: 'Swap', order: 5},
  {id: 'unit', enabled: true, label: 'Unit', order: 6},
  {id: 'set_rate', enabled: true, label: 'Set', order: 7},
  {id: 'entry_price', enabled: true, label: 'Entry Price', order: 8},
  {id: 'market_price', enabled: true, label: 'Market Price', order: 9},
  {id: 'change', enabled: true, label: 'Change', order: 10},
  {id: 'leverage', enabled: true, label: 'Leverage', order: 11},
  {id: 't/p', enabled: true, label: 'T/P', order: 12},
  {id: 's/l', enabled: true, label: 'S/L', order: 13},
  {id: 'profit/loss', enabled: true, label: 'Profit/Loss', order: 14},
  {id: 'created_time', enabled: true, label: 'Created Time', order: 15},
  {id: 'closed_time', enabled: true, label: 'Closed Time', order: 16},
  {id: 'profit/action', enabled: true, label: 'Action', order: 17},
];

const icon = (name) => (
  <SvgColor
    src={`/assets/icons/terminal/${name}.svg`}
    sx={{ width: 1, height: 1, color: 'text.primary' }}
  />
);

export default function PositionList({
  isFullScreen,
  setIsFullScreen,
  selectedTicker,
  positions,
  totalCountInfo,
  isLoading,
  setFilters,
  filters,
  mutate,
  mobile,
  balance = {},
  onSelectTicker = () => {},
}) {
  const table = useTable();
  const confirmCopy = useBoolean();
  const confirmUpdate = useBoolean();
  const confirmCloseAll = useBoolean();
  const isCloseLoading = useBoolean();
  const isCopyLoading = useBoolean();
  const { enqueueSnackbar } = useSnackbar();
  const { domainData } = useLocalDomainInfo();
  const { tradingAccount } = useAuthContext();
  const currencies = getCurrenciesList(domainData);

  const [selectedPosition, setSelectedPosition] = useState(undefined);

  const [rule, setRule] = useState();
  const [defaultRule, setDefaultRule] = useState(originTableSetting);

  const [tableModal, setTableModal] = useState(false);
  const [isCloseAllLoading, setIsCloseAllLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  const { t } = useTranslate();

  const [totalCount, setTotalCount] = useState(0);

  const STATUS_OPTIONS = [
    { value: 'all', label: t('All') },
    { value: 'buy', label: t('Buy') },
    { value: 'sell', label: t('Sell') },
    { value: 'active', label: t('Active') },
    { value: 'pending', label: t('Pending') },
    { value: 'closed', label: t('Closed') },
    { value: 'rejected', label: t('Rejected') },
  ];

  const isShowRejected = useMemo(() => {
    const internalBrand = JSON.parse(localStorage.getItem('domain_data'))?.internal_brand || {};
    const themeSetting = internalBrand?.theme_setting
      ? JSON.parse(internalBrand?.theme_setting)
      : {};
    return themeSetting?.show_rejected ?? false;
  });

  const isExportEnabled = useMemo(() => {
    const internalBrand = JSON.parse(localStorage.getItem('domain_data'))?.internal_brand || {};
    const themeSetting = internalBrand?.theme_setting
      ? JSON.parse(internalBrand?.theme_setting)
      : {};
    return themeSetting?.enable_transactions_export ?? false;
  });

  useEffect(() => {
    const localSettings = localStorage.getItem('column_settings');
    if (localSettings) {
      setRule(JSON.parse(localSettings));
    } else if (domainData?.internal_brand?.column_settings) {
      setRule(JSON.parse(domainData?.internal_brand?.column_settings)?.positionsTable);
    } else {
      setRule(originTableSetting)
    }
  }, [domainData?.internal_brand?.column_settings]);

  useEffect(() => {
    if (domainData?.internal_brand?.column_settings) {
      setDefaultRule(JSON.parse(domainData?.internal_brand?.column_settings)?.positionsTable ?? originTableSetting);
    } else {
      setDefaultRule(originTableSetting)
    }
  }, [domainData?.internal_brand?.column_settings]);

  const updateRule = async (newRule) => {
    setRule(newRule);
    localStorage.setItem('column_settings', JSON.stringify(newRule));
  };

  const handleClosePosition = async (position) => {
    try {
      isCloseLoading.onTrue();
      await financeApi.updatePosition(position?.id, { close: true });
      mutate();
      setTimeout(() => {
        enqueueSnackbar('Position is closed successfully!');
        playNotification();
      }, 1000);
    } catch (error) {
      console.error('error: ', error);
    } finally {
      isCloseLoading.onFalse();
    }
  };

  const handleCopyPosition = async () => {
    try {
      isCopyLoading.onTrue();
      await financeApi.copyPosition({ id: selectedPosition?.id });
      mutate();
      setTimeout(() => {
        enqueueSnackbar('Position is copied successfully!');
      }, 1000);
      confirmCopy.onFalse();
    } catch (error) {
      enqueueSnackbar(error??"", { variant: 'error' });
    } finally {
      setSelectedPosition(undefined);
      isCopyLoading.onFalse();
      confirmCopy.onFalse()
    }
  };

  const statusOptions = useMemo(() => {
    if (selectedTicker) {
      return [
        ...STATUS_OPTIONS,
        {
          value: 'ticker',
          label: `${t('Show only')} ${selectedTicker?.base_currency_symbol}-${
            selectedTicker?.currency_symbol
          }`,
        },
      ];
    }
    return [...STATUS_OPTIONS, { value: 'ticker', label: `${t('Show only')} N/A` }];
  }, [selectedTicker, t]);

  useEffect(() => {
    if (positions?.length) {
      setTotalCount(totalCountInfo);
    }
    if (!isLoading && totalCountInfo === 0) {
      setTotalCount(0);
    }
  }, [totalCountInfo, positions, isLoading]);

  useEffect(() => {
    if (selectedTicker) {
      if (filters?.ticker) {
        setFilters((prev) => ({ ...prev, ticker_id: selectedTicker.id }));
      }
    }
  }, [selectedTicker]);

  const notFound = !positions?.length && !isLoading;

  const handleFilterStatus = useCallback(
    (event, newValue) => {
      switch (newValue) {
        case 'active':
          setFilters({ page: 1, per_page: filters?.per_page, active: 1 });
          break;
        case 'pending':
          setFilters({ page: 1, per_page: filters?.per_page, pending: 1 });
          break;
        case 'closed':
          setFilters({ page: 1, per_page: filters?.per_page, closed: 1 });
          break;
        case 'buy':
          setFilters({ page: 1, per_page: filters?.per_page, buy: 1 });
          break;
        case 'sell':
          setFilters({ page: 1, per_page: filters?.per_page, sell: 1 });
          break;
        case 'rejected':
          setFilters({ page: 1, per_page: filters?.per_page, rejected: 1 });
          break;
        case 'ticker':
          setFilters({
            page: 1,
            per_page: filters?.per_page,
            ticker: 'true',
            ticker_id: selectedTicker?.id,
          });
          break;
        default:
          setFilters({ page: 1, per_page: filters?.per_page });
      }
    },
    [table]
  );

  const statusValue = useMemo(() => {
    let value = 'all';
    if (filters?.active) value = 'active';
    if (filters?.pending) value = 'pending';
    if (filters?.closed) value = 'closed';
    if (filters?.rejected) value = 'rejected';
    if (filters?.sell) value = 'sell';
    if (filters?.buy) value = 'buy';
    if (filters?.ticker) value = 'ticker';
    return value;
  }, [filters]);

  const DEFAULT_COLUMN = useMemo(() => {
    if (domainData) {
      const themeSetting = JSON.parse(domainData?.internal_brand?.theme_setting);
      const showPositionCopy = themeSetting?.show_position_copy;
      const showLeverage = domainData?.internal_brand?.enable_leverage ?? true;
      const COLUMN = GET_DEFAULT_COLUMN(
        domainData?.internal_brand?.show_usd,
        showPositionCopy,
        showLeverage,
        onSelectTicker,
        currencies
      );
      return COLUMN;
    }
    return [];
  }, [domainData, currencies]);

  const tableColumn = useMemo(() => {
    if (rule?.length > 0) {
      const updateColumn = DEFAULT_COLUMN?.filter((column) => column)
        ?.map((item) => ({
          ...item,
          enabled: rule?.find((ruleItem) => item?.id === ruleItem?.id)?.enabled,
          order: rule?.find((ruleItem) => item?.id === ruleItem?.id)?.order,
        }))
        ?.sort((a, b) => a.order - b.order);
      return updateColumn;
    }
    return DEFAULT_COLUMN?.map((item, index) => ({
      ...item,
      order: index,
    }));
  }, [rule, DEFAULT_COLUMN]);

  const isDefaultTable = useMemo(()=> {
    const ruleInfo = rule?.map((item, index) => ({ id: item?.id, order: index }));
    const defaultRuleInfo = defaultRule?.filter((ruleItem)=> ruleItem?.enabled)?.map((item, index) => ({ id: item?.id, order: index }));
    return isEqual(ruleInfo, defaultRuleInfo);
  }, [rule, defaultRule]);

  const currentBalance = useMemo(() => {
    if (tradingAccount) {
      return balance?.[tradingAccount];
    }
    if (localStorage.getItem('trading_account')) {
      return balance?.[localStorage.getItem('trading_account')];
    }
    return balance?.total ? balance?.total : {};
  }, [balance, tradingAccount]);

  const playNotification = () => {
    const defaultSound = '/assets/sounds/ok.wav';
    const audio = new Audio(defaultSound);
    audio.play();
  };

  const handleCloseAllPositions = async () => {
    try {
      if (positions?.length === 0) return;

      setIsCloseAllLoading(true);
      /* eslint-disable */
      for (const pos of positions) {
        if (pos?.status !== 2) {
          await financeApi.updatePosition(pos?.id, { close: true });
        }
      }
      setIsCloseAllLoading(false);
      enqueueSnackbar("Positions successfully closed");
      confirmCloseAll.onFalse();
    } catch (error) {
      setIsCloseAllLoading(false);
      enqueueSnackbar(error?.message || "Failed to close positions", { variant: 'error' });
    }
  }

  const handleMakeExcelData = async () => {
    try {
      setExportLoading(true);
      setExportProgress(0);
      const data = [];

      const checkParams = {
        page: 1,
        per_page: 1000,
        ...filters,
      };
      
      const checkRes = await financeApi.getPositions(checkParams);
      const totalPositions = checkRes?.data?.total_count;
      const perPage = 1000;
      const numPages = Math.ceil(totalPositions / perPage);

      setExportProgress(10); // Initial progress

      const promises = [];
      for (let page = 1; page <= numPages; page += 1) {
        const newParams = {
          page,
          per_page: perPage,
          ...filters,
        };
        
        promises.push(financeApi.getPositions(newParams));
      }

      setExportProgress(30); // After creating promises

      const responses = await Promise.all(promises);
      
      setExportProgress(70); // After fetching data

      responses.forEach((newRes) => {
        if (newRes?.data?.positions) {
          data.push(
            ...newRes.data.positions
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

    let orderMapping;

    let normalizedData;

    if (rule?.length > 0) {
      orderMapping = rule?.reduce((acc, curr) => {
        acc[curr.id] = curr.order;
        return acc;
      }, {});
    }

    const statuses = {
      0: 'Pending',
      1: 'Active',
      2: 'Closed',
    };

    const directions = {
      0: 'ALL',
      1: 'BUY',
      2: 'SELL',
    };

    normalizedData = excelData
      ?.map((item) => ({
        direction: directions[item?.position_type],
        id: item?.id,
        symbol: item?.ticker_sym,
        status: statuses[item?.status],
        amount: item?.amount,
        swap: item?.swap,
        unit: item?.unit,
        set_rate: item?.set_rate,
        entry_price: item?.opened_amount,
        market_price: item?.market_price,
        change: item?.change,
        leverage: item?.l_leverage_amount,
        "t/p": item?.l_tp,
        "s/l": item?.l_sl,
        "profit/loss": item?.profit,
        created_time: format(new Date(item?.created_at), "yyyy-MM-dd HH:mm"),
        closed_time: item?.closed_at ? format(new Date(item?.closed_at), "yyyy-MM-dd HH:mm") : '',
      }));

    if (rule?.length > 0) {
      normalizedData = normalizedData?.map(obj => {
        const filteredObj = {};
        Object.keys(obj).forEach(key => {
          if (rule.some(item => item.id === key && item.enabled)) {
            filteredObj[key] = obj[key];
          }
        });
        return filteredObj;
      })?.map(obj => {
        const sortedObj = {};
        Object.keys(obj)
          ?.sort((a, b) => orderMapping[a] - orderMapping[b])
          ?.forEach(key => {
            sortedObj[key] = obj[key];
          });
        return sortedObj;
      });
    }

    setExportProgress(100); // Final progress

    if (normalizedData) {
      exportToExcel(normalizedData, `positions-export-${exportDate}`);
    }

    // Reset progress after a short delay to show completion
    setTimeout(() => {
      setExportProgress(0);
    }, 1000);

  }, [filters, rule, enqueueSnackbar]);

  return (
    <Card sx={{ width: 1 }}>
      <Scrollbar>
        <Stack direction="row" alignItems="center" justifyContent="space-between" px={2} pt={1}>
          {mobile && (
            <Stack direction="row" alignItems="center" gap={3} pr={2} pl={1}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <LoadingButton 
                  loading={isCloseAllLoading}
                  variant="contained"
                  size="small"
                  color="error"
                  onClick={confirmCloseAll.onTrue}
                  sx={{ whiteSpace: 'nowrap'}}
                >
                  Close All
                </LoadingButton>
              </Stack>
              {isExportEnabled && (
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
              <Stack direction="row" alignItems="center" spacing={1}>
                <Typography
                  variant="subtitle2"
                  sx={{ color: 'text.primary', whiteSpace: 'nowrap' }}
                >
                  {t('Close P/L')} :
                </Typography>
                <Typography
                  variant="subtitle2"
                  color={
                    Number(currentBalance?.closed_pl) <= 0
                      ? 'error.main'
                      : Number(currentBalance?.closed_pl) > 0
                        ? 'success.main'
                        : 'text.secondary'
                  }
                >
                  {currentBalance?.closed_pl ? numeral(currentBalance?.closed_pl).format('0,0.00') : ''}
                </Typography>
              </Stack>
              {domainData?.internal_brand?.credit ? (
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography
                    variant="subtitle2"
                    sx={{ color: 'text.primary', whiteSpace: 'nowrap' }}
                  >
                    {t('Credit')}:
                  </Typography>
                  <Typography
                    variant="subtitle2"
                    color={
                      Number(currentBalance?.credit) <= 0
                        ? 'error.main'
                        : Number(currentBalance?.credit) > 0
                          ? 'success.main'
                          : 'text.secondary'
                    }
                  >
                    {currentBalance?.credit ? Number(currentBalance?.credit) : ''}
                  </Typography>
                </Stack>
              ) : null}
              {!mobile && (
                <Tooltip title={isFullScreen ? 'Small Screen' : 'Full Screen'}>
                  <IconButton
                    onClick={() => setIsFullScreen((prev) => !prev)}
                    sx={{
                      width: 38,
                      height: 38,
                      borderRadius: 1,
                    }}
                  >
                    {icon(isFullScreen ? 'zoom-in' : 'zoom-out')}
                  </IconButton>
                </Tooltip>
              )}
              <Tooltip title="Table Setting">
                <IconButton onClick={() => setTableModal(true)} sx={{ pl: 0 }}>
                  {isDefaultTable ? (
                    <SvgColor
                      src="/assets/icons/navbar/ic_settings.svg"
                      sx={{ width: 24, height: 24, color: 'text.primary' }}
                    />
                  ) : (
                    <Badge variant="dot" color="error">
                      <SvgColor
                        src="/assets/icons/navbar/ic_settings.svg"
                        sx={{ width: 24, height: 24, color: 'text.primary' }}
                      />
                    </Badge>
                  )}
                </IconButton>
              </Tooltip>
            </Stack>
          )}
        </Stack>
        <Stack direction="row" alignItems="center" justifyContent="space-between" px={2}>
          <Scrollbar style={{ overflowX: 'auto', maxWidth: '100%' }}>
            <Tabs
              value={statusValue}
              onChange={handleFilterStatus}
              allowScrollButtonsMobile={true}
              TabIndicatorProps={{
                style: {
                  background:
                    (statusValue === 'active' && '#00A76F') ||
                    (statusValue === 'pending' && '#FFAB00') ||
                    (statusValue === 'closed' && '#FF5630') ||
                    (statusValue === 'buy' && '#00A76F') ||
                    (statusValue === 'sell' && '#FF5630') ||
                    (statusValue === 'ticker' && '#00B8D9') ||
                    (statusValue === 'rejected' && '#B71833') ||
                    (statusValue === undefined && '#164E63') ||
                    'default',
                },
              }}
              sx={{
                boxShadow: (theme) => `inset 0 -2px 0 0 ${alpha(theme.palette.grey[500], 0.08)}`,
                ml: mobile ? 0 : 0,
                '& .MuiTabs-scrollButtons': { display: 'none', mr: 0 },
              }}
            >
              {statusOptions?.map(
                (tab) =>
                  (tab.value != 'rejected' || (tab.value === 'rejected' && isShowRejected)) && (
                    <Tab
                      sx={{ mr: 0 }}
                      key={tab.value}
                      iconPosition="end"
                      value={tab.value}
                      label={
                        <Label
                          sx={{ cursor: 'pointer', mr: 0, minWidth: 50 }}
                          variant={
                            (((tab.value === 'all' &&
                              filters.active !== 1 &&
                              filters.pending !== 1 &&
                              filters.ticker !== 'true' &&
                              filters.sell !== 1 &&
                              filters.buy !== 1 &&
                              filters.rejected !== 1 &&
                              filters.closed !== 1) ||
                              (tab.value === 'active' && filters.active === 1) ||
                              (tab.value === 'pending' && filters.pending === 1) ||
                              (tab.value === 'closed' && filters.closed === 1) ||
                              (tab.value === 'buy' && filters.buy === 1) ||
                              (tab.value === 'rejected' && filters.rejected === 1) ||
                              (tab.value === 'ticker' && filters.ticker === 'true') ||
                              (tab.value === 'sell' && filters.sell === 1)) &&
                              'filled') ||
                            'soft'
                          }
                          color={
                            (tab.value === 'all' && 'green') ||
                            (tab.value === 'active' && 'success') ||
                            (tab.value === 'pending' && 'warning') ||
                            (tab.value === 'closed' && 'error') ||
                            (tab.value === 'buy' && 'success') ||
                            (tab.value === 'sell' && 'error') ||
                            (tab.value === 'rejected' && 'error') ||
                            (tab.value === 'ticker' && 'info') ||
                            'default'
                          }
                        >
                          {tab.label}
                        </Label>
                      }
                    />
                  )
              )}
            </Tabs>
          </Scrollbar>
          {!mobile && (
            <Stack direction="row" alignItems="center" gap={3} pr={2} pl={3}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <LoadingButton
                  loading={isCloseAllLoading} 
                  variant="contained"
                  size="small"
                  color="error"
                  onClick={confirmCloseAll.onTrue}
                  sx={{ whiteSpace: 'nowrap'}}
                >
                  Close All
                </LoadingButton>
              </Stack>
              {isExportEnabled && (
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
              <Stack direction="row" alignItems="center" spacing={1}>
                <Typography
                  variant="subtitle2"
                  sx={{ color: 'text.primary', whiteSpace: 'nowrap' }}
                >
                  {t('Close P/L')} :
                </Typography>
                <Typography
                  variant="subtitle2"
                  color={
                    Number(currentBalance?.closed_pl) <= 0
                      ? 'error.main'
                      : Number(currentBalance?.closed_pl) > 0
                        ? 'success.main'
                        : 'text.secondary'
                  }
                >
                  {currentBalance?.closed_pl ? numeral(currentBalance?.closed_pl).format('0,0.00') : ''}
                </Typography>
              </Stack>
              {domainData?.internal_brand?.credit ? (
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography
                    variant="subtitle2"
                    sx={{ color: 'text.primary', whiteSpace: 'nowrap' }}
                  >
                    {t('Credit')}:
                  </Typography>
                  <Typography
                    variant="subtitle2"
                    color={
                      Number(currentBalance?.credit) <= 0
                        ? 'error.main'
                        : Number(currentBalance?.credit) > 0
                          ? 'success.main'
                          : 'text.secondary'
                    }
                  >
                    {currentBalance?.credit ? Number(currentBalance?.credit) : ''}
                  </Typography>
                </Stack>
              ) : null}
              {!mobile && (
                <Tooltip title={isFullScreen ? 'Small Screen' : 'Full Screen'}>
                  <IconButton
                    onClick={() => setIsFullScreen((prev) => !prev)}
                    sx={{
                      width: 38,
                      height: 38,
                      borderRadius: 1,
                    }}
                  >
                    {icon(isFullScreen ? 'zoom-in' : 'zoom-out')}
                  </IconButton>
                </Tooltip>
              )}
              <Tooltip title="Table Setting">
                <IconButton onClick={() => setTableModal(true)} sx={{ pl: 0 }}>
                  {isDefaultTable ? (
                    <SvgColor
                      src="/assets/icons/navbar/ic_settings.svg"
                      sx={{ width: 24, height: 24, color: 'text.primary' }}
                    />
                  ) : (
                    <Badge variant="dot" color="error">
                      <SvgColor
                        src="/assets/icons/navbar/ic_settings.svg"
                        sx={{ width: 24, height: 24, color: 'text.primary' }}
                      />
                    </Badge>
                  )}
                </IconButton>
              </Tooltip>
            </Stack>
          )}
        </Stack>
      </Scrollbar>
      <TableContainer sx={{ position: 'relative', overflow: 'unset' }}>
        <Scrollbar
          sx={{
            width: 1,
            maxHeight: mobile
              ? window.innerHeight - 300
              : isFullScreen
                ? window.innerHeight - 285
                : 285,
          }}
        >
          <Table size="small" sx={{ minWidth: 960, position: 'relative' }}>
            <TableHeadCustom
              sx={{ position: 'sticky', top: 0, backgroundColor: 'background.paper', zIndex: 5000 }}
              order={table.order}
              orderBy={table.orderBy}
              onSort={table.onSort}
              headLabel={tableColumn}
            />
            <TableBody>
              {isLoading ? (
                <TableSkeleton
                  rowCount={isFullScreen ? (filters?.per_page > 20 ? 18 : filters?.per_page) : 5}
                  cellCount={DEFAULT_COLUMN?.length ?? 0}
                />
              ) : (
                <>
                  {positions?.map((row) => (
                    <PositionTableRow
                      key={row.id}
                      row={row}
                      onCopy={() => {
                        confirmCopy.onTrue();
                        setSelectedPosition(row);
                      }}
                      onEdit={() => {
                        confirmUpdate.onTrue();
                        setSelectedPosition(row);
                      }}
                      onClose={() => handleClosePosition(row)}
                      isCloseLoading={isCloseLoading}
                      tableColumn={tableColumn}
                    />
                  ))}
                </>
              )}
            </TableBody>
          </Table>
        </Scrollbar>
      </TableContainer>

      <TableNoData notFound={notFound} isFullScreen={isFullScreen} />
      <Divider />
      <TablePaginationCustom
        count={totalCount}
        page={filters?.page ? filters.page - 1 : 0}
        rowsPerPage={filters?.per_page ?? 10}
        onPageChange={(event, newPage) => setFilters((prev) => ({ ...prev, page: newPage + 1 }))}
        onRowsPerPageChange={(event) =>
          setFilters((prev) => ({ ...prev, page: 0, per_page: event?.target?.value }))
        }
      />
      <ConfirmDialog
        open={confirmCopy.value}
        onClose={confirmCopy.onFalse}
        title="Copy Position"
        content={
          <Typography color="text.primary" sx={{ fontSize: 15 }}>
            Are you sure want to copy this position?
          </Typography>
        }
        action={
          <LoadingButton
            loading={isCopyLoading.value}
            variant="contained"
            color="success"
            onClick={() => {
              handleCopyPosition();
            }}
          >
            Copy
          </LoadingButton>
        }
      />
      <ConfirmDialog
        open={confirmCloseAll.value}
        onClose={confirmCloseAll.onFalse}
        title="Close All Positions"
        content={
          <Typography color="text.primary" sx={{ fontSize: 15 }}>
            Are you sure you want to close all active positions? This action cannot be undone.
          </Typography>
        }
        action={
          <LoadingButton
            loading={isCloseAllLoading}
            variant="contained"
            color="error"
            onClick={handleCloseAllPositions}
          >
            Close All
          </LoadingButton>
        }
      />
      <PositionEditModal
        ticker={selectedTicker}
        position={selectedPosition}
        open={confirmUpdate.value}
        onClose={() => confirmUpdate.onFalse()}
        mutate={mutate}
        setSelectedPosition={setSelectedPosition}
      />

      <TableModal
        open={tableModal}
        defaultRule={defaultRule}
        onClose={() => setTableModal(false)}
        tableColumn={tableColumn}
        updateRule={updateRule}
      />
    </Card>
  );
}