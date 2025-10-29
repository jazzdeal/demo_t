import PropTypes from 'prop-types';

import useDomainInfo from 'src/hooks/use-domain-info';

import { PaymentProviders } from './payment-providers';
import { OldPaymentProviders } from './old-payment-providers';

export function DepositModal({ list, ...other }) {
  const { domainData } = useDomainInfo();

  const paymentTypeId = domainData?.internal_brand?.payment_type_id;

  if (paymentTypeId === 1) {
    return <OldPaymentProviders list={list} {...other} />;
  }
  
  if (paymentTypeId === 2) {
    return <PaymentProviders list={list} {...other} />;
  }

  return null;
}

DepositModal.propTypes = {
  list: PropTypes.array,
};
