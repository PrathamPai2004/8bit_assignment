import { NextResponse } from "next/server";

export async function GET() {
  const API_KEY = "W4P0SK7H82N4NP38";

	const symbols = [
	"TCS.BSE",
	"INFY.BSE",
	"HDFCBANK.BSE",
	"ICICIBANK.BSE",
	"RELIANCE.BSE",
	"SBIN.BSE",
	"TATAMOTORS.BSE",
	"ITC.BSE"
	]; // Alpha works better with BSE

  const results = await Promise.all(
    symbols.map(async (symbol) => {
      try {
        const res = await fetch(
          `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${API_KEY}`
        );

        const data = await res.json();

        const quote = data["Global Quote"];

        return {
          symbol,
          cmp: quote?.["05. price"] ?? null,
          pe: null, // Alpha free doesn’t give PE
        };
      } catch {
        return { symbol, cmp: null, pe: null };
      }
    })
  );

  return NextResponse.json(results);
}