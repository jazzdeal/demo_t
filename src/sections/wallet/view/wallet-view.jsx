import { Typography } from '@mui/material';
import { Stack, Container } from '@mui/system';

import { useResponsive } from 'src/hooks/use-responsive';

import { useTranslate } from 'src/locales';

import Scrollbar from 'src/components/scrollbar';

import { Wallets } from '../wallets';

export default function WalletView() {
  const mdUp = useResponsive('up', 'md');

  const { t } = useTranslate();

  return (
    <Container maxWidth="md" sx={{ mt: { md: 10, xs: 3 } }}>
      <Stack spacing={7} pb={4}>
        <Typography
          sx={{
            fontWeight: 700,
            fontSize: 26,
            lineHeight: '30px',
            textAlign: 'center',
            color: '#00A76F',
          }}
        >
          {t("Wallets")}
        </Typography>

        <Scrollbar sx={{ width: 1, maxHeight: window.innerHeight - (mdUp ? 300 : 220), pb: 1, pt: 0.2, pl: 1, pr: 1.5 }}>
          <Wallets />
        </Scrollbar>
      </Stack>
    </Container>
  );
}
