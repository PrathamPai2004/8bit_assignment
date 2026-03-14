import PortfolioTable from "@/components/PortfolioTable";

export default function Home() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold">Portfolio Dashboard</h1>
      <PortfolioTable />
    </div>
  );
}