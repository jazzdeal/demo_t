import * as Yup from 'yup';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import Link from '@mui/material/Link';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import { IconButton, InputAdornment } from '@mui/material';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { useBoolean } from 'src/hooks/use-boolean';
import { useLocalDomainInfo } from 'src/hooks/use-local-domain-info';

import axiosInstance from 'src/utils/axios';

import PhoneInput from 'src/layouts/common/phone-input';

import Iconify from 'src/components/iconify';
import RHFInput from 'src/components/hook-form/rhf-input';

// ----------------------------------------------------------------------

export default function JwtRegisterView() {
  const { domainData } = useLocalDomainInfo();

  const router = useRouter();

  const [errorMsg, setErrorMsg] = useState('');

  const passwordBoolean = useBoolean();
  const confirmPasswordBoolean = useBoolean();

  const RegisterSchema = Yup.object().shape({
    first_name: Yup.string().required('First name required'),
    last_name: Yup.string().required('Last name required'),
    email: Yup.string().required('Email is required').email('Email must be a valid email address'),
    phone: Yup.string().required('Phone number is required'),
  });

  const RegisterSchemaWithPassword = Yup.object().shape({
    first_name: Yup.string().required('First name required'),
    last_name: Yup.string().required('Last name required'),
    email: Yup.string().required('Email is required').email('Email must be a valid email address'),
    phone: Yup.string().required('Phone number is required'),
    password: Yup.string().required('Password is required!'),
    confirm_password: Yup.string()
      .oneOf([Yup.ref('password')], 'Password is not matched')
      .required('Confirm password is a required field'),
  });

  const defaultValues = {
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    description: 'test',
    password: '',
    confirm_password: '',
  };

  const methods = useForm({
    resolver: yupResolver(
      domainData?.internal_brand?.sign_up_password ? RegisterSchemaWithPassword : RegisterSchema
    ),
    defaultValues,
  });

  const {
    reset,
    handleSubmit,
    control,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = handleSubmit(async (data) => {
    try {
      const { password, confirm_password, ...rest } = data;
      const params = {
        ...rest,
        description: 'Description',
      };

      if (domainData?.internal_brand?.sign_up_password) {
        params.password = data?.password;
      }

      const res = await axiosInstance.post('/lead_management/api/affiliates', params, {
        headers: {
          Authorization: domainData?.internal_brand?.signup_token,
        },
      });

      if (res?.data?.lead?.login) {
        window.location.replace(res?.data?.lead?.login);
      } else {
        router.push(paths.auth.login);
      }

      if (res?.error) {
        console.error('error: ', res?.error);
        setErrorMsg(typeof res.error === 'string' ? res.error : res.error.message);
      }
    } catch (error) {
      console.error('error: ', error);
      setErrorMsg(typeof error === 'string' ? error : error?.error);
    }
  });

  const renderHead = (
    <Stack spacing={2} sx={{ mb: 5, position: 'relative' }}>
      <Typography variant="h4">Get started</Typography>

      <Stack direction="row" spacing={0.5}>
        <Typography variant="body2"> Already have an account? </Typography>

        <Link href={paths.auth.login} component={RouterLink} variant="subtitle2">
          Sign in
        </Link>
      </Stack>
    </Stack>
  );

  const renderForm = (
    <Stack spacing={2.5}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <RHFInput name="first_name" label="First name" control={control} />
        <RHFInput name="last_name" label="Last name" control={control} />
      </Stack>

      <RHFInput name="email" label="Email address" control={control} />

      {domainData?.internal_brand?.sign_up_password ? (
        <>
          <RHFInput
            name="password"
            label="Password"
            control={control}
            type={passwordBoolean.value ? 'text' : 'password'}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={passwordBoolean.onToggle} edge="end">
                    <Iconify icon={passwordBoolean.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <RHFInput
            name="confirm_password"
            label="Confirm Password"
            control={control}
            type={confirmPasswordBoolean.value ? 'text' : 'password'}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={confirmPasswordBoolean.onToggle} edge="end">
                    <Iconify icon={confirmPasswordBoolean.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </>
      ) : null}

      <PhoneInput name="phone" control={control} sx={{ width: 1 }} />

      <LoadingButton
        fullWidth
        color="inherit"
        size="large"
        type="submit"
        variant="contained"
        loading={isSubmitting}
      >
        Sign up
      </LoadingButton>
    </Stack>
  );

  return (
    <>
      {renderHead}

      {!!errorMsg && (
        <Alert severity="error" sx={{ m: 3 }}>
          {errorMsg}
        </Alert>
      )}

      <form onSubmit={onSubmit}>{renderForm}</form>

      {/* {renderTerms} */}
    </>
  );
}
