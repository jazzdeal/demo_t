import React, { useRef, useState, useEffect } from "react";

import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';

let tvScriptLoadingPromise;

export default function AdvancedChart({ ticker, height }) {
  const onLoadScriptRef = useRef();
  const theme = useTheme();
  const { mode } = theme.palette;

  const [symbol, setSymbol] = useState("");

  useEffect(() => {
    if (ticker) {
      setSymbol(ticker.trading_chart);
    }
  }, [ticker]);

  function createWidget() {
    if (
      document.getElementById("tradingview_4546a") &&
      "TradingView" in window
    ) {
      // eslint-disable-next-line no-new, new-cap
      new window.TradingView.widget({
        autosize: false,
        symbol,
        interval: "D",
        timezone: "Etc/UTC",
        theme: mode,
        style: "1",
        locale: "en",
        toolbar_bg: "#f1f3f6",
        enable_publishing: false,
        allow_symbol_change: true,
        details: false,
        container_id: "tradingview_4546a",
        height:  height ?? "540",
        width: "100%",
        hide_side_toolbar: false,
      });
    }
  }

  useEffect(() => {
    onLoadScriptRef.current = createWidget;

    if (!tvScriptLoadingPromise) {
      tvScriptLoadingPromise = new Promise((resolve) => {
        const script = document.createElement("script");
        script.id = "tradingview-widget-loading-script";
        script.src = "https://s3.tradingview.com/tv.js";
        script.type = "text/javascript";
        script.onload = resolve;

        document.head.appendChild(script);
      });
    }

    tvScriptLoadingPromise.then(
      () => onLoadScriptRef.current && onLoadScriptRef.current()
    );

    return () => { onLoadScriptRef.current = null };
  }, [symbol, mode, height]);

  return (
    <Stack sx={{ flexGrow: 1, overflow: 'hidden' }}>
      <Stack sx={{ my: -0.1, mx: -0.2, overflow: "hidden" }}>
        <Stack id="tradingview_4546a" />
      </Stack>
    </Stack>
  );
}
