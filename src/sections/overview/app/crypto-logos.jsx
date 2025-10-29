import CurrencyFlag from "react-currency-flags";
import React, { useState, useEffect } from "react";

import Stack from '@mui/material/Stack';

import SvgColor from "src/components/svg-color";

const STOCK_MARKET = "stocks";

const extraCoinsSources = {
  APE: "https://cryptologos.cc/logos/apecoin-ape-ape-logo.svg",
  BCH: "https://cryptologos.cc/logos/bitcoin-cash-bch-logo.svg",
  CRO: "https://cryptologos.cc/logos/cronos-cro-logo.svg",
  ETC: "https://cryptologos.cc/logos/ethereum-classic-etc-logo.svg",
  EGLD: "https://cryptologos.cc/logos/multiversx-egld-egld-logo.svg",
  IMX: "https://cryptologos.cc/logos/immutable-x-imx-logo.svg",
  QTUM: "https://assets.coingecko.com/coins/images/684/standard/Qtum_Logo_blue_CG.png?1696501874",
  SAND: "https://assets.coingecko.com/coins/images/12129/standard/sandbox_logo.jpg?1696511971",
  DASH: "https://assets.coingecko.com/coins/images/19/standard/dash-logo.png?1696501423",
  XRP: "https://assets.coingecko.com/coins/images/44/standard/xrp-symbol-white-128.png?1696501442",
}

const CryptoLogo = ({ src, symbol, market }) => {
  const [isValid, setIsValid] = useState(false);
  const checkImageValidity = () => {
    const img = new Image();
    if (extraCoinsSources[symbol]) {
      img.src = extraCoinsSources[symbol];
    } else {
      img.src = src;
    }

    img.onload = () => {
      setIsValid(true);
    };

    img.onerror = () => {
      setIsValid(false);
    };
  };

  useEffect(() => {
    checkImageValidity();
  }, [src]);

  return (
    <Stack sx={{ minWidth: 20 }}>
      {isValid ? (
        <img
          src={extraCoinsSources[symbol] ? extraCoinsSources[symbol] : src}
          alt="Currency logo"
          height={20}
          width={20}
        />
      ) : market === STOCK_MARKET ? (
        <SvgColor src="/assets/icons/terminal/line-chart.svg" sx={{ width: 15, height: 15 }} />
      ) : (
        <CurrencyFlag currency={symbol} width={20} />
      )}
    </Stack>
  );
};

export default CryptoLogo;
