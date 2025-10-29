import { Helmet } from 'react-helmet-async';

import { useLocalDomainInfo } from 'src/hooks/use-local-domain-info';

import { OverviewAppView } from 'src/sections/overview/app/view';

// ----------------------------------------------------------------------


export default function OverviewAppPage() {
  const { domainData } = useLocalDomainInfo();

  return (
    <>
      <Helmet>
        <title>{`${domainData?.company_name ? `${domainData.company_name} |` : ''} Trading Terminal`}</title>
      </Helmet>

      <OverviewAppView />
    </>
  );
}
