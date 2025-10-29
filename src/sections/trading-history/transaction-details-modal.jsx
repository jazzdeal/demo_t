import { useMemo } from 'react';
import { format } from 'date-fns';

import { Stack, Container } from '@mui/system';
import { Chip, Dialog, Divider, IconButton, Typography } from '@mui/material';

import { useDomainContext } from 'src/contexts/domain-context';

import Iconify from 'src/components/iconify';   

export const TransactionDetailsModal = ({ open, onClose, transaction = {} }) => {
  const { domainData: domainInfo } = useDomainContext();

  const tableSettingRule = useMemo(() => {
    if (domainInfo?.internal_brand?.column_settings) {
      return JSON.parse(domainInfo?.internal_brand?.column_settings)?.transactionsTable ?? [];  
    }
    return [];
  }, [domainInfo?.internal_brand?.column_settings]);
  
  const getStatusDisplay = (status) => {
    const statusMap = {
      1: { text: 'APPROVED', color: 'success.main' },
      2: { text: 'PENDING', color: 'info.main' },
      3: { text: 'REJECTED', color: 'error.main' },
      4: { text: 'CANCELLED', color: 'error.main' },
      5: { text: 'REFUNDED', color: 'info.main' },
    };
    
    const statusInfo = statusMap[status];
    return statusInfo ? (
      <Typography color={statusInfo.color} fontSize={14}>
        {statusInfo.text}
      </Typography>
    ) : null;
  };

  const getTransactionTypeDisplay = (type) => {
    if (type === 1) {
      return (
        <Chip
          label="WIRE"
          sx={{ color: '#B45309', backgroundColor: '#FEF3C7', fontSize: 12, px: 2 }}
        />
      );
    }
    if (type === 2) {
      return <Chip label="WITHDRAW" color="info" />;
    }
    if (type) {
      return <Chip label={type} color="default" />;
    }
    return null;
  };

  const transactionDetails = useMemo(() => {
    const allDetails = [
      {
        key: 'status',
        label: 'Status',
        value: getStatusDisplay(transaction?.status),
      },
      {
        key: 'transaction_type',
        label: 'Transaction Type',
        value: getTransactionTypeDisplay(transaction?.transaction_type),
      },
      {
        key: 'currency',
        label: 'Currency',
        value: transaction?.currency,
      },
      {
        key: 'payment_method',
        label: 'Payment Method',
        value: transaction?.payment_method ?? "N/A",
      },
      {
        key: 'amount',
        label: 'Margin',
        value: transaction?.amount,
      },
      {
        key: 'created_time',
        label: 'Date',
        value: transaction?.created_at ? format(new Date(transaction.created_at), 'do MMMM yyyy') : '',
      },
    ];

    // Filter and sort details based on table settings rule
    if (tableSettingRule.length > 0) {
      return allDetails
        .filter(detail => {
          const rule = tableSettingRule.find(r => r.id === detail.key);
          return rule?.enabled !== false; // Show if enabled is true or undefined
        })
        .sort((a, b) => {
          const ruleA = tableSettingRule.find(r => r.id === a.key);
          const ruleB = tableSettingRule.find(r => r.id === b.key);
          const orderA = ruleA?.order;
          const orderB = ruleB?.order;
          return orderA - orderB;
        });
    }

    // If no table settings, show all details
    return allDetails;
  }, [transaction, tableSettingRule]);

  const renderDetailRow = (detail) => (
    <Stack key={detail.key} direction="row" alignItems="center" justifyContent="space-between">
      <Typography
        sx={{
          fontSize: 16,
          fontWeight: 400,
          color: 'text.secondary',
        }}
      >
        {detail.label}
      </Typography>

      {typeof detail.value === 'string' ? (
        <Typography
          sx={{
            fontSize: 16,
            fontWeight: 400,
            color: 'text.primary',
          }}
        >
          {detail.value}
        </Typography>
      ) : (
        detail.value
      )}
    </Stack>
  );

  return (
    <Dialog open={open} onClose={onClose}>
      <Container maxWidth="md" sx={{ px: 7, py: 10 }}>
        <IconButton
          size="large"
          onClick={onClose}
          sx={{
            position: 'absolute',
            top: 5,
            right: 5,
          }}
        >
          <Iconify icon="material-symbols:close" width={28} />
        </IconButton>

        <Stack spacing={2} divider={<Divider sx={{ borderStyle: 'dashed' }} />} sx={{ width: 240 }}>
          {transactionDetails.map(renderDetailRow)}
        </Stack>
      </Container>
    </Dialog>
  );
};
