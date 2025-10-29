import { useMemo } from 'react';

import { Stack, Container } from '@mui/system';
import { Dialog, IconButton, Typography } from '@mui/material';

import marketJson from 'src/utils/market.json';
import { getImageSrc } from 'src/utils/get-image-src';

import Iconify from '../iconify';

const TickerInfoModal = (props) => {
  const { open, onClose, tickerSymbol, tickerName } = props;

  const tickerDescription = useMemo(() => {
    const foundTicker = marketJson?.market?.find((t) => t?.ticker === tickerSymbol);

    return foundTicker?.description ?? 'This entity has no description yet.';
  }, [tickerSymbol]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth>
      <Container maxWidth="md">
        <IconButton
          size="large"
          onClick={onClose}
          sx={{
            position: 'absolute',
            top: 10,
            right: 10,
          }}
        >
          <Iconify icon="material-symbols:close" width={28} />
        </IconButton>
        <Stack spacing={3} sx={{ px: 4, py: 5 }} alignItems="center" justifyContent="center">
          <Stack spacing={1} alignItems="center" justifyContent="center">
            <img src={getImageSrc(tickerSymbol)} alt="Currency logo" height={60} width={60} />
            <Typography fontSize={24} fontWeight={600} textAlign="center">
              {tickerName} ({tickerSymbol})
            </Typography>
          </Stack>
          <Typography fontSize={16} textAlign="center">
            {tickerDescription}
          </Typography>
        </Stack>
      </Container>
    </Dialog>
  );
};

export default TickerInfoModal;
