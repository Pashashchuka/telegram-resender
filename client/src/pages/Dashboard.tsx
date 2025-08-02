import React, { useState, useEffect } from "react";
import { Users, FileText, Bot, Activity } from "lucide-react";
import axios from "axios";

interface DashboardStats {
  mappingsCount: number;
  logsCount: number;
  botStatus: string;
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setIsLoading(true);
        const [mappingsRes, logsRes, botRes] = await Promise.all([
          axios.get("/api/mappings"),
          axios.get("/api/logs?limit=1"),
          axios.get("/api/bot/info"),
        ]);

        setStats({
          mappingsCount: mappingsRes.data.count || 0,
          logsCount: logsRes.data.data.total || 0,
          botStatus: botRes.data.data.status || "unknown",
        });
      } catch (err) {
        setError("Failed to load dashboard data");
        console.error("Dashboard error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-md bg-red-50 p-4">
        <div className="text-sm text-red-700">{error}</div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-sm text-gray-600">
          Overview of your Telegram Resender bot
        </p>
      </div>

      {stats && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Users className="h-8 w-8 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">
                  Active Mappings
                </p>
                <p className="text-2xl font-semibold text-gray-900">
                  {stats.mappingsCount}
                </p>
              </div>
            </div>
          </div>
          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <FileText className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Logs</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {stats.logsCount}
                </p>
              </div>
            </div>
          </div>
          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Bot className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Bot Status</p>
                <p className="text-2xl font-semibold text-gray-900 capitalize">
                  {stats.botStatus}
                </p>
              </div>
            </div>
          </div>
          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Activity className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">
                  System Status
                </p>
                <p className="text-2xl font-semibold text-gray-900">Online</p>
              </div>
            </div>
          </div>
        </div>
      )}
      <div className="mt-8">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="card hover:shadow-md transition-shadow cursor-pointer">
            <div className="flex items-center">
              <Users className="h-6 w-6 text-primary-600 mr-3" />
              <div>
                <h3 className="text-sm font-medium text-gray-900">
                  Manage Mappings
                </h3>
                <p className="text-xs text-gray-500">
                  Add or edit user-chat mappings
                </p>
              </div>
            </div>
          </div>
          <div className="card hover:shadow-md transition-shadow cursor-pointer">
            <div className="flex items-center">
              <FileText className="h-6 w-6 text-green-600 mr-3" />
              <div>
                <h3 className="text-sm font-medium text-gray-900">View Logs</h3>
                <p className="text-xs text-gray-500">
                  Check message forwarding history
                </p>
              </div>
            </div>
          </div>
          <div className="card hover:shadow-md transition-shadow cursor-pointer">
            <div className="flex items-center">
              <Bot className="h-6 w-6 text-blue-600 mr-3" />
              <div>
                <h3 className="text-sm font-medium text-gray-900">Bot Info</h3>
                <p className="text-xs text-gray-500">View bot configuration</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
