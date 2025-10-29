import { isEqual } from 'lodash';
import { useSnackbar } from 'notistack';
import { useState, useEffect, useCallback } from 'react';

import { Stack, alpha, Container } from '@mui/system';
import {
  Tab,
  Tabs,
  Table,
  TableRow,
  TableBody,
  TableCell,
  IconButton,
  Typography,
  TableContainer,
  TablePagination,
} from '@mui/material';

import { notificationsApi } from 'src/api/notifications';
import { applyFilter } from 'src/layouts/common/searchbar/utils';

import Label from 'src/components/label';
import Iconify from 'src/components/iconify';
import Scrollbar from 'src/components/scrollbar';
import { useSettingsContext } from 'src/components/settings';
import {
  useTable,
  emptyRows,
  TableNoData,
  TableSkeleton,
  getComparator,
  TableEmptyRows,
} from 'src/components/table';


const STATUS_OPTIONS = [
  { value: 'active', label: 'All' },
  { value: 'pending', label: 'Unread' },
  { value: 'banned', label: 'Archived' },
];

const defaultFilters = {
  name: '',
  role: [],
  status: 'active',
};

const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const getNotifications = async () => {
    try {
      setIsLoading(false);
      const res = await notificationsApi.getNotifications();
      if (res?.data?.notifications) {
        setNotifications(res?.data?.notifications);
      }
      setIsLoading(false);
    } catch (error) {
      setIsLoading(false);
      console.error('error: ', error);
    }
  };

  useEffect(() => {
    getNotifications();
  }, []);

  return {
    notifications,
    isLoading,
  };
};

export const Notifications = (props) => {
  const { enqueueSnackbar } = useSnackbar();

  const table = useTable();

  const settings = useSettingsContext();

  const [filters, setFilters] = useState(defaultFilters);

  const { notifications, isLoading } = useNotifications();

  const handleFilters = useCallback(
    (name, value) => {
      table.onResetPage();
      setFilters((prevState) => ({
        ...prevState,
        [name]: value,
      }));
    },
    [table]
  );

  const handleFilterStatus = useCallback(
    (event, newValue) => {
      handleFilters('status', newValue);
    },
    [handleFilters]
  );

  const dataFiltered = applyFilter({
    inputData: notifications,
    comparator: getComparator(table.order, table.orderBy),
    filters,
  });

  const dataInPage = dataFiltered.slice(
    table.page * table.rowsPerPage,
    table.page * table.rowsPerPage + table.rowsPerPage
  );

  const denseHeight = table.dense ? 56 : 56 + 20;

  const canReset = !isEqual(defaultFilters, filters);

  const notFound = (!dataFiltered.length && canReset) || !dataFiltered.length;

  return (
    <Container maxWidth={settings.themeStretch ? false : 'lg'}>
      <Tabs
        value={filters.status}
        onChange={handleFilterStatus}
        sx={{
          px: 2.5,
          boxShadow: (theme) => `inset 0 -2px 0 0 ${alpha(theme.palette.grey[500], 0.08)}`,
        }}
      >
        {STATUS_OPTIONS.map((tab) => (
          <Tab
            key={tab.value}
            iconPosition="end"
            value={tab.value}
            label={tab.label}
            icon={
              <Label
                variant={(tab.value === 'all' && 'filled') || 'soft'}
                color={
                  (tab.value === 'active' && 'success') ||
                  (tab.value === 'pending' && 'warning') ||
                  (tab.value === 'banned' && 'error') ||
                  'default'
                }
              >
                {['active', 'pending', 'banned', 'rejected'].includes(tab.value)
                  ? notifications.filter((user) => user.status === tab.value).length
                  : notifications.length}
              </Label>
            }
          />
        ))}
      </Tabs>

      <TableContainer sx={{ position: 'relative', overflow: 'unset', mt: 2 }}>
        <Scrollbar>
          <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: { md: 700, xs: 200 } }}>
            <TableBody>
              {isLoading ? (
                <TableSkeleton rowCount={10} cellCount={7} />
              ) : (
                dataFiltered
                  .slice(
                    table.page * table.rowsPerPage,
                    table.page * table.rowsPerPage + table.rowsPerPage
                  )
                  .map((row) => (
                    <TableRow>
                      <TableCell sx={{ maxWidth: { md: 5, xs: 1 } }}>
                        <IconButton
                          size="large"
                          sx={{
                            color: '#0284C7',
                            backgroundColor: '#E0F2FE',
                          }}
                        >
                          <Iconify icon="ph:info" />
                        </IconButton>
                      </TableCell>

                      <TableCell align="left" sx={{ maxWidth: { md: 1, xs: 1 } }}>
                        <Stack spacing={1}>
                          <Typography
                            sx={{
                              fontWeight: 600,
                              fontSize: 20,
                              lineHeight: '21px',
                            }}
                          >
                            {row?.title}
                          </Typography>

                          <Typography
                            sx={{
                              fontSize: 12,
                              fontWeight: 400,
                              lineHeight: '18px',
                            }}
                          >
                            {row?.subTitle}
                          </Typography>
                        </Stack>
                      </TableCell>

                      <TableCell sx={{ maxWidth: { md: 1, xs: 1 } }}>
                        <Stack direction="row" alignItems="center" spacing={2}>
                          <Iconify icon="material-symbols:circle" color="#FF7236" width={12} />
                          <Iconify icon="lucide:download" width={15} color="#B0B8BF" />
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))
              )}

              <TableEmptyRows
                height={denseHeight}
                emptyRows={emptyRows(table.page, table.rowsPerPage, dataFiltered.length)}
              />

              <TableNoData notFound={notFound} />
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            count={5}
            page={0}
            rowsPerPage={10}
            rowsPerPageOptions={[5, 10, 25, 50, 100, 200]}
          />
        </Scrollbar>
      </TableContainer>
    </Container>
  );
};
