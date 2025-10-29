import * as Yup from 'yup';

export const bankWithdrawalSchema = Yup.object().shape({
  amount: Yup.number()
    .min(1, 'Amount should be more than 0')
    .required('Amount Type is required'),
  withdrawal_type: Yup.string().required('Withdraw Type is required'),
  bank_name: Yup.string().required('Bank Name is required'),
  bank_amount_number: Yup.string().required('Bank amount number is required'),
  client_name: Yup.string().required('Client Name is required'),
  trading_account_id: Yup.number().required('Trader account is required field'),
  sort_code: Yup.string()
    .matches(/^(?:\d{2}-\d{2}-\d{2}|\d{6})$/, 'Invalid format, should be 00-00-00 or 000000')
    .required('Sort code is required'),
});

export const cryptoWithdrawalSchema = Yup.object().shape({
  amount: Yup.number()
    .min(1, 'Amount should be more than 0')
    .required('Amount Type is required'),
  withdrawal_type: Yup.string().required('Withdraw Type is required'),
  chain: Yup.string().required('Chain is required'),
  wallet_address: Yup.string().required('Wallet address is required'),
}); 