import React, { useState, useEffect } from "react";
import {
  MessageCircle,
  RefreshCw,
  FileText,
  Calendar,
  Trash2,
  Search,
  User,
} from "lucide-react";
import axios from "axios";

interface LogEntry {
  targetChatId: string;
  messageType?: string;
  timestamp: string;
  userId: string;
  type: string;
  id: string;
  userInfo?: {
    firstName?: string;
    lastName?: string;
    username?: string;
  };
}

interface LogsData {
  totalPages: number;
  logs: LogEntry[];
  total: number;
  limit: number;
  page: number;
}

const Logs: React.FC = () => {
  const [logsData, setLogsData] = useState<LogsData | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [pageSize, setPageSize] = useState(50);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchLogs();
  }, [currentPage, pageSize]);

  const fetchLogs = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(
        `/api/logs?page=${currentPage}&limit=${pageSize}`
      );
      setLogsData(response.data.data);
    } catch (err) {
      setError("Failed to load logs");
      console.error("Logs error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearLogs = async () => {
    if (
      window.confirm(
        "Are you sure you want to clear all logs? This action cannot be undone."
      )
    ) {
      try {
        await axios.delete("/api/logs");
        fetchLogs();
      } catch (err) {
        setError("Failed to clear logs");
        console.error("Clear logs error:", err);
      }
    }
  };

  const getMessageTypeIcon = (type: string) => {
    switch (type) {
      case "text":
        return "💬";
      case "photo":
        return "📷";
      case "video":
        return "🎥";
      case "audio":
        return "🎵";
      case "voice":
        return "🎤";
      case "document":
        return "📄";
      case "sticker":
        return "😀";
      case "animation":
        return "🎬";
      case "contact":
        return "👤";
      case "location":
        return "📍";
      default:
        return "📝";
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "message_forwarded":
        return "text-green-600 bg-green-100";
      case "message_edited":
        return "text-yellow-600 bg-yellow-100";
      case "callback_query":
        return "text-blue-600 bg-blue-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const filteredLogs =
    logsData?.logs.filter(
      (log) =>
        log.userId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.targetChatId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (log.userInfo?.username &&
          log.userInfo.username
            .toLowerCase()
            .includes(searchTerm.toLowerCase())) ||
        (log.userInfo?.firstName &&
          log.userInfo.firstName
            .toLowerCase()
            .includes(searchTerm.toLowerCase()))
    ) || [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Message Logs</h1>
            <p className="mt-2 text-sm text-gray-600">
              View history of forwarded messages and bot activities
            </p>
          </div>
          <div className="flex space-x-3">
            <button
              className="btn-secondary flex items-center"
              onClick={fetchLogs}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </button>
            <button
              className="btn-danger flex items-center"
              onClick={handleClearLogs}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Clear Logs
            </button>
          </div>
        </div>
      </div>
      {error && (
        <div className="rounded-md bg-red-50 p-4 mb-6">
          <div className="text-sm text-red-700">{error}</div>
        </div>
      )}
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search logs..."
            className="input pl-10"
            value={searchTerm}
            type="text"
          />
        </div>
        <div className="flex items-center space-x-4">
          <select
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="input w-24"
            value={pageSize}
          >
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>
      </div>
      <div className="card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Target Chat
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Message Type
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                      {formatTimestamp(log.timestamp)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getTypeColor(
                        log.type
                      )}`}
                    >
                      {log.type.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <User className="h-4 w-4 text-gray-400 mr-2" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {log.userId}
                        </div>
                        {log.userInfo && (
                          <div className="text-sm text-gray-500">
                            {log.userInfo.firstName} {log.userInfo.lastName}
                            {log.userInfo.username &&
                              ` (@${log.userInfo.username})`}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <MessageCircle className="h-4 w-4 text-gray-400 mr-2" />
                      <span className="text-sm text-gray-900">
                        {log.targetChatId}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {log.messageType && (
                      <div className="flex items-center">
                        <span className="text-lg mr-2">
                          {getMessageTypeIcon(log.messageType)}
                        </span>
                        <span className="text-sm text-gray-900 capitalize">
                          {log.messageType}
                        </span>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredLogs.length === 0 && (
          <div className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              No logs found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm
                ? "Try adjusting your search terms."
                : "No message forwarding activity yet."}
            </p>
          </div>
        )}
      </div>
      {logsData && logsData.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Showing {(currentPage - 1) * pageSize + 1} to{" "}
            {Math.min(currentPage * pageSize, logsData.total)} of{" "}
            {logsData.total} results
          </div>
          <div className="flex space-x-2">
            <button
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Previous
            </button>
            <span className="px-3 py-2 text-sm text-gray-700">
              Page {currentPage} of {logsData.totalPages}
            </span>
            <button
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === logsData.totalPages}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Logs;
