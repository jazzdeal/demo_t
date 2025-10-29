import { useSnackbar } from 'notistack';
import { useForm, useWatch } from 'react-hook-form';

import { financeApi } from 'src/api/finance';

import { bankWithdrawalSchema, cryptoWithdrawalSchema } from '../validation-schemas';

export const useWithdrawalForm = ({ onSuccess }) => {
  const { enqueueSnackbar } = useSnackbar();

  const methods = useForm({
    resolver: async (data, context) => {
      const isCrypto = data.withdrawal_type === 'crypto';
      const schema = isCrypto ? cryptoWithdrawalSchema : bankWithdrawalSchema;

      try {
        await schema.validate(data, { abortEarly: false });
        return { values: data, errors: {} };
      } catch (err) {
        return {
          values: {},
          errors: err.inner.reduce((acc, current) => {
            acc[current.path] = current.message;
            return acc;
          }, {}),
        };
      }
    },
  });

  const type = useWatch({ control: methods.control, name: 'withdrawal_type' });

  const onSubmit = async (data) => {
    const requestData = type === 'crypto' 
      ? {
          chain: data?.chain,
          contract: data?.contract,
          bank_amount_number: data?.bank_amount_number,
          wallet_address: data?.wallet_address,
        }
      : {
          withdrawal_type: data.withdrawal_type,
          bank_name: data.bank_name,
          bank_amount_number: data.bank_amount_number,
          client_name: data.client_name,
          sort_code: data?.sort_code,
        };

    const payload = {
      amount: data.amount,
      trading_account_id: data?.trading_account_id,
      request_data: JSON.stringify(requestData),
    };

    try {
      await financeApi.getWithdraw(payload);
      enqueueSnackbar('Withdraw request successfully submitted!');
      onSuccess?.();
    } catch (error) {
      enqueueSnackbar(error?.message ?? error, { variant: 'error' });
      console.error(error);
    }
  };

  return {
    ...methods,
    onSubmit: methods.handleSubmit(onSubmit),
    type,
  };
}; 