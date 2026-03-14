"use client";

import React, { useEffect, useState } from "react";
import { portfolio } from "@/data/portfolio";

type StockAPI = {
  symbol: string;
  cmp: number | null;
  pe: number | null;
};

export default function PortfolioTable() {
  const [liveData, setLiveData] = useState<StockAPI[]>([]);

  // ✅ Fetch live stock data
  const fetchData = async () => {
    try {
      const res = await fetch("/api/stock");
      const data = await res.json();
      setLiveData(data);
    } catch {
      console.log("Fetch error");
    }
  };

  // ✅ Auto refresh every 30 sec
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  // ✅ Total investment
  const totalInvestment = portfolio.reduce(
    (sum, p) => sum + p.purchasePrice * p.qty,
    0
  );

  // ✅ Total present value
  const totalPresentValue = portfolio.reduce((sum, p) => {
    const live = liveData.find((l) => l.symbol.includes(p.stock));
    const cmp = live?.cmp || 0;
    return sum + cmp * p.qty;
  }, 0);

  const totalGainLoss = totalPresentValue - totalInvestment;

  return (
    <div className="mt-6 overflow-x-auto">

      {/* ✅ SUMMARY CARDS */}
      <div className="grid grid-cols-3 gap-4 mb-6">

        <div className="bg-gray-100 p-4 rounded shadow">
          <p className="text-sm">Total Investment</p>
          <h2 className="text-xl font-bold">₹ {totalInvestment.toFixed(2)}</h2>
        </div>

        <div className="bg-gray-100 p-4 rounded shadow">
          <p className="text-sm">Present Value</p>
          <h2 className="text-xl font-bold">₹ {totalPresentValue.toFixed(2)}</h2>
        </div>

        <div className="bg-gray-100 p-4 rounded shadow">
          <p className="text-sm">Total Gain/Loss</p>
          <h2
            className={`text-xl font-bold ${
              totalGainLoss > 0 ? "text-green-600" : "text-red-600"
            }`}
          >
            ₹ {totalGainLoss.toFixed(2)}
          </h2>
        </div>

      </div>

      {/* ✅ TABLE */}
      <table className="w-full text-sm border border-black bg-black text-white">

  <thead>
    <tr className="border-b border-gray-700">
      <th>Particulars</th>
      <th>Purchase Price</th>
      <th>Qty</th>
      <th>Investment</th>
      <th>Portfolio %</th>
      <th>NSE/BSE</th>
      <th>CMP</th>
      <th>Present Value</th>
      <th>Gain/Loss</th>
      <th>P/E</th>
    </tr>
  </thead>

  <tbody>
    {Object.entries(
      portfolio.reduce((acc: any, stock) => {
        if (!acc[stock.sector]) acc[stock.sector] = [];
        acc[stock.sector].push(stock);
        return acc;
      }, {})
    ).map(([sector, stocks]: any) => {
      let sectorInvestment = 0;
      let sectorPresent = 0;

      return (
        <React.Fragment key={sector} >

          {/* ✅ Sector Heading */}
          <tr className="border-b border-gray-200 font-bold">
            <td colSpan={10} className="text-left p-2">
              {sector}
            </td>
          </tr>

          {stocks.map((p: any, i: number) => {
            const live = liveData.find((l) =>
              l.symbol.includes(p.stock)
            );

            const investment = p.purchasePrice * p.qty;
            const portfolioPercent = (
              (investment / totalInvestment) *
              100
            ).toFixed(2);

            const cmp = live?.cmp || 0;
            const presentValue = cmp * p.qty;
            const gainLoss = presentValue - investment;

            sectorInvestment += investment;
            sectorPresent += presentValue;

            return (
              <tr key={`${sector}-${i}`} className="border-b border-gray-800 text-center">
                <td>{p.stock}</td>
                <td>{p.purchasePrice}</td>
                <td>{p.qty}</td>
                <td>{investment}</td>
                <td>{portfolioPercent}%</td>
                <td>{p.exchange}</td>
                <td>{cmp ? cmp : "-"}</td>
                <td>{presentValue.toFixed(2)}</td>
                <td>{gainLoss.toFixed(2)}</td>
                <td>{live?.pe ?? "-"}</td>
              </tr>
            );
          })}

          {/* ✅ Sector Total */}
          <tr className="border-t border-gray-600 font-semibold">
            <td colSpan={3}>Sector Total</td>
            <td>{sectorInvestment.toFixed(2)}</td>
            <td>-</td>
            <td>-</td>
            <td>-</td>
            <td>{sectorPresent.toFixed(2)}</td>
            <td>{(sectorPresent - sectorInvestment).toFixed(2)}</td>
            <td>-</td>
          </tr>

        </React.Fragment>
      );
    })}
  </tbody>

</table>
    </div>
  );
}