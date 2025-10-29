import { useMemo } from 'react';

import { Typography } from '@mui/material';
import { Stack, Container } from '@mui/system';
import { useTheme } from '@mui/material/styles';

import { useLocalDomainInfo } from 'src/hooks/use-local-domain-info';

import { useTranslate } from 'src/locales';
import { useAuthContext } from 'src/auth/hooks';

export default function ContactUsView() {
  const { domainData } = useLocalDomainInfo();
  const { user } = useAuthContext();
  const { t } = useTranslate();

  const token = localStorage.getItem('accessToken');

  const lang = localStorage.getItem('i18nextLng');

  const theme = useTheme();

  const serverUrl = useMemo(() => {
    if (domainData?.domain) {
      const domainParts = domainData.domain.split('.');
      if (domainParts.length >= 2) {
        const rootDomain = domainParts.slice(-2).join('.');
        return `https://api.${rootDomain}/api`;
      } 
      return `https://api.${domainData.domain}/api`;
    }
    return '';
  }, [domainData?.domain]);

  const chatUrl = useMemo(() => {
    if (domainData?.domain) {
      const domainParts = domainData.domain.split('.');
      if (domainParts.length >= 2) {
        const rootDomain = domainParts.slice(-2).join('.');
        return `https://crm.${rootDomain}/`;
      } 
    }
    return '';
  }, [domainData?.domain]);

  return (
    <Container maxWidth="xl" sx={{ mt: { md: 10, xs: 3 } }}>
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
          {t("Contact Us")}
        </Typography>
      </Stack>
      {domainData ? (
        <Stack
          direction="row"
          sx={{
            width: 1,
            height: 'calc(100vh - 250px)',
            bgcolor: 'background.neutral',
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
            overflow: 'hidden',
          }}
        >
          <iframe
            title="Contact Us"
            style={{ width: '100%', height: '100%', border: 'none' }}
            id="octolit_minichat_init"
            src={`${chatUrl}miniChat?token=${domainData?.chat_token}&full_screen=false&origin=octolit&full_name=${user?.full_name}&paletteMode=${theme.palette.mode}&colorPreset=indigo&clientToken=${token}&conversation=${user?.conversation_id}&lang=${lang}&serverUrl=${serverUrl}`}
          />
        </Stack>
      ) : null}
    </Container>
  );
}
