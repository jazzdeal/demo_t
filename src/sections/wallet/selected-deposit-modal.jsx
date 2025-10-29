import QRCode from 'react-qr-code';

import { Box, Stack, Container } from '@mui/system';
import { Dialog, IconButton, Typography } from '@mui/material';

import { useCopyToClipboard } from 'src/hooks/use-copy-to-clipboard';

import { useTranslate } from 'src/locales';

import Iconify from 'src/components/iconify';

export const SelectedDepositModal = ({ open, onClose, wallet }) => {
  const { t } = useTranslate();

  const { copy } = useCopyToClipboard();

  return (
    <Dialog open={open} onClose={onClose} fullWidth>
      <Container maxWidth="md" sx={{ p: { md: 8, xs: 3 } }}>
        <IconButton
          onClick={onClose}
          sx={{
            position: 'absolute',
            top: { md: 20, xs: 10 },
            right: { md: 20, xs: 10 },
          }}
          size="large"
        >
          <Iconify icon="ic:round-close" color="#637381" />
        </IconButton>

        <Stack spacing={{ md: 6, xs: 3 }} alignItems="center">
          <Typography
            sx={{
              pt: { md: 0, sx: 3 },
              fontWeight: 700,
              fontSize: 26,
              lineHeight: '32px',
              color: '#00A76F',
              textAlign: 'center',
            }}
          >
            {t('Deposit')}
          </Typography>

          <Box sx={{ height: 200 }}>
            <QRCode value={wallet?.address ?? ''} size={200} />
          </Box>

          <Stack direction="column" alignItems="center">
            <Typography
              sx={{
                fontWeight: 500,
                fontSize: { md: 18, xs: 11 },
                lineHeight: '21px',
                color: 'text.primary',
              }}
            >
              {wallet?.address}
            </Typography>
            <IconButton onClick={() => copy(wallet?.address)}>
              <Iconify icon="ph:copy" color="primary.main" />
            </IconButton>
          </Stack>

          {(wallet?.contract =='erc20' || wallet?.contract =='trc20' ) && 
            <Stack>
              <Typography
                sx={{
                  fontWeight: 500,
                  fontSize: 16,
                  lineHeight: '18.8px',
                  color: '#637381',
                  textAlign: 'center',
                }}
              >
                Send only Tether ({wallet?.contract}) to this address
              </Typography>
              <Typography
                sx={{
                  fontWeight: 500,
                  fontSize: 16,
                  lineHeight: '18.8px',
                  color: '#637381',
                  textAlign: 'center',
                }}
              >
                Sending any other coins may result in permanent loss.
              </Typography>
            </Stack>
          }
        </Stack>
      </Container>
    </Dialog>
  );
};
