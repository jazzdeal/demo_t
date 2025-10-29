import { useMemo, useState, useEffect } from 'react';

import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Dialog from '@mui/material/Dialog';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import axios from 'src/utils/axios';

import { getAPIUrl } from 'src/config';
import { useTranslate } from 'src/locales';
import { useAuthContext } from 'src/auth/hooks';

import Iconify from 'src/components/iconify';
import Scrollbar from 'src/components/scrollbar';
import { useSettingsContext } from 'src/components/settings';

import { BankingBankDialog } from './banking-modal';
import { DepositPspDialog } from './deposit-psp-modal';
import { SelectedDepositModal } from './selected-deposit-modal';
import { BankingPspLinkDialog } from './banking-psp-link-dialog';

const nameToLogo = {
  Tron: 'https://assets.coingecko.com/coins/images/1094/large/tron-logo.png',
  Tether: 'https://assets.coingecko.com/coins/images/325/large/Tether.png',
  Ethereum: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
  Bitcoin: 'https://assets.coingecko.com/coins/images/1/large/bitcoin.png',
};

const PaymentMethodItem = ({ onClick, icon, name, description, children, mobileHidden = false }) => (
  <Grid item xs={12} md={3} sx={{ display: mobileHidden ? { xs: 'none', md: 'block' } : 'block' }}>
    <Card
      onClick={onClick}
      sx={{
        border: '1px solid #E5E8EB',
        px: 2,
        py: 2,
        cursor: 'pointer',
        boxShadow: '0px 4px 12px rgba(0,0,0,0.08)',
        borderRadius: '12px',
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          backgroundColor: (theme) =>
            theme.palette.mode === 'dark' ? 'rgba(145, 158, 171, 0.12)' : '#F4F6F8',
          transform: 'translateY(-2px)',
          boxShadow: '0px 8px 16px rgba(0,0,0,0.12)',
        },
      }}
    >
      <Stack direction="row" alignItems="center" spacing={2}>
        {icon ? (
          <Stack>
            <img src={icon} alt={`${name} logo`} style={{ height: '45px', objectFit: 'contain' }} />
          </Stack>
        ) : (
          children
        )}

        <Stack>
          <Typography sx={{ fontWeight: 700, fontSize: 16, lineHeight: '19px' }}>{name}</Typography>
        </Stack>
      </Stack>
    </Card>
  </Grid>
);

const CreditCardLogos = () => (
  <Stack spacing={1}>
    <img
      src="https://upload.wikimedia.org/wikipedia/commons/d/d6/Visa_2021.svg"
      alt="credit card logo"
      style={{ height: '20px' }}
    />
    <img
      src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg"
      alt="credit card logo"
      style={{ height: '35px' }}
    />
  </Stack>
);

export const OldPaymentProviders = ({ open, onClose, wallets = [] }) => {
  const [selectedWallet, setSelectedWallet] = useState(null);
  const [openSelectedDeposit, setOpenSelectedDeposit] = useState(false);
  const [openPsp, setOpenPsp] = useState(false);
  const [psp, setPsp] = useState(null);
  const [openBank, setOpenBank] = useState(false);
  const [selectedPspLink, setSelectedPspLink] = useState(null);
  const [openPspLinkDialog, setOpenPspLinkDialog] = useState(false);
  const [domainData, setDomainData] = useState();
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuthContext();

  useEffect(() => {
    const fetchDomain = async () => {
      setIsLoading(true);
      const domain = window.location.host;
      const res = await axios.get(
        `/company/trader_domain?domain=${domain === 'localhost:3030' ? 'live.octolit.com' : domain}&${user ? `client_id=${user?.id}` : ''}`
      );
      const setting = JSON.parse(res?.data?.trader_domain?.internal_brand?.theme_setting);
      let result = res?.data?.trader_domain;
      if (setting) {
        result = {
          ...result,
          colorPreset: setting?.color_preset,
          colorTheme: setting?.color_theme,
        };
      }
      setDomainData(result);
      setIsLoading(false);
    };

    fetchDomain();
  }, []);

  const isShowDepositOptionOnMobile = useMemo(() => {
    const themeSetting = domainData?.internal_brand?.theme_setting
      ? JSON.parse(domainData?.internal_brand?.theme_setting)
      : {};
    return themeSetting?.show_deposit_option_on_mobile !== undefined ? JSON.parse(themeSetting?.show_deposit_option_on_mobile) : true;
  }, [domainData]);

  const settings = useSettingsContext();

  const { t } = useTranslate();

  return (
    <>
      <Dialog open={open} onClose={onClose} fullScreen>
        <Container maxWidth="md" sx={{ pt: { md: 10, xs: 7 }, pb: 5, overflowY: 'hidden' }}>
          <Stack spacing={{ md: 6, xs: 3 }} alignItems="center">
            <Typography
              sx={{ fontWeight: 700, fontSize: 26, lineHeight: '32px', color: '#00A76F' }}
            >
              {t('Choose deposit method')}
            </Typography>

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
            <Stack sx={{ overflowY: 'auto', maxHeight: window.innerHeight - 150 }} width={1}>
              <Scrollbar>
                <Grid container rowGap={2} columnGap={2} sx={{ width: 1, pt: 1 }}>
                  {domainData?.internal_brand?.bank_details &&
                    Object.keys(JSON.parse(domainData?.internal_brand?.bank_details || '{}'))
                      .length > 0 && (
                      <Grid item xs={12} md={3}>
                        <Card
                          onClick={() => {
                            setOpenBank(true);
                          }}
                          sx={{
                            height: 1,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            border: '1px solid #E5E8EB',
                            px: 2,
                            py: 2,
                            cursor: 'pointer',
                            boxShadow: '0px 4px 12px rgba(0,0,0,0.08)',
                            borderRadius: '12px',
                            transition: 'all 0.2s ease-in-out',
                            '&:hover': {
                              backgroundColor: (theme) =>
                                theme.palette.mode === 'dark'
                                  ? 'rgba(145, 158, 171, 0.12)'
                                  : '#F4F6F8',
                              transform: 'translateY(-2px)',
                              boxShadow: '0px 8px 16px rgba(0,0,0,0.12)',
                            },
                          }}
                        >
                          <Stack direction="row" alignItems="center" spacing={2}>
                            <Stack>
                              <Iconify
                                icon="mingcute:bank-line"
                                width={45}
                                height={45}
                                sx={{ color: 'text.primary' }}
                              />
                            </Stack>

                            <Typography sx={{ fontWeight: 700, fontSize: 16, lineHeight: '19px' }}>
                              Bank Payment
                            </Typography>
                          </Stack>
                        </Card>
                      </Grid>
                    )}

                  {domainData?.internal_brand?.ico_psp ? (
                    <Grid item xs={12} md={3}>
                      <Card
                        onClick={() => {
                          setPsp('ico');
                          setOpenPsp(true);
                        }}
                        sx={{
                          border: '1px solid #E5E8EB',
                          px: 2,
                          py: 2,
                          cursor: 'pointer',
                          boxShadow: '0px 4px 12px rgba(0,0,0,0.08)',
                          borderRadius: '12px',
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': {
                            backgroundColor: (theme) =>
                              theme.palette.mode === 'dark'
                                ? 'rgba(145, 158, 171, 0.12)'
                                : '#F4F6F8',
                            transform: 'translateY(-2px)',
                            boxShadow: '0px 8px 16px rgba(0,0,0,0.12)',
                          },
                        }}
                      >
                        <Stack direction="row" alignItems="center" spacing={2}>
                          <Stack>
                            <img
                              src="https://upload.wikimedia.org/wikipedia/commons/d/d6/Visa_2021.svg"
                              alt="credit card logo"
                              style={{ height: '15px' }}
                            />
                            <img
                              src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg"
                              alt="credit card logo"
                              style={{ height: '30px' }}
                            />
                          </Stack>

                          <Typography sx={{ fontWeight: 700, fontSize: 16, lineHeight: '19px' }}>
                            Credit / Debit Card
                          </Typography>
                        </Stack>
                      </Card>
                    </Grid>
                  ) : null}

                  {domainData?.internal_brand?.psp_gateway_pay ? (
                    <Grid item xs={12} md={3}>
                      <Card
                        onClick={() => {
                          setPsp('gateway-pay');
                          setOpenPsp(true);
                        }}
                        sx={{
                          border: '1px solid #E5E8EB',
                          px: 2,
                          py: 2,
                          cursor: 'pointer',
                          boxShadow: '0px 4px 12px rgba(0,0,0,0.08)',
                          borderRadius: '12px',
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': {
                            backgroundColor: (theme) =>
                              theme.palette.mode === 'dark'
                                ? 'rgba(145, 158, 171, 0.12)'
                                : '#F4F6F8',
                            transform: 'translateY(-2px)',
                            boxShadow: '0px 8px 16px rgba(0,0,0,0.12)',
                          },
                        }}
                      >
                        <Stack direction="row" alignItems="center" spacing={2}>
                          <Stack>
                            <img
                              src="https://upload.wikimedia.org/wikipedia/commons/d/d6/Visa_2021.svg"
                              alt="credit card logo"
                              style={{ height: '15px' }}
                            />
                            <img
                              src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg"
                              alt="credit card logo"
                              style={{ height: '30px' }}
                            />
                          </Stack>

                          <Typography sx={{ fontWeight: 700, fontSize: 16, lineHeight: '19px' }}>
                            Credit / Debit Card
                          </Typography>
                        </Stack>
                      </Card>
                    </Grid>
                  ) : null}

                  {domainData?.psp_fintech_pay ? (
                    <Grid item xs={12} md={3}>
                      <Card
                        onClick={() => {
                          setPsp('psp_fintech_pay');
                          setOpenPsp(true);
                        }}
                        sx={{
                          border: '1px solid #E5E8EB',
                          px: 2,
                          py: 2,
                          cursor: 'pointer',
                          boxShadow: '0px 4px 12px rgba(0,0,0,0.08)',
                          borderRadius: '12px',
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': {
                            backgroundColor: (theme) =>
                              theme.palette.mode === 'dark'
                                ? 'rgba(145, 158, 171, 0.12)'
                                : '#F4F6F8',
                            transform: 'translateY(-2px)',
                            boxShadow: '0px 8px 16px rgba(0,0,0,0.12)',
                          },
                        }}
                      >
                        <Stack direction="row" alignItems="center" spacing={2}>
                          <Stack>
                            <img
                              src="https://upload.wikimedia.org/wikipedia/commons/d/d6/Visa_2021.svg"
                              alt="credit card logo"
                              style={{ height: '15px' }}
                            />
                            <img
                              src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg"
                              alt="credit card logo"
                              style={{ height: '30px' }}
                            />
                          </Stack>

                          <Typography sx={{ fontWeight: 700, fontSize: 16, lineHeight: '19px' }}>
                            Credit / Debit Card
                          </Typography>
                        </Stack>
                      </Card>
                    </Grid>
                  ) : null}

                  {domainData?.psp_atlas24 ? (
                    <Grid item xs={12} md={3}>
                      <Card
                        onClick={() => {
                          setPsp('psp_atlas24');
                          setOpenPsp(true);
                        }}
                        sx={{
                          border: '1px solid #E5E8EB',
                          px: 2,
                          py: 2,
                          cursor: 'pointer',
                          boxShadow: '0px 4px 12px rgba(0,0,0,0.08)',
                          borderRadius: '12px',
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': {
                            backgroundColor: (theme) =>
                              theme.palette.mode === 'dark'
                                ? 'rgba(145, 158, 171, 0.12)'
                                : '#F4F6F8',
                            transform: 'translateY(-2px)',
                            boxShadow: '0px 8px 16px rgba(0,0,0,0.12)',
                          },
                        }}
                      >
                        <Stack direction="row" alignItems="center" spacing={2}>
                          <Stack>
                            <img
                              src="https://upload.wikimedia.org/wikipedia/commons/d/d6/Visa_2021.svg"
                              alt="credit card logo"
                              style={{ height: '15px' }}
                            />
                            <img
                              src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg"
                              alt="credit card logo"
                              style={{ height: '30px' }}
                            />
                          </Stack>

                          <Typography sx={{ fontWeight: 700, fontSize: 16, lineHeight: '19px' }}>
                            Credit / Debit Card
                          </Typography>
                        </Stack>
                      </Card>
                    </Grid>
                  ) : null}

                  {domainData?.psp_awesomepayments ? (
                    <Grid item xs={12} md={3}>
                      <Card
                        onClick={() => {
                          setPsp('psp_awesomepayments');
                          setOpenPsp(true);
                        }}
                        sx={{
                          border: '1px solid #E5E8EB',
                          px: 2,
                          py: 2,
                          cursor: 'pointer',
                          boxShadow: '0px 4px 12px rgba(0,0,0,0.08)',
                          borderRadius: '12px',
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': {
                            backgroundColor: (theme) =>
                              theme.palette.mode === 'dark'
                                ? 'rgba(145, 158, 171, 0.12)'
                                : '#F4F6F8',
                            transform: 'translateY(-2px)',
                            boxShadow: '0px 8px 16px rgba(0,0,0,0.12)',
                          },
                        }}
                      >
                        <Stack direction="row" alignItems="center" spacing={2}>
                          <Stack>
                            <img
                              src="https://upload.wikimedia.org/wikipedia/commons/d/d6/Visa_2021.svg"
                              alt="credit card logo"
                              style={{ height: '15px' }}
                            />
                            <img
                              src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg"
                              alt="credit card logo"
                              style={{ height: '30px' }}
                            />
                          </Stack>

                          <Typography sx={{ fontWeight: 700, fontSize: 16, lineHeight: '19px' }}>
                            Credit / Debit Card
                          </Typography>
                        </Stack>
                      </Card>
                    </Grid>
                  ) : null}

                  {domainData?.psp_payretailers ? (
                    <Grid item xs={12} md={3}>
                      <Card
                        onClick={() => {
                          setPsp('psp_payretailers');
                          setOpenPsp(true);
                        }}
                        sx={{
                          border: '1px solid #E5E8EB',
                          px: 2,
                          py: 2,
                          cursor: 'pointer',
                          boxShadow: '0px 4px 12px rgba(0,0,0,0.08)',
                          borderRadius: '12px',
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': {
                            backgroundColor: (theme) =>
                              theme.palette.mode === 'dark'
                                ? 'rgba(145, 158, 171, 0.12)'
                                : '#F4F6F8',
                            transform: 'translateY(-2px)',
                            boxShadow: '0px 8px 16px rgba(0,0,0,0.12)',
                          },
                        }}
                      >
                        <Stack direction="row" alignItems="center" spacing={2}>
                        <Stack>
                            <img
                              src="/assets/icons/payment/payretailers.png"
                              alt="credit card logo"
                              style={{ height: '65px' }}
                            />
                          </Stack>

                          <Typography sx={{ fontWeight: 700, fontSize: 16, lineHeight: '19px' }}>
                            PAYRETAILERS
                          </Typography>
                        </Stack>
                      </Card>
                    </Grid>
                  ) : null}

                  {domainData?.psp_paycashio ? (
                    <Grid item xs={12} md={3}>
                      <Card
                        onClick={() => {
                          setPsp('psp_paycashio');
                          setOpenPsp(true);
                        }}
                        sx={{
                          border: '1px solid #E5E8EB',
                          px: 2,
                          py: 2,
                          cursor: 'pointer',
                          boxShadow: '0px 4px 12px rgba(0,0,0,0.08)',
                          borderRadius: '12px',
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': {
                            backgroundColor: (theme) =>
                              theme.palette.mode === 'dark'
                                ? 'rgba(145, 158, 171, 0.12)'
                                : '#F4F6F8',
                            transform: 'translateY(-2px)',
                            boxShadow: '0px 8px 16px rgba(0,0,0,0.12)',
                          },
                        }}
                      >
                        <Stack direction="row" alignItems="center" spacing={2}>
                          <Stack>
                            <img
                              src="https://upload.wikimedia.org/wikipedia/commons/d/d6/Visa_2021.svg"
                              alt="credit card logo"
                              style={{ height: '15px' }}
                            />
                            <img
                              src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg"
                              alt="credit card logo"
                              style={{ height: '30px' }}
                            />
                          </Stack>

                          <Typography sx={{ fontWeight: 700, fontSize: 16, lineHeight: '19px' }}>
                            Credit / Debit Card
                          </Typography>
                        </Stack>
                      </Card>
                    </Grid>
                  ) : null}

                  {domainData?.psp_pay_pros ? (
                    <Grid item xs={12} md={3}>
                      <Card
                        onClick={() => {
                          setPsp('psp_pay_pros');
                          setOpenPsp(true);
                        }}
                        sx={{
                          border: '1px solid #E5E8EB',
                          px: 2,
                          py: 2,
                          cursor: 'pointer',
                          boxShadow: '0px 4px 12px rgba(0,0,0,0.08)',
                          borderRadius: '12px',
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': {
                            backgroundColor: (theme) =>
                              theme.palette.mode === 'dark'
                                ? 'rgba(145, 158, 171, 0.12)'
                                : '#F4F6F8',
                            transform: 'translateY(-2px)',
                            boxShadow: '0px 8px 16px rgba(0,0,0,0.12)',
                          },
                        }}
                      >
                        <Stack direction="row" alignItems="center" spacing={2}>
                          <Stack>
                            <img
                              src="/assets/icons/payment/pay-pros.png"
                              alt="credit card logo"
                              style={{ height: '65px' }}
                            />
                          </Stack>

                          <Typography sx={{ fontWeight: 700, fontSize: 16, lineHeight: '19px' }}>
                            PAYPROS
                          </Typography>
                        </Stack>
                      </Card>
                    </Grid>
                  ) : null}

                  {domainData?.internal_brand?.psp_links?.map((pspLink, index) => (
                    <PaymentMethodItem
                      key={`psp-link-${index}`}
                      name={pspLink?.name || 'Credit / Debit Card'}
                      description={pspLink?.description}
                      icon={
                        pspLink?.avatar
                          ? pspLink?.avatar?.includes('http')
                            ? pspLink?.avatar
                            : `${getAPIUrl()}/${pspLink?.avatar}`
                          : null
                      }
                      mobileHidden={!isShowDepositOptionOnMobile}
                      onClick={() => {
                        if (pspLink?.link) {
                          window?.open(pspLink.link);
                        } else {
                          setSelectedPspLink(pspLink);
                          setOpenPspLinkDialog(true);
                        }
                      }}
                    >
                      {!pspLink?.avatar && <CreditCardLogos />}
                    </PaymentMethodItem>
                  ))}

                  {domainData?.sky_chain ? (
                    <Grid item xs={12} md={3}>
                      <Card
                        onClick={() => {
                          setPsp('sky_chain');
                          setOpenPsp(true);
                        }}
                        sx={{
                          border: '1px solid #E5E8EB',
                          px: 2,
                          py: 2,
                          cursor: 'pointer',
                          boxShadow: '0px 4px 12px rgba(0,0,0,0.08)',
                          borderRadius: '12px',
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': {
                            backgroundColor: (theme) =>
                              theme.palette.mode === 'dark'
                                ? 'rgba(145, 158, 171, 0.12)'
                                : '#F4F6F8',
                            transform: 'translateY(-2px)',
                            boxShadow: '0px 8px 16px rgba(0,0,0,0.12)',
                          },
                        }}
                      >
                        <Stack direction="row" alignItems="center" spacing={2}>
                          <Stack>
                            <img
                              src="https://upload.wikimedia.org/wikipedia/commons/d/d6/Visa_2021.svg"
                              alt="credit card logo"
                              style={{ height: '15px' }}
                            />
                            <img
                              src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg"
                              alt="credit card logo"
                              style={{ height: '30px' }}
                            />
                          </Stack>

                          <Typography sx={{ fontWeight: 700, fontSize: 16, lineHeight: '19px' }}>
                            Credit / Debit Card
                          </Typography>
                        </Stack>
                      </Card>
                    </Grid>
                  ) : null}

                  {domainData?.simple_psp ? (
                    <Grid item xs={12} md={3}>
                      <Card
                        onClick={() => {
                          setPsp('simple_psp');
                          setOpenPsp(true);
                        }}
                        sx={{
                          border: '1px solid #E5E8EB',
                          px: 2,
                          py: 2,
                          cursor: 'pointer',
                          boxShadow: '0px 4px 12px rgba(0,0,0,0.08)',
                          borderRadius: '12px',
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': {
                            backgroundColor: (theme) =>
                              theme.palette.mode === 'dark'
                                ? 'rgba(145, 158, 171, 0.12)'
                                : '#F4F6F8',
                            transform: 'translateY(-2px)',
                            boxShadow: '0px 8px 16px rgba(0,0,0,0.12)',
                          },
                        }}
                      >
                        <Stack direction="row" alignItems="center" spacing={2}>
                          <Stack>
                            <img
                              src="https://upload.wikimedia.org/wikipedia/commons/d/d6/Visa_2021.svg"
                              alt="credit card logo"
                              style={{ height: '15px' }}
                            />
                            <img
                              src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg"
                              alt="credit card logo"
                              style={{ height: '30px' }}
                            />
                          </Stack>

                          <Typography sx={{ fontWeight: 700, fontSize: 16, lineHeight: '19px' }}>
                            Credit / Debit Card
                          </Typography>
                        </Stack>
                      </Card>
                    </Grid>
                  ) : null}

                  {wallets?.length > 0
                    ? wallets?.map((wallet, index) => (
                        <Grid key={`${wallet?.id}-${index}`} item xs={12} md={3}>
                          <Card
                            onClick={() => {
                              setOpenSelectedDeposit(true);
                              setSelectedWallet(wallet);
                            }}
                            sx={{
                              border: '1px solid #E5E8EB',
                              px: 2,
                              py: 2,
                              cursor: 'pointer',
                              boxShadow: '0px 4px 12px rgba(0,0,0,0.08)',
                              borderRadius: '12px',
                              transition: 'all 0.2s ease-in-out',
                              '&:hover': {
                                backgroundColor: (theme) =>
                                  theme.palette.mode === 'dark'
                                    ? 'rgba(145, 158, 171, 0.12)'
                                    : '#F4F6F8',
                                transform: 'translateY(-2px)',
                                boxShadow: '0px 8px 16px rgba(0,0,0,0.12)',
                              },
                            }}
                          >
                            <Stack direction="row" alignItems="center" spacing={2}>
                              <Stack>
                                <img
                                  src={nameToLogo[wallet?.name]}
                                  alt="credit card logo"
                                  style={{ height: '45px' }}
                                />
                              </Stack>

                              <Typography
                                sx={{ fontWeight: 700, fontSize: 16, lineHeight: '19px' }}
                              >
                                {wallet?.name}
                              </Typography>
                            </Stack>
                          </Card>
                        </Grid>
                      ))
                    : null}
                </Grid>
              </Scrollbar>
            </Stack>
          </Stack>
        </Container>
      </Dialog>
      <SelectedDepositModal
        open={openSelectedDeposit}
        onClose={() => setOpenSelectedDeposit(false)}
        wallet={selectedWallet}
      />

      <BankingBankDialog open={openBank} onClose={() => setOpenBank(false)} />
      <DepositPspDialog open={openPsp} onClose={() => setOpenPsp(false)} psp={psp} />
      <BankingPspLinkDialog
        open={openPspLinkDialog}
        onClose={() => {
          setOpenPspLinkDialog(false);
          setSelectedPspLink(null);
        }}
        pspLink={selectedPspLink}
      />
    </>
  );
};
