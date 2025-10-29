import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

// import { paths } from 'src/routes/paths';
// import { useRouter } from 'src/routes/hooks';

import { useLocalDomainInfo } from 'src/hooks/use-local-domain-info';

import { authApi } from 'src/api/auth';

import { WalletView } from 'src/sections/wallet/view';

// ----------------------------------------------------------------------

export const useGetUser = () => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const getUser = async () => {
    setIsLoading(true);
    const res = await authApi.getUser();
    setUser(res?.data?.client);
    setIsLoading(false);
  };

  useEffect(() => {
    getUser();
  }, []);

  return {
    user,
    isLoading,
  };
};

export default function WalletPage() {
  const { domainData } = useLocalDomainInfo();

  // const router = useRouter();

  // const { user, isLoading } = useGetUser();

  // useEffect(() => {
  //   if (user && !user?.enabled_wallet && !isLoading) {
  //     router.push(paths.dashboard.root);
  //   }
  // }, [user, router, isLoading]);

  return (
    <>
      <Helmet>
        <title>{`${domainData?.company_name ? `${domainData.company_name} |` : ''} Wallet`}</title>
      </Helmet>

      <WalletView />
    </>
  );
}
