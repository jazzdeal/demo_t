import { Helmet } from 'react-helmet-async';

import { useLocalDomainInfo } from 'src/hooks/use-local-domain-info';

import { AccountView } from 'src/sections/account/view';

// ----------------------------------------------------------------------

export default function AccountPage() {
  const { domainData } = useLocalDomainInfo();

  return (
    <>
      <Helmet>
        <title>{`${domainData?.company_name ? `${domainData.company_name  } |` : ''} Account Settings`}</title>
      </Helmet>

      <AccountView />
    </>
  );
}
