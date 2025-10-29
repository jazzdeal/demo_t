import React, { useRef, useState, useEffect } from "react";

import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';

export default function EmbedMainChart({ ticker }) {

  const theme = useTheme();
  const { mode } = theme.palette;

  const contariner = useRef();
  const [symbol, setSymbol] = useState("");

  useEffect(() => {
    if (ticker) {
      setSymbol(ticker.trading_chart);
    }
  }, [ticker]);

  useEffect(() => {
    const script = document.createElement("script");
    script.src =
      "https://s3.tradingview.com/external-embedding/embed-widget-symbol-overview.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = `
        {
          "symbols": ["${symbol}"],
          "chartOnly": false,
          "width": "100%",
          "height": "${window.innerHeight - 160}",
          "locale": "en",
          "colorTheme": "${mode}",
          "autosize": false,
          "showVolume": false,
          "showMA": false,
          "hideDateRanges": false,
          "hideMarketStatus": false,
          "hideSymbolLogo": false,
          "scalePosition": "right",
          "scaleMode": "Normal",
          "fontFamily": "-apple-system, BlinkMacSystemFont, Trebuchet MS, Roboto, Ubuntu, sans-serif",
          "fontSize": "10",
          "noTimeScale": false,
          "valuesTracking": "1",
          "changeMode": "price-and-percent",
          "chartType": "area",
          "maLineColor": "#2962FF",
          "maLineWidth": 1,
          "maLength": 9,
          "lineWidth": 2
        }`;
    contariner.current.replaceChildren();
    contariner.current.appendChild(script);
  }, [symbol, mode]);

  return (
    <Stack sx={{ m: -0.3, overflow: "hidden" }}>
      <Stack
        className="tradingview-widget-container"
        ref={contariner}
        id="trade_chart"
      >
        <Stack className="tradingview-widget-container__widget" />
        <Stack className="tradingview-widget-copyright">
          <a
            href="https://www.tradingview.com/symbols/AAPL/"
            rel="noopener noreferrer"
            target="_blank"
          >
            <span className="blue-text">Apple</span>
          </a>{" "}
          by TradingView
        </Stack>
      </Stack>
    </Stack>
  );
}
