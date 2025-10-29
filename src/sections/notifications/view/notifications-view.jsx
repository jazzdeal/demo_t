import { Typography } from '@mui/material';
import { Stack, Container } from '@mui/system';

import { Notifications } from '../notifications';

export default function NotificationsView() {
  return (
    <Container maxWidth="md" sx={{ mt: 10 }}>
      <Stack spacing={7}>
        <Typography
          sx={{
            fontWeight: 700,
            fontSize: 26,
            lineHeight: '30px',
            textAlign: 'center',
            color: '#00A76F',
          }}
        >
          Notifications
        </Typography>

        <Notifications />
      </Stack>
    </Container>
  );
}
