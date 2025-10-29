import * as Yup from 'yup';
import { useForm } from 'react-hook-form';
import { useState, useEffect } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import InputAdornment from '@mui/material/InputAdornment';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';
import { useRouter, useSearchParams } from 'src/routes/hooks';

import { useBoolean } from 'src/hooks/use-boolean';

import { useAuthContext } from 'src/auth/hooks';
import { PATH_AFTER_LOGIN } from 'src/config-global';
import { useDomainContext } from 'src/contexts/domain-context';

import Iconify from 'src/components/iconify';
import FormProvider, { RHFTextField } from 'src/components/hook-form';

// ----------------------------------------------------------------------

const useSaveDomain = (domainData) => {
  useEffect(() => {
    if (domainData) {
      localStorage.setItem('domain_data', JSON.stringify(domainData));
    }
  }, [domainData]);
};

export default function JwtLoginView() {
  const { login } = useAuthContext();

  const { domainData } = useDomainContext();

  const router = useRouter();

  const [errorMsg, setErrorMsg] = useState('');
  const [isAutoLoggingIn, setIsAutoLoggingIn] = useState(false);

  const searchParams = useSearchParams();

  const returnTo = searchParams.get('returnTo');
  const urlToken = searchParams.get('token');

  const password = useBoolean();

  useSaveDomain(domainData);

  useEffect(() => {
    localStorage.clear();
  }, []);

  useEffect(() => {
    if (urlToken && domainData?.company_id) {
      setIsAutoLoggingIn(true);
      
      const timer = setTimeout(() => {
        router.push(returnTo || PATH_AFTER_LOGIN);
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [urlToken, domainData?.company_id, router, returnTo]);

  const LoginSchema = Yup.object().shape({
    email: Yup.string().required('Email is required').email('Email must be a valid email address'),
    password: Yup.string().required('Password is required'),
  });

  const methods = useForm({
    resolver: yupResolver(LoginSchema),
    defaultValues:{ email: "", password: ""}
  });

  const {
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = handleSubmit(async (data) => {
    try {
      await login?.(data.email, data.password, domainData?.company_id);

      router.push(returnTo || PATH_AFTER_LOGIN);
    } catch (error) {
      reset();
      if (error === "Rate limit exceeded") {
        setErrorMsg("Too many requests in a short time period.");
      } else {
        setErrorMsg(typeof error === 'string' ? error : error.error ?? error.message);
      }
    }
  });

  const renderHead = (
    <Stack spacing={2} sx={{ mb: 5 }}>
      <Typography variant="h4">Sign in</Typography>

      {domainData?.internal_brand?.sign_up ? (
        <Stack direction="row" spacing={0.5}>
          <Typography variant="body2">New user?</Typography>

          <Link component={RouterLink} href={paths.auth.register} variant="subtitle2">
            Create an account
          </Link>
        </Stack>
      ) :
        <Stack direction="row" spacing={0.5} sx={{ minHeight: 22 }} />}
    </Stack>
  );

  const renderForm = (
    <Stack spacing={2.5}>
      <RHFTextField name="email" label="Email address" />

      <RHFTextField
        name="password"
        label="Password"
        type={password.value ? 'text' : 'password'}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton onClick={password.onToggle} edge="end">
                <Iconify icon={password.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
              </IconButton>
            </InputAdornment>
          ),
        }}
      />

      <LoadingButton
        fullWidth
        color="inherit"
        size="large"
        type="submit"
        variant="contained"
        loading={isSubmitting}
      >
        Login
      </LoadingButton>

      <Link component={RouterLink} href={paths.auth.forgotPass} variant="body2" color="inherit" underline="always" sx={{ alignSelf: 'flex-end' }}>
        Forgot password?
      </Link>
    </Stack>
  );

  if (isAutoLoggingIn) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '60vh',
          gap: 3,
        }}
      >
        <CircularProgress size={60} thickness={4} />
        <Typography variant="h6" color="text.secondary">
          Logging you in...
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Please wait while we prepare your account
        </Typography>
      </Box>
    );
  }

  return (
    <>
      {renderHead}

      {!!errorMsg && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {errorMsg}
        </Alert>
      )}

      <FormProvider methods={methods} onSubmit={onSubmit}>
        {renderForm}
      </FormProvider>
    </>
  );
}
