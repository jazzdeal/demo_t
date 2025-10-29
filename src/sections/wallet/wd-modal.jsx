import * as yup from 'yup';
import { enqueueSnackbar } from 'notistack';
import SignaturePad from 'react-signature-canvas';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useRef,useMemo, useState, useEffect } from 'react';

// @mui
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Radio from '@mui/material/Radio';
import Dialog from '@mui/material/Dialog';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Checkbox from '@mui/material/Checkbox';
import Grid from '@mui/material/Unstable_Grid2';
import TextField from '@mui/material/TextField';
import FormGroup from '@mui/material/FormGroup';
import Typography from '@mui/material/Typography';
import RadioGroup from '@mui/material/RadioGroup';
import IconButton from '@mui/material/IconButton';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import FormHelperText from '@mui/material/FormHelperText';
import FormControlLabel from '@mui/material/FormControlLabel';

// hooks
import { useResponsive } from 'src/hooks/use-responsive';

import { isValidJSON } from 'src/utils/function';
import { currencyInfoList } from 'src/utils/constant';

import { financeApi } from 'src/api/finance';
import { useAuthContext } from 'src/auth/hooks';
import { useLocales, useTranslate } from 'src/locales';
import { useDomainContext } from 'src/contexts/domain-context';
import { useTraderAccounts } from 'src/layouts/common/account-popover';

import Iconify from 'src/components/iconify';
import EmptyContent from 'src/components/empty-content';
import { AmountConverter } from 'src/components/amount-converter';

// components
import WDDescription from './wd-description';
import { getCurrenciesList, currencyToCountryCode } from './banking-modal';

const textFieldSx = {
  '& .MuiOutlinedInput-root': {
    bgcolor: 'background.paper',
    borderRadius: 1,
  },
  '& .MuiInputLabel-root': {
    bgcolor: 'transparent',
  },
  '& .MuiSelect-select': {
    display: 'flex',
    alignItems: 'center'
  },
};

export default function WithdrawalDialog({ open, onClose }) {
  const { t } = useTranslate();
  const { currentLang } = useLocales();
  const mdUp = useResponsive('up', 'md');
  const { domainData: domainInfo } = useDomainContext();
  const { user, balance } = useAuthContext();
  const { accounts } = useTraderAccounts(user?.id);
  const currencies = getCurrenciesList(domainInfo);

  const [withdrawalForms, setWithdrawalForms] = useState([]);
  const [selectedForm, setSelectedForm] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [isSubmittingOtp, setIsSubmittingOtp] = useState(false);

  const themeSettings = useMemo(
    () =>
      domainInfo?.internal_brand?.theme_setting
        ? JSON.parse(domainInfo?.internal_brand?.theme_setting)
        : {},
    [domainInfo]
  );

  const fundingAccount = useMemo(() => 
    accounts?.find(acc => acc.main && !acc.demo)
  , [accounts]);

  const fetchForms = async () => {
    try {
      const response = await financeApi.getWDForms({
        internal_brand_id: domainInfo?.internal_brand?.id,
      });
      setWithdrawalForms(response?.data?.forms);
    } catch (error) {
      console.error('Failed to fetch withdrawal forms:', error);
      enqueueSnackbar('Failed to load withdrawal forms', { variant: 'error' });
    }
  };

  useEffect(() => {
    if (open && domainInfo?.internal_brand) {
      fetchForms();
    } else {
      setWithdrawalForms([]);
      setSelectedForm('');
    }
  }, [open, domainInfo]);

  const currentForm = withdrawalForms?.find((form) => form.id === selectedForm);
  const formData = currentForm?.form_data ? JSON.parse(currentForm?.form_data) : [];

  const validationSchema = yup.object({
    amount: yup.string().required('Amount is required'),
    trading_account_id: themeSettings.allow_withdraw_any_account !== false 
      ? yup.string().required('Trading account is required')
      : yup.string(),
    currency: yup.string().required('Currency is required'),
    form_id: yup.string().required('Form is required'),
    ...formData?.reduce((acc, setting) => {
      if (!setting.isOptional && setting.inputType !== 6) {
        acc[setting.id] =
          setting.inputType !== 3
            ? yup.string().required(`${setting.name} is required`)
            : yup
                .array()
                .min(1, `${setting.name} is required`)
                .of(yup.string().required('Item is required'));
      }
      return acc;
    }, {}),
  });

  const {
    control,
    handleSubmit,
    setValue,
    reset,
    register,
    watch,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      amount: '',
      trading_account_id: '',
      currency: currentForm?.currency && currentForm?.currency !== 0 ? currentForm?.currency : '',
      form_id: '',
    },
  });

  useEffect(() => {
    reset({
      amount: '',
      currency: currentForm?.currency && currentForm?.currency !== 0 ? currentForm?.currency : '',
      trading_account_id: '',
      form_id: selectedForm,
    });
  }, [selectedForm, reset, currentForm?.currency]);

  const [signatures, setSignatures] = useState({});
  const sigCanvas = useRef({});

  const onClearCanvas = (id) => {
    if (signatures[id]) {
      sigCanvas.current[id].clear();
      setSignatures((prev) => ({ ...prev, [id]: null }));
      setValue(id, '');
    }
  };

  const onSaveCanvas = (id) => {
    setSignatures((prev) => ({ ...prev, [id]: sigCanvas.current[id].toDataURL() }));
    setValue(id, '_');
  };

  const handleClose = () => {
    onClose();
    setSelectedForm('');
    reset();
    setSignatures({});
  };

  const handleOtpSubmit = async () => {
    try {
      if(otpCode.length === 0) {
        enqueueSnackbar("OTP code is required.", { variant: 'error' });
        return;
      }
      if(otpCode.length !== 6) {
        enqueueSnackbar("OTP code must be 6 digits.", { variant: 'error' });
        setOtpCode('');
        return;
      }

      setIsSubmittingOtp(true);
      const apiData = {
        amount: watch('amount'),
        currency: watch('currency'),
        trading_account_id: themeSettings.allow_withdraw_any_account !== false 
          ? watch('trading_account_id') 
          : fundingAccount?.id,
        otp_code: otpCode,
      };

      const settings = formData
        ?.filter((setting) => setting.inputType !== 6)
        ?.map((setting) => {
          let value;

          if (setting.inputType === 3) {
            value = setting.options
              ?.filter((option) => watch(setting.id)?.includes(option.id))
              ?.map((option) => option.option);
          } else if (setting.inputType === 4) {
            value = signatures[setting.id];
          } else if (setting.inputType === 2 && setting.options) {
            const selectedOption = setting.options.find((opt) => opt.id === watch(setting.id));
            value = selectedOption?.option || watch(setting.id);
          } else {
            value = watch(setting.id);
          }

          return {
            id: setting.id,
            name: setting.name,
            inputType: setting?.inputType,
            isShowCopy: setting?.isShowCopy,
            form_id: currentForm?.id,
            value,
          };
        });

      apiData.request_data = JSON.stringify(settings);
      const response = await financeApi.getWithdraw(apiData);

      if (response?.data?.success) {
        enqueueSnackbar(t('Withdrawal request sent successfully'), { variant: 'success' });
        reset();
        setShowOtpModal(false);
        setOtpCode('');
        setSelectedForm('');
      } else {
        enqueueSnackbar("Please send correct OTP code.", { variant: 'error' });
        setOtpCode('');
      }
    } catch (error) {
      console.error('OTP submission error:', error);
      enqueueSnackbar(error.message || error?.[0] || 'Failed to submit withdrawal request', { variant: 'error' });
      setIsSubmittingOtp(false);
    } finally {
      setIsSubmittingOtp(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      setIsSubmitting(true);

      const apiData = {
        amount: data.amount,
        currency: data.currency,
        trading_account_id: themeSettings.allow_withdraw_any_account !== false 
          ? data.trading_account_id 
          : fundingAccount?.id,
      };

      const settings = formData
        ?.filter((setting) => setting.inputType !== 6)
        ?.map((setting) => {
          let value;

          if (setting.inputType === 3) {
            value = setting.options
              ?.filter((option) => data[setting.id]?.includes(option.id))
              ?.map((option) => option.option);
          } else if (setting.inputType === 4) {
            value = signatures[setting.id];
          } else if (setting.inputType === 2 && setting.options) {
            const selectedOption = setting.options.find((opt) => opt.id === data[setting.id]);
            value = selectedOption?.option || data[setting.id];
          } else {
            value = data[setting.id];
          }

          return {
            id: setting.id,
            name: setting.name,
            inputType: setting?.inputType,
            isShowCopy: setting?.isShowCopy,
            form_id: currentForm?.id,
            value,
          };
        });

      apiData.request_data = JSON.stringify(settings);

      const response = await financeApi.getWithdraw(apiData);

      const requested_otp = response?.data?.requested_otp;
      if (!response?.data?.success && requested_otp) {
        setShowOtpModal(true);
      }else {
        enqueueSnackbar(t('Withdrawal request sent successfully'), { variant: 'success' });
        reset();
        setSelectedForm('');
      }
    } catch (error) {
      console.error('Form submission error:', error);
      enqueueSnackbar(error.message || error?.[0] || 'Failed to submit withdrawal request', { variant: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      PaperProps={{
        sx: {
          minWidth: { xs: '100%', md: 900 }, // Wider to accommodate the two-column layout
          maxWidth: 'calc(100% - 48px)',
          m: { xs: 0, md: 2 },
          borderRadius: { xs: 0, md: 2 },
          height: { xs: '100%', md: 'auto' },
          bgcolor: 'background.neutral', // Match the dark background from screenshot
        },
      }}
    >
      <DialogTitle
        sx={{
          px: 3,
          py: 2,
        }}
      >
        {t('Withdrawal')}
      </DialogTitle>

      <DialogContent sx={{ p: 3 }}>
        <Grid container spacing={3}>
          {/* Description section - only show on desktop and when form is selected */}
          {mdUp && selectedForm && (
            <Grid xs={12} md={4}>
              <Card sx={{ height: '100%', p: 3 }}>
                <WDDescription
                  formName={currentForm?.form_name}
                  formDescription={currentForm?.form_description}
                />
              </Card>
            </Grid>
          )}

          {/* Form section */}
          <Grid xs={12} md={selectedForm ? 8 : 12}>
            <Card sx={{ p: 3 }}>
              <Stack spacing={3}>
                {withdrawalForms?.length > 0 ? (
                  <>
                    <Controller
                      name="form_id"
                      control={control}
                      render={({ field, fieldState: { error } }) => (
                        <TextField
                          {...field}
                          fullWidth
                          select
                          label={t('Select Provider')}
                          error={!!error}
                          helperText={error?.message}
                          onChange={(e) => {
                            field.onChange(e);
                            setSelectedForm(e.target.value);
                          }}
                        >
                          {withdrawalForms?.map((form) => {
                            let formNameInfo = {};

                            if (isValidJSON(form?.form_name)) {
                              const parsedForm = JSON.parse(form?.form_name);
                              formNameInfo = { ...parsedForm };
                            } else {
                              formNameInfo.en = form?.form_name;
                            }
                            return (
                              <MenuItem key={form.id} value={form.id}>
                                {formNameInfo?.[currentLang.value]?.length > 0
                                  ? formNameInfo?.[currentLang.value]
                                  : (formNameInfo?.en ?? '')}
                              </MenuItem>
                            );
                          })}
                        </TextField>
                      )}
                    />

                    {selectedForm && (
                      <>
                        <Stack direction="row" spacing={2} alignItems="center">
                          <Controller
                            name="currency"
                            control={control}
                            render={({ field, fieldState: { error } }) => (
                              <TextField
                                {...field}
                                select
                                label={t('Currency')}
                                error={!!error}
                                helperText={error?.message}
                                sx={{ ...textFieldSx, minWidth: 100, flex: '0 0 20%' }}
                                disabled={currentForm?.currency && currentForm?.currency !== 0}
                              >
                                {currentForm?.currency && currentForm?.currency !== 0
                                  ? currencyInfoList.map((option) => (
                                      <MenuItem key={option.key} value={option.key}>
                                        <Iconify icon={option.flag} sx={{ mr: 1 }} />
                                        {option.name}
                                      </MenuItem>
                                    ))
                                  : currencies?.map((currency) => (
                                      <MenuItem key={currency?.key} value={currency?.key}>
                                        <Iconify
                                          icon={`circle-flags:${currencyToCountryCode[currency?.name]}`}
                                          sx={{ mr: 1 }}
                                        />
                                        {currency?.name}
                                      </MenuItem>
                                    ))}
                              </TextField>
                            )}
                          />
                          <AmountConverter
                            control={control}
                            setValue={setValue}
                            watch={watch}
                            errors={errors}
                            selectedCurrency={watch('currency')}
                            currencies={currencies}
                            t={t}
                          />
                        </Stack>

                        {themeSettings.allow_withdraw_any_account !== false && (
                          <Controller
                            name="trading_account_id"
                            control={control}
                            render={({ field, fieldState: { error } }) => (
                              <TextField
                                {...field}
                                fullWidth
                                select
                                label={t('Trading Account')}
                                error={!!error}
                                helperText={error?.message}
                              >
                                {accounts?.filter(acc => !acc.demo)?.map((acc) => {
                                  const parsedBalance = Number(balance?.[acc.id]?.balance ?? 0).toFixed(2).replace(/\.00$/, '');
                                  return (
                                    <MenuItem key={acc.id} value={acc.id}>
                                    {acc.name} {acc?.m_id ? `• ${acc.m_id}` : ""} {balance?.[acc.id]?.balance >=0 ? `• ${currencyInfoList.find(currency => currency.key === acc.currency)?.symbol ?? "$"} ${parsedBalance}` : ""}
                                    </MenuItem>
                                  );
                                })}
                              </TextField>
                            )}
                          />
                        )}
                      </>
                    )}

                    {formData?.map((setting) => {
                      let settingNameInfo = {};

                      if (isValidJSON(setting?.name)) {
                        const parsedForm = JSON.parse(setting?.name);
                        settingNameInfo = { ...parsedForm };
                      } else {
                        settingNameInfo.en = setting?.name;
                      }
                      return (
                        <Stack key={setting.id} spacing={1}>
                          {setting.inputType !== 6 && (
                            <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
                              {settingNameInfo?.[currentLang.value]?.length > 0
                                ? settingNameInfo?.[currentLang.value]
                                : (settingNameInfo?.en ?? '')}
                            </Typography>
                          )}

                          {setting.inputType === 1 && (
                            <Controller
                              name={setting.id}
                              control={control}
                              render={({ field, fieldState: { error } }) => (
                                <TextField
                                  {...field}
                                  fullWidth
                                  error={!!error}
                                  helperText={error?.message}
                                />
                              )}
                            />
                          )}

                          {setting.inputType === 2 && (
                            <Controller
                              name={setting.id}
                              control={control}
                              render={({ field: { onChange, value }, fieldState: { error } }) => (
                                <>
                                  <RadioGroup
                                    value={value}
                                    onChange={onChange}
                                    sx={{
                                      flexDirection: 'row',
                                      flexWrap: 'wrap',
                                      gap: 2,
                                    }}
                                  >
                                    {setting.options?.map((optionItem) => {
                                      let settingOptionInfo = {};

                                      if (isValidJSON(optionItem?.option)) {
                                        const parsedForm = JSON.parse(optionItem?.option);
                                        settingOptionInfo = { ...parsedForm };
                                      } else {
                                        settingOptionInfo.en = optionItem?.option;
                                      }

                                      return (
                                        <FormControlLabel
                                          key={optionItem.id}
                                          value={optionItem.id}
                                          control={<Radio />}
                                          label={
                                            settingOptionInfo?.[currentLang.value]?.length > 0
                                              ? settingOptionInfo?.[currentLang.value]
                                              : (settingOptionInfo?.en ?? '')
                                          }
                                          sx={{
                                            bgcolor: 'background.paper',
                                            px: 1,
                                            borderRadius: 1,
                                            mr: 0,
                                          }}
                                        />
                                      );
                                    })}
                                  </RadioGroup>
                                  {error && <FormHelperText error>{error.message}</FormHelperText>}
                                </>
                              )}
                            />
                          )}

                          {setting.inputType === 3 && (
                            <Controller
                              name={setting.id}
                              control={control}
                              render={({
                                field: { value = [], onChange },
                                fieldState: { error },
                              }) => (
                                <>
                                  <FormGroup
                                    sx={{
                                      flexDirection: 'row',
                                      flexWrap: 'wrap',
                                      gap: 2,
                                    }}
                                  >
                                    {setting.options?.map((optionItem) => {
                                      let settingOptionInfo = {};

                                      if (isValidJSON(optionItem?.option)) {
                                        const parsedForm = JSON.parse(optionItem?.option);
                                        settingOptionInfo = { ...parsedForm };
                                      } else {
                                        settingOptionInfo.en = optionItem?.option;
                                      }
                                      return (
                                        <FormControlLabel
                                          key={optionItem.id}
                                          control={
                                            <Checkbox
                                              checked={value.includes(optionItem.id)}
                                              onChange={(e) => {
                                                const newValue = e.target.checked
                                                  ? [...value, optionItem.id]
                                                  : value.filter((v) => v !== optionItem.id);
                                                onChange(newValue);
                                              }}
                                            />
                                          }
                                          label={
                                            settingOptionInfo?.[currentLang.value]?.length > 0
                                              ? settingOptionInfo?.[currentLang.value]
                                              : (settingOptionInfo?.en ?? '')
                                          }
                                          sx={{
                                            bgcolor: 'background.paper',
                                            px: 1,
                                            borderRadius: 1,
                                            mr: 0,
                                          }}
                                        />
                                      );
                                    })}
                                  </FormGroup>
                                  {error && <FormHelperText error>{error.message}</FormHelperText>}
                                </>
                              )}
                            />
                          )}

                          {setting.inputType === 4 && (
                            <Controller
                              name={setting.id}
                              control={control}
                              render={({ field: { value }, fieldState: { error } }) => (
                                <>
                                  <Stack
                                    sx={{
                                      position: 'relative',
                                      border: error
                                        ? '1px solid #FF4842'
                                        : '1px solid rgba(145, 158, 171, 0.2)',
                                      borderRadius: 1,
                                      bgcolor: 'background.paper',
                                    }}
                                  >
                                    <SignaturePad
                                      ref={(el) => {
                                        sigCanvas.current[setting.id] = el;
                                      }}
                                      onEnd={() => onSaveCanvas(setting.id)}
                                      backgroundColor="transparent"
                                    />
                                    {signatures[setting.id] && (
                                      <IconButton
                                        onClick={() => onClearCanvas(setting.id)}
                                        sx={{ position: 'absolute', right: 8, bottom: 8 }}
                                      >
                                        <Iconify icon="mingcute:eraser-line" width={24} />
                                      </IconButton>
                                    )}
                                  </Stack>
                                  {error && (
                                    <FormHelperText error sx={{ px: 1 }}>
                                      {error.message}
                                    </FormHelperText>
                                  )}
                                </>
                              )}
                            />
                          )}

                          {setting.inputType === 6 && (
                            <Stack
                              sx={{
                                bgcolor: 'background.paper',
                                borderRadius: 1,
                                py: 2,
                              }}
                            >
                              <Typography variant="subtitle2" sx={{ mb: 2 }}>
                                {settingNameInfo?.[currentLang.value]?.length > 0
                                  ? settingNameInfo?.[currentLang.value]
                                  : (settingNameInfo?.en ?? '')}
                              </Typography>

                              <Stack spacing={2}>
                                {setting?.options?.map((optionItem) => {
                                  let settingOptionInfo = {};

                                  if (isValidJSON(optionItem?.option)) {
                                    const parsedForm = JSON.parse(optionItem?.option);
                                    settingOptionInfo = { ...parsedForm };
                                  } else {
                                    settingOptionInfo.en = optionItem?.option;
                                  }

                                  return (
                                    <Stack
                                      key={optionItem.id}
                                      direction="row"
                                      alignItems="center"
                                      justifyContent="space-between"
                                      sx={{
                                        p: 1.5,
                                        borderRadius: 1,
                                        border: '1px solid',
                                        borderColor: 'divider',
                                        '&:hover': {
                                          bgcolor: 'background.neutral',
                                        },
                                      }}
                                    >
                                      <Typography variant="body2">
                                        {settingOptionInfo?.[currentLang.value]?.length > 0
                                          ? settingOptionInfo?.[currentLang.value]
                                          : (settingOptionInfo?.en ?? '')}
                                      </Typography>

                                      {setting.isShowCopy && (
                                        <IconButton
                                          size="small"
                                          onClick={() => {
                                            navigator.clipboard.writeText(
                                              settingOptionInfo?.[currentLang.value]?.length > 0
                                                ? settingOptionInfo?.[currentLang.value]
                                                : (settingOptionInfo?.en ?? '')
                                            );
                                            enqueueSnackbar(t('Copied to clipboard'), {
                                              variant: 'success',
                                            });
                                          }}
                                          sx={{
                                            color: 'text.secondary',
                                            '&:hover': {
                                              color: 'primary.main',
                                            },
                                          }}
                                        >
                                          <Iconify icon="solar:copy-linear" width={20} />
                                        </IconButton>
                                      )}
                                    </Stack>
                                  );
                                })}
                              </Stack>
                            </Stack>
                          )}
                        </Stack>
                      );
                    })}

                    <Dialog
                      open={showOtpModal}
                      onClose={() => setShowOtpModal(false)}
                      fullWidth
                    >
                      <DialogTitle>{t('Enter OTP')}</DialogTitle>
                      <DialogContent>
                        <Stack spacing={3} sx={{ pt: 2 }}>
                          <TextField
                            fullWidth
                            label={t('OTP Code')}
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value)}
                          />
                        </Stack>
                      </DialogContent>
                      <DialogActions>
                        <Button onClick={() => setShowOtpModal(false)}>
                          {t('Cancel')}
                        </Button>
                        <LoadingButton
                          variant="contained"
                          loading={isSubmittingOtp}
                          onClick={handleOtpSubmit}
                        >
                          {t('Submit')}
                        </LoadingButton>
                      </DialogActions>
                    </Dialog>
                  </>
                ) : (
                  <EmptyContent
                    title={t('No Withdrawal Methods Available')}
                    description={t(
                      'Currently there are no withdrawal methods available. Please contact support for assistance.'
                    )}
                    sx={{ py: 5 }}
                  />
                )}
              </Stack>
            </Card>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions
        sx={{
          px: 3,
          py: 2,
          bgcolor: 'background.paper',
          borderTop: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Button onClick={handleClose}>{t('Cancel')}</Button>
        {selectedForm && withdrawalForms?.length > 0 && (
          <LoadingButton
            variant="contained"
            loading={isSubmitting}
            onClick={handleSubmit(onSubmit)}
          >
            {t('Submit')}
          </LoadingButton>
        )}
      </DialogActions>
    </Dialog>
  );
}
