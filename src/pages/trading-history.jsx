import { Helmet } from 'react-helmet-async';

import { useLocalDomainInfo } from 'src/hooks/use-local-domain-info';

import { TradingHistoryView } from 'src/sections/trading-history/view';

// ----------------------------------------------------------------------

export default function TradingHistoryPage() {
  const { domainData } = useLocalDomainInfo();

  return (
    <>
      <Helmet>
        <title>{`${domainData?.company_name ? `${domainData.company_name  } |` : ''} Trading History`}</title>
        <link rel="icon" href={`${domainData?.trader_dark_logo}`} />
      </Helmet>

      <TradingHistoryView />
    </>
  );
}
