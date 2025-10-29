import { Helmet } from 'react-helmet-async';

import { useLocalDomainInfo } from 'src/hooks/use-local-domain-info';

import { JwtRegisterView } from 'src/sections/auth/jwt';

// ----------------------------------------------------------------------

export default function RegisterPage() {
  const { domainData } = useLocalDomainInfo();

  return (
    <>
      <Helmet>
        <title>{`${domainData?.company_name ? `${domainData.company_name} |` : ''} Sign In`}</title>
      </Helmet>

      <JwtRegisterView />
    </>
  );
}
