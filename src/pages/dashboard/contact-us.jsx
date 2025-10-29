import { Helmet } from 'react-helmet-async';

import { useLocalDomainInfo } from 'src/hooks/use-local-domain-info';

import { ContactUsView } from 'src/sections/contact-us/view';



// ----------------------------------------------------------------------

export default function ContactUsPage() {
  const { domainData } = useLocalDomainInfo();

  return (
    <>
      <Helmet>
        <title>{`${domainData?.company_name ? `${domainData.company_name} |` : ''} con`}</title>
      </Helmet>

      <ContactUsView />
    </>
  );
}
