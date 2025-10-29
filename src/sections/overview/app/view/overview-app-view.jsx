import { useState, useEffect } from 'react';
import InfiniteScroll from "react-infinite-scroll-component";

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import { alpha, styled } from '@mui/material/styles';
import LinearProgress from '@mui/material/LinearProgress';
import InputAdornment from '@mui/material/InputAdornment';

import { useDebounce } from "src/hooks/use-debounce";
import { useResponsive } from "src/hooks/use-responsive";
import { useVisibilityState } from 'src/hooks/useVisibilityState';

import { useTranslate } from "src/locales";
import { financeApi } from 'src/api/finance';
import { useAuthContext } from 'src/auth/hooks';

import Iconify from 'src/components/iconify';
import SvgColor from 'src/components/svg-color';
import Scrollbar from "src/components/scrollbar";
import { TableNoData } from 'src/components/table';

import AdvancedChart from "../chart/advanced";
import TerminalEntity from '../terminal-entity';
import EmbedMainChart from "../chart/embed-main";
import PositionList from "../terminal-positions";
import { TerminalMarketCard } from "../terminal-market";

// ----------------------------------------------------------------------

const icon = (name) => (
  <SvgColor src={`/assets/icons/market/${name}.svg`} sx={{ width: 1, height: 1 }} />
);

const zoomIcon = (name) => (
  <SvgColor
    src={`/assets/icons/terminal/${name}.svg`}
    sx={{ width: 1, height: 1, color: 'text.primary' }}
  />
);

const terminalIcon = (name) => (
  <SvgColor src={`/assets/icons/terminal/${name}.svg`} sx={{ width: 1, height: 1 }} />
);

export const StyledInfiniteScroll = styled(InfiniteScroll)(({ theme }) => ({
  '&.entities::-webkit-scrollbar': {
    width: '7px',
  },
  '&.entities::-webkit-scrollbar-track': {
    background: alpha(theme.palette.grey[600], 0.22),
  },
  '&.entities::-webkit-scrollbar-thumb': {
    background: alpha(theme.palette.grey[600], 0.55),
    borderRadius: 4
  },
  '&.entities::-webkit-scrollbar-thumb:hover': {
    background: alpha(theme.palette.grey[600], 0.62),
  },
}));

const marketList = [
  {
    label: "All",
    value: "",
    icon: icon("all"),
  },
  {
    label: 'Favorites',
    value: 'favorites',
    icon: icon('favorites'),
  },
  {
    label: 'Forex',
    value: 'forex',
    icon: icon('forex'),
  },
  {
    label: 'Commodities',
    value: 'commodities',
    icon: icon('commodities'),
  },
  {
    label: 'Crypto',
    value: 'crypto',
    icon: icon('crypto'),
  },
  {
    label: 'Stock',
    value: 'stock',
    icon: icon('stock'),
  },
];

const mobileTabList = [
  {
    label: 'Assets',
    value: 'assets',
    icon: terminalIcon('assets'),
  },
  {
    label: 'Graph',
    value: 'graph',
    icon: terminalIcon('graph'),
  },
  {
    label: 'Buy/Sell',
    value: 'buy',
    icon: terminalIcon('bag'),
  },
  {
    label: 'Positions',
    value: 'positions',
    icon: terminalIcon('position'),
  },
  // {
  //   label: 'Info',
  //   value: 'info',
  //   icon: terminalIcon('info'),
  // },
];

const defaultFilters = {
  per_page: 10,
  page: 1,
  active: 1,
};

// ----------------------------------------------------------------------

export const StyledRootScrollbar = styled('div')(() => ({
  flexGrow: 1,
  height: '100%',
  overflow: 'hidden',
}));

export default function OverviewAppView() {
  const mdUp = useResponsive('up', 'md');
  const isVisible = useVisibilityState();

  const { t } = useTranslate();

  const [tab, setTab] = useState('assets');

  const [selectedTicker, setSelectedTicker] = useState();

  const [market, setMarket] = useState('');
  const [query, setQuery] = useState('');
  const [lastPrice, setLastPrice] = useState("");
  const [filters, setFilters] = useState(defaultFilters);
  const [tickers, setTickers] = useState([]);
  const [tickersTotalCount, setTickersTotalCount] = useState();
  const [isTickersLoading, setIsTickersLoading] = useState(true);
  const [positions, setPositions] = useState([]);
  const [positionsTotalCount, setPositionsTotalCount] = useState();
  const [isPositionsLoading, setIsPositionsLoading] = useState(false);

  const [tickerPrice, setTickerPrice] = useState("");
  const [tickerName, setTickerName] = useState("");

  const [intervalTickersLoading, setIntervalTickersLoading] = useState(false);
  const [intervalPositionsLoading, setIntervalPositionsLoading] = useState(false);

  const q = useDebounce(query);

  const { tradingAccount, setBalance, balance } = useAuthContext();

  const [perPage, setPerPage] = useState(55);

  // const { mutate, totalCount, isLoading } = useGetTickersList({ per_page: perPage, page: 1, market, q });
  // const { balance, totalCount: totalCountInfo, isLoading: positionLoading, mutate: positionMutate } = useGetPositions(filters);

  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isChartFullScreen, setIsChartFullScreen] = useState(false);

  const getPositionsInfo = async () => {
    try {
      setIsPositionsLoading(true);
      const { data } = await financeApi.getPositions({...filters, trading_account_id: tradingAccount || localStorage.getItem("trading_account")});
      if (data?.balance) setBalance(data?.balance);
      if (data?.positions) setPositions(data?.positions);
      if (data?.total_count) setPositionsTotalCount(data?.total_count);
      setIsPositionsLoading(false);
    } catch (error) {
      setIsPositionsLoading(false);
      console.error("error: ", error);
    }
  }

  const getPositions = async () => {
    if (!intervalPositionsLoading) {
      try {
        setIntervalPositionsLoading(true);
        const { data } = await financeApi.getPositions({...filters, trading_account_id: tradingAccount || localStorage.getItem("trading_account")});
        if (data?.balance) setBalance(data?.balance);
        if (data?.positions) setPositions(data?.positions);
        if (data?.total_count) setPositionsTotalCount(data?.total_count);
      } catch (error) {
        console.error("error: ", error);
      } finally {
        setIntervalPositionsLoading(false);
      }
    }
  }

  const getTickersInfo = async () => {
    try {
      setIsTickersLoading(true);
      const { data } = await financeApi.getTickers({ per_page: perPage, page: 1, market, q, trading_account_id: tradingAccount || localStorage.getItem("trading_account") });
      if (data?.tickers) setTickers(data?.tickers);
      setTickersTotalCount(data?.total_count ?? 0);
      setIsTickersLoading(false);
    } catch (error) {
      console.error("error: ", error);
      setTimeout(()=>   setIsTickersLoading(false), 1000);
    }
  }

  const getTickers = async () => {
    if (!intervalTickersLoading) {
      try {
        setIntervalTickersLoading(true);
        const { data } = await financeApi.getTickers({ per_page: perPage, page: 1, market, q, trading_account_id: tradingAccount || localStorage.getItem("trading_account") });
        if (data?.tickers) setTickers(data?.tickers);
        setTickersTotalCount(data?.total_count ?? 0);
      } catch (error) {
        console.error("error: ", error);
      } finally {
        setIntervalTickersLoading(false);
      }
    }
  }

  useEffect(() => {
    getPositionsInfo();
  }, [filters, tradingAccount]);

  useEffect(() => {
    getTickersInfo();
  }, [market, perPage, q, tradingAccount]);

  useEffect(() => {
    if (!isPositionsLoading && isVisible) {
      const intervalId = setInterval(() => {
        getPositions();
      }, 3000);
      return () => clearInterval(intervalId);
    }
  }, [isPositionsLoading, filters, tradingAccount, intervalPositionsLoading, isVisible]);

  useEffect(() => {
    if (!isTickersLoading && isVisible) {
      const intervalId = setInterval(() => {
        getTickers();
      }, 2000);
      return () => clearInterval(intervalId);
    }
  }, [isTickersLoading, market, q, perPage, tradingAccount, intervalTickersLoading, isVisible]);

  useEffect(() => {
    setTickers([]);
    setIsTickersLoading(true);
  }, [q])

  useEffect(() => {
      if (!selectedTicker && tickers) {
        const initialSelectedTicker = tickers?.find(ticker => ticker?.ticker === 'X:BTCUSD');
        if (initialSelectedTicker) {
          setSelectedTicker(initialSelectedTicker);
        } else {
          setSelectedTicker(tickers[0]);
        }
      }
  }, [selectedTicker, tickers]);

  return (
    <Stack sx={{ px: 2 }}>
      {!mdUp &&
        <Stack direction='row' justifyContent='space-between' px={2} pb={2}>
          {mobileTabList?.map((item) => (
            <Tooltip key={item?.label} title={item?.label}>
              <Stack direction='column' alignItems='center'>
                <IconButton
                  sx={{
                    color: tab === item?.value ? 'primary.main' : '',
                    width: 38,
                    height: 38,
                    borderRadius: 1,
                  }}
                  onClick={() => {
                    setTab(item?.value);
                  }}>
                  {item?.icon}
                </IconButton>
                <Typography sx={{ fontSize: 13, color: tab === item?.value ? 'primary.main' : 'text.secondary' }}>{item?.label}</Typography>
              </Stack>
            </Tooltip>
          ))}
        </Stack>}
      <Stack spacing={2} direction='row'>
        {(mdUp || tab === 'assets') ?
          <Stack sx={{ width: mdUp ? 335 : 1 }}>
            <TextField
              value={query}
              size='small'
              onChange={(event) => setQuery(event?.target?.value)}
              placeholder={`${t("Search")}...`}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled' }} />
                  </InputAdornment>
                ),
              }}
            />
            <Stack direction="row" justifyContent="space-between" spacing={1} py={2}>
              {marketList?.map((item) => (
                <Tooltip key={item?.label} title={item?.label}>
                  <Stack direction='column' alignItems='center'>
                    <IconButton
                      sx={{
                        backgroundColor: market === item?.value ? (theme) => alpha(theme.palette.primary.main, 0.08) : "",
                        color: market === item?.value ? 'primary.main' : '',
                        width: 38,
                        height: 38,
                        borderRadius: 1,
                      }}
                      onClick={() => {
                        if (market === item?.value) {
                          setMarket("");
                        } else {
                          setIsTickersLoading(true);
                          setTickers([]);
                          setMarket(item?.value);
                        }
                        setPerPage(55);
                      }}>
                      {item?.icon}
                    </IconButton>
                    {market === item?.value ?
                      <Typography sx={{ fontSize: 13, color: 'primary.main' }}>{item?.label}</Typography>
                      : null}
                  </Stack>
                </Tooltip>
              ))}
            </Stack>
            <Card sx={{ backgroundColor: (theme) => theme.palette.background.paper, pb: 0.1 }}>
              <StyledInfiniteScroll
                className='entities'
                dataLength={tickers?.length ?? 0}
                next={() => {
                  setPerPage(prev => prev + 20)
                }}
                hasMore={isTickersLoading ? true : tickersTotalCount > tickers?.length + 18}
                height={mdUp ? window.innerHeight - 235 : window.innerHeight - 290}
                loader={
                  <LinearProgress color="primary" sx={{ width: 1, maxWidth: 360 }} />
                }
                endMessage={tickers?.length > 20 ?
                  <Typography variant='subtitle2' color='primary.main' textAlign='center' py={0.5}>- No more items available -</Typography>
                  : null}
                scrollableTarget='scrollableDiv'
              >
                {tickers?.length ? tickers?.map((entity, index) => (
                  <TerminalEntity
                    market={market}
                    key={entity?.id}
                    entity={entity}
                    mutate={() => {}}
                    selected={selectedTicker?.id === entity?.id}
                    setLastPrice={setLastPrice}
                    tickerPrice={tickerPrice}
                    tickerName={tickerName}
                    onClick={() => {
                      setSelectedTicker(entity);
                      if (!mdUp) setTab("buy");
                    }}
                  />
                )
                )
                :
                !isTickersLoading ?
                  <Stack sx={{ py:5, px:4 }}>
                    <TableNoData notFound/>
                  </Stack>
                :null}
              </StyledInfiniteScroll>
            </Card>
          </Stack>
          : null}
        {!mdUp && tab === 'graph' ?
          <Card sx={{ width: 1, minHeight: window.innerHeight - 165 }}>
            <EmbedMainChart ticker={selectedTicker} />
          </Card> : null
        }
        {!mdUp && tab === 'buy' ?
          <TerminalMarketCard
            ticker={selectedTicker}
            lastPrice={lastPrice}
            positionMutate={() => {}}
            mobile={!mdUp}
          />
          : null
        }
        {!mdUp && tab === 'positions' ?
          <PositionList
            selectedTicker={selectedTicker}
            isFullScreen={isFullScreen}
            setIsFullScreen={setIsFullScreen}
            positions={positions}
            totalCountInfo={positionsTotalCount}
            isLoading={isPositionsLoading}
            filters={filters}
            setFilters={setFilters}
            mutate={() => {}}
            mobile={!mdUp}
            balance={balance}
            onSelectTicker={setSelectedTicker}
          />
          : null
        }
        {mdUp &&
          <Scrollbar sx={{ width: 1, maxHeight: window.innerHeight - 105 }} >
            <Stack sx={{ flexGrow: 1 }} gap={1} direction='column'>
              {!isFullScreen ?
                <Stack sx={{ width: 1, minHeight: isChartFullScreen ? window.innerHeight - 110 : 500, p: 0.1 }} direction='row' spacing={2}>
                  <Card sx={{ width: 1, minHeight: isChartFullScreen ? window.innerHeight - 110 : 500, position: 'relative' }}>
                    <AdvancedChart ticker={selectedTicker} height={isChartFullScreen ? window.innerHeight - 105 : 585} />
                    <Tooltip title={isChartFullScreen ? 'Small Screen' : 'Full Screen'}>
                      <IconButton
                        onClick={() => setIsChartFullScreen((prev) => !prev)}
                        sx={{
                          position: 'absolute',
                          top : 0, 
                          right : 36,
                          width: 38,
                          height: 38,
                          borderRadius: 1,
                          zIndex : 5000
                        }}
                      >
                      {zoomIcon(isChartFullScreen ? 'zoom-in' : 'zoom-out')}
                    </IconButton>
                  </Tooltip>
                  </Card>
                  {isChartFullScreen ? null :
                    <Stack sx={{ minWidth: 348, minHeight: 408 }}>
                      <TerminalMarketCard
                        ticker={selectedTicker}
                        lastPrice={lastPrice}
                        positionMutate={() => {}}
                      />
                  </Stack>}
                </Stack> : null}
              {isChartFullScreen ? null :
              <Stack sx={{ maxWidth: window.innerWidth - 400, p: 0.1 }}>
                <PositionList
                  selectedTicker={selectedTicker}
                  isFullScreen={isFullScreen}
                  setIsFullScreen={setIsFullScreen}
                  positions={positions}
                  totalCountInfo={positionsTotalCount}
                  isLoading={isPositionsLoading}
                  filters={filters}
                  setFilters={setFilters}
                  mutate={() => {}}
                  balance={balance}
                  onSelectTicker={setSelectedTicker}
                />
              </Stack>}
            </Stack>
          </Scrollbar>
        }
      </Stack>
    </Stack>
  );
}
