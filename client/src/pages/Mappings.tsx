import React, { useState, useEffect } from "react";
import { Plus, Edit, Trash2, Search, User, MessageCircle } from "lucide-react";
import axios from "axios";

interface Mapping {
  userId: string;
  chatId: string;
}

const Mappings: React.FC = () => {
  const [editingMapping, setEditingMapping] = useState<Mapping | null>(null);
  const [formData, setFormData] = useState({ userId: "", chatId: "" });
  const [mappings, setMappings] = useState<Mapping[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMappings();
  }, []);

  const fetchMappings = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get("/api/mappings");
      const mappingsData = response.data.data;
      const mappingsArray = Object.entries(mappingsData).map(
        ([userId, chatId]) => ({
          userId,
          chatId: chatId as string,
        })
      );
      setMappings(mappingsArray);
    } catch (err) {
      setError("Failed to load mappings");
      console.error("Mappings error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingMapping) {
        await axios.put(`/api/mappings/${formData.userId}`, {
          chatId: formData.chatId,
        });
      } else {
        await axios.post("/api/mappings", formData);
      }

      setShowModal(false);
      setEditingMapping(null);
      setFormData({ userId: "", chatId: "" });
      fetchMappings();
    } catch (err) {
      setError("Failed to save mapping");
      console.error("Save mapping error:", err);
    }
  };

  const handleEdit = (mapping: Mapping) => {
    setEditingMapping(mapping);
    setFormData({ userId: mapping.userId, chatId: mapping.chatId });
    setShowModal(true);
  };

  const handleDelete = async (userId: string) => {
    if (window.confirm("Are you sure you want to delete this mapping?")) {
      try {
        await axios.delete(`/api/mappings/${userId}`);
        fetchMappings();
      } catch (err) {
        setError("Failed to delete mapping");
        console.error("Delete mapping error:", err);
      }
    }
  };

  const filteredMappings = mappings.filter(
    (mapping) =>
      mapping.userId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mapping.chatId.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
            <h1 className="text-2xl font-bold text-gray-900">User Mappings</h1>
            <p className="mt-2 text-sm text-gray-600">
              Manage user ID to chat ID mappings for message forwarding
            </p>
          </div>
          <button
            className="btn-primary flex items-center"
            onClick={() => setShowModal(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Mapping
          </button>
        </div>
      </div>
      {error && (
        <div className="rounded-md bg-red-50 p-4 mb-6">
          <div className="text-sm text-red-700">{error}</div>
        </div>
      )}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search mappings..."
            className="input pl-10"
            value={searchTerm}
            type="text"
          />
        </div>
      </div>
      <div className="card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Chat ID
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredMappings.map((mapping) => (
                <tr key={mapping.userId} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <User className="h-4 w-4 text-gray-400 mr-2" />
                      <span className="text-sm font-medium text-gray-900">
                        {mapping.userId}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <MessageCircle className="h-4 w-4 text-gray-400 mr-2" />
                      <span className="text-sm text-gray-900">
                        {mapping.chatId}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      className="text-primary-600 hover:text-primary-900 mr-4"
                      onClick={() => handleEdit(mapping)}
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(mapping.userId)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredMappings.length === 0 && (
          <div className="text-center py-12">
            <MessageCircle className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              No mappings found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm
                ? "Try adjusting your search terms."
                : "Get started by creating a new mapping."}
            </p>
          </div>
        )}
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {editingMapping ? "Edit Mapping" : "Add New Mapping"}
              </h3>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    User ID
                  </label>
                  <input
                    disabled={!!editingMapping}
                    placeholder="Enter user ID"
                    value={formData.userId}
                    className="input"
                    type="text"
                    required
                    onChange={(e) =>
                      setFormData({ ...formData, userId: e.target.value })
                    }
                  />
                </div>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Chat ID
                  </label>
                  <input
                    placeholder="Enter chat ID"
                    value={formData.chatId}
                    className="input"
                    type="text"
                    required
                    onChange={(e) =>
                      setFormData({ ...formData, chatId: e.target.value })
                    }
                  />
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    className="btn-secondary"
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEditingMapping(null);
                      setFormData({ userId: "", chatId: "" });
                    }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    {editingMapping ? "Update" : "Create"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Mappings;
