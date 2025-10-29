import { format } from 'date-fns';

import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import Label from 'src/components/label';
import Iconify from 'src/components/iconify';
import SvgColor from 'src/components/svg-color';

export const GET_DEFAULT_COLUMN = (showUsd = true, showPositionCopy = false, showLeverage = true,  onSelectTicker = () => {}, currencies = []) => ([
  {
    id: 'direction',
    label: 'Direction',
    width: 115,
    render: (row) => {
      const directions = {
        0: 'OWNED',
        1: 'BUY',
        2: 'SELL',
      };
      return (
        <Typography
          variant="subtitle2"
          color={(theme) => {
            let color = 'default';
            switch (row?.position_type) {
              case 0:
                color = theme.palette.warning.main;
                break;
              case 1:
                color = theme.palette.success.main;
                break;
              case 2:
                color = theme.palette.error.main;
                break;
              default:
                color = 'default';
            }
            return color;
          }}
        >
          {directions[row?.position_type]}
        </Typography>
      );
    },
  },
  {
    id: 'id',
    label: 'ID',
    width: 100,
    render: (row, onEdit) => (
        <Typography  onClick={() => onEdit(row?.id)} sx={{ cursor: "pointer" }}>
          {row?.id}
        </Typography>
      ),
  },
  {
    id: 'symbol',
    label: 'Symbol',
    width: 200,
    render: (row, onEdit) => {
      if (showUsd) {
        return (
          <Typography 
            sx={{ cursor: "pointer" }} 
            onClick={() => {
              onSelectTicker(row?.ticker)
              onEdit(row?.id)
            }}
          >
            {row?.ticker?.base_currency_symbol}-{row?.ticker?.currency_symbol}
          </Typography>
        );
      }
      if (!showUsd && row?.ticker?.currency_symbol === 'USD') {
        return (
          <Typography 
            sx={{ cursor: "pointer" }} 
            onClick={() => {
              onSelectTicker(row?.ticker)
              onEdit(row?.id)
            }}
          >
            {row?.ticker?.base_currency_symbol}
          </Typography>
        );
      }
      return (
        <Typography 
          sx={{ cursor: "pointer" }} 
          onClick={() => {
            onSelectTicker(row?.ticker)
            onEdit(row?.id)
          }}
        >
            {row?.ticker?.base_currency_symbol}-{row?.ticker?.currency_symbol}
        </Typography>
      );
    },
  },
  {
    id: 'status',
    label: 'Status',
    width: 180,
    render: (row) => {
      const entryPrice = row?.opened_amount
        ? Number(Number(row?.opened_amount) * 100000 / 100000).toFixed(2)
        : 0;
      const marketPrice = row?.market_price ? Number(row.market_price).toFixed(2) : 0;
      const statuses = {
        0: 'Pending',
        1: 'Active',
        2: 'Closed',
        3: 'Failed',
      };
      let color = 'default';
      switch (row?.status) {
        case 0:
          color = 'warning';
          break;
        case 1:
          color = 'success';
          break;
        case 2:
          color = 'error';
          break;
        case 3:
          color = 'error';
          break;
        default:
          color = 'default';
      }

      if (row?.status === 1 && entryPrice === marketPrice) {
        color = 'success';
      }

      return (
        <Label variant="soft" color={color}>
          {row?.status === 1 && entryPrice === marketPrice ? 'Order' : statuses[row.status]}
        </Label>
      );
    },
  },
  {
    id: 'amount',
    label: 'Margin',
    width: 180,
    render: (row) => `${currencies?.find(curr => curr?.key === row?.currency)?.symbol ?? ""}${
      row?.amount ? parseFloat(Number(row?.amount).toFixed(5)) : '0.00'
    }`,
  },
  {
    id: 'swap',
    label: 'Swap',
    width: 180,
    render: (row) => (row?.swap > 0 ? Math.floor(parseFloat(row?.swap) * 100000) / 100000 : parseFloat(Number(row?.swap).toFixed(3))),
  },
  {
    id: 'unit',
    label: 'Unit',
    width: 220,
    render: (row) => (row?.unit && row?.unit !== "NA" ? Math.floor(parseFloat(row?.unit) * 100000) / 100000 : '0.00'),
  },
  {
    id: 'set_rate',
    label: 'Set',
    width: 180,
  },
  {
    id: 'entry_price',
    label: 'Entry Price',
    width: 220,
    render: (row) =>
      row?.opened_amount && row?.opened_amount !== "NA" ? Math.floor(parseFloat(row?.opened_amount) * 100000) / 100000 : '0.00',
  },
  {
    id: 'market_price',
    label: 'Market Price',
    width: 220,
    render: (row) => {
      const formatNumber = (num) => {
        if (!num) return 'N/A';
        
        const number = Number(num);
        const formatted = number.toFixed(4);
        
        // Remove trailing zeros after decimal point
        return formatted.replace(/\.?0+$/, '');
      };
      return row.status === 2
        ? formatNumber(row.trade_amount)
        : row.amount
          ? formatNumber(row.market_price)
          : 'N/A';
    },
  },
  {
    id: 'change',
    label: 'Change',
    width: 220,
    render: (row) => {
      let marketPrice = row?.market_price;

      if (row?.status === 2) marketPrice = row?.trade_amount;

      const buyChange =
        ((Number(marketPrice) - Number(row?.opened_amount)) / Number(row?.opened_amount)) * 100;
      const sellChange =
        ((Number(row?.opened_amount) - Number(marketPrice)) / Number(row?.opened_amount)) * 100;

      if (row?.opened_amount === "NA") {
        return null;
      }

      return (
        <Typography
          variant="subtitle2"
          color={(theme) =>
            row?.position_type === 1 && buyChange > 0
              ? 'success.main'
              : row?.position_type === 1 && buyChange < 0
                ? 'error.main'
                : row?.position_type === 2 && sellChange > 0
                  ? 'success.main'
                  : row?.position_type === 2 && sellChange < 0
                    ? 'error.main'
                    : ''
          }
        >
          {row.position_type === 1
            ? parseFloat(buyChange).toFixed(5)
            : row.position_type === 2
              ? parseFloat(sellChange).toFixed(5)
              : 'N/A'}
          %
        </Typography>
      );
    },
  },
  showLeverage && {
    id: 'leverage',
    label: 'Leverage',
    width: 200,
    render: (row) => (row.leverage ? `1 : ${row.leverage}` : 'N/A'),
  },
  {
    id: 't/p',
    label: 'T/P',
    render: (row) => (row?.tp ? row?.tp : '0.00'),
    width: 150,
  },
  {
    id: 's/l',
    label: 'S/L',
    width: 150,
    render: (row) => (row?.sl ? row?.sl : '0.00'),
  },
  {
    id: 'profit/loss',
    label: 'Profit/Loss',
    width: 220,
    render: (row) => (
      <Typography
        variant="subtitle2"
        color={(theme) =>
          row?.profit <= 0 ? theme.palette.error.main : theme.palette.success.main
        }
      >
        {row.profit ? row.profit.toFixed(2) : '0.00'}
      </Typography>
    ),
  },
  {
    id: 'created_time',
    label: 'Created Time',
    minWidth: 190,
    render: (row) => format(new Date(row?.created_at), 'dd MMM yyyy HH:mm:ss'),
  },
  {
    id: 'closed_time',
    label: 'Closed Time',
    minWidth: 190,
    render: (row) => row?.closed_at ? format(new Date(row?.closed_at), 'dd MMM yyyy HH:mm:ss') : null,
  },
  {
    id: 'profit/action',
    label: 'Action',
    width: 220,
    render: (row, onEdit, onCopy, onClose, isCloseLoading) => (
      <Stack direction="row" gap={1}>
        {row?.status === 2 ? (
          <SvgColor
            src="/assets/icons/terminal/pencil.svg"
            sx={{ width: 20, height: 20, color: 'transparent' }} />
        ) : (
          <Tooltip title="Edit">
            <SvgColor
              onClick={() => onEdit(row?.id)}
              src="/assets/icons/terminal/pencil.svg"
              sx={{ width: 20, height: 20, color: 'text.secondary', cursor: 'pointer' }} />
          </Tooltip>
        )}
        {showPositionCopy &&
          <Tooltip title="Copy">
            <Iconify
              onClick={() => onCopy(row?.id)}
              sx={{ width: 20, height: 20, color: 'text.secondary', cursor: 'pointer' }}
              icon="ci:layer" />
          </Tooltip>}
        {row?.status === 2 ? null : (
          <Tooltip title={row?.status === 2 ? '' : 'Close'}>
            {isCloseLoading.value ?
              <CircularProgress size={16} />
              :
              <SvgColor
                onClick={() => onClose(row?.id)}
                src="/assets/icons/terminal/cross.svg"
                sx={{ width: 20, height: 20, color: 'text.secondary', cursor: 'pointer' }} 
              />
            }
          </Tooltip>
        )}
      </Stack>
      ),
  },
])
