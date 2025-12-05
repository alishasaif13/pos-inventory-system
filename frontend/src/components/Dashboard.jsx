import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function Dashboard() {
  const cards = [
    {
      title: "System Overview",
      description: "Quick stats and info",
      color: "bg-[#1E3A8A]",
      icon: "📊",
    },
    {
      title: "Recent Purchases",
      description: "Latest purchase records",
      color: "bg-[#047857]",
      icon: "🛒",
    },
    {
      title: "Users & Roles",
      description: "Manage users and roles",
      color: "bg-[#B45309]",
      icon: "👥",
    },
  ];

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar />
        <div className="p-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">Dashboard</h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {cards.map((card) => (
              <div
                key={card.title}
                className="bg-white rounded-lg shadow hover:shadow-xl transition p-5 flex items-center space-x-4"
              >
                <div
                  className={`flex items-center justify-center w-12 h-12 rounded-full text-white text-xl ${card.color}`}
                >
                  {card.icon}
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-700">{card.title}</h2>
                  <p className="mt-1 text-gray-500 text-sm">{card.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
