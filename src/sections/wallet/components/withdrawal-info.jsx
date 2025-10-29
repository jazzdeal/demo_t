import { Stack, Typography } from '@mui/material';

export const WithdrawalInfo = () => (
  <Stack alignItems="center" sx={{mt: 3}}>
    <Typography
      sx={{
        fontWeight: 700,
        fontSize: 26,
        lineHeight: '32px',
        color: 'text.primary',
        textAlign: 'center',
      }}
    >
      Ensure a seamless withdrawal process
    </Typography>

    <Stack alignItems="center" spacing={3} px={10} py={5}>
      {/* ... rest of the info content ... */}
    </Stack>
  </Stack>
); 