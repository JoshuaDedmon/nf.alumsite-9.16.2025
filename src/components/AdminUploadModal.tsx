import React, { useState, useCallback } from 'react';
import { X, Upload, UserPlus, Download, AlertCircle, Info } from 'lucide-react';
import { User } from '../types/database.types';
import { supabase } from '../services/supabase';

interface AdminUploadModalProps {
  onClose: () => void;
  onUsersUpdate: () => void;
}

interface PreviewUser {
  name: string;
  email: string;
  cohort: string;
  city: string;
  state: string;
  role: string;
  company: string;
  linkedin: string;
  major: string;
  is_international: boolean;
  visible: boolean;
}

const generateUsername = (name: string): string => {
  return name
    ?.toLowerCase()
    .replace(/[^a-z]/g, '') // Remove all non-letter characters
    .trim() || '';
};

const AdminUploadModal: React.FC<AdminUploadModalProps> = ({ onClose, onUsersUpdate }) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'add'>('upload');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [previewUsers, setPreviewUsers] = useState<PreviewUser[]>([]);
  const [csvData, setCsvData] = useState<PreviewUser[]>([]);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    cohort: '',
    city: '',
    state: '',
    role: '',
    company: '',
    linkedin: '',
    major: '',
    visible: true,
    is_international: false,
    admin: false
  });

  const downloadTemplate = () => {
    const headers = ['name', 'email', 'cohort', 'city', 'state', 'role', 'company', 'linkedin', 'major', 'is_international', 'visible'];
    const csv = [
      headers.join(','),
      'John Doe,johndoe@example.com,2026,Dallas-Fort Worth,TX,Private Banking Analyst,JPMorgan Chase,https://linkedin.com/in/johndoe,Finance,false,true'
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'users_template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setMessage(null);
    setPreviewUsers([]);
    setCsvData([]);

    try {
      const text = await file.text();
      const rows = text.split('\n').map(row => row.split(','));
      const headers = rows[0].map(h => h.trim().toLowerCase());
      
      const users = rows.slice(1)
        .filter(row => row.some(cell => cell.trim())) // Skip empty rows
        .map(row => {
          const user: any = {};
          headers.forEach((header, index) => {
            if (header === 'is_international' || header === 'visible') {
              user[header] = row[index]?.trim().toLowerCase() === 'true';
            } else {
              user[header] = row[index]?.trim() || '';
            }
          });
          return user;
        });

      setCsvData(users);
      setPreviewUsers(users.slice(0, 5));
      setMessage({ 
        type: 'success', 
        text: `Preview showing ${Math.min(5, users.length)} of ${users.length} users` 
      });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmUpload = async () => {
    if (!csvData.length) return;

    setLoading(true);
    setMessage(null);

    try {
      const usersWithUsernames = csvData.map(user => ({
        ...user,
        username: generateUsername(user.name)
      }));

      const { error } = await supabase.from('users').insert(usersWithUsernames);
      
      if (error) throw error;
      
      setMessage({ 
        type: 'success', 
        text: `Successfully uploaded ${usersWithUsernames.length} users` 
      });
      onUsersUpdate();
      
      // Clear preview and data after successful upload
      setPreviewUsers([]);
      setCsvData([]);

      // Show success message for 3 seconds before closing
      setTimeout(() => {
        onClose();
      }, 5000);
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      if (!newUser.name || !newUser.cohort) {
        throw new Error('Name and cohort are required');
      }

      const userWithUsername = {
        ...newUser,
        username: generateUsername(newUser.name)
      };

      const { error } = await supabase.from('users').insert([userWithUsername]);
      
      if (error) throw error;
      
      setMessage({ type: 'success', text: 'User added successfully' });
      setNewUser({
        name: '',
        email: '',
        cohort: '',
        city: '',
        state: '',
        role: '',
        company: '',
        linkedin: '',
        major: '',
        visible: true,
        is_international: false,
        admin: false
      });
      onUsersUpdate();
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-[1002] px-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <div className="flex space-x-4">
            <button
              onClick={() => {
                setActiveTab('upload');
                setPreviewUsers([]);
                setCsvData([]);
                setMessage(null);
              }}
              className={`px-4 py-2 rounded-md ${
                activeTab === 'upload'
                  ? 'bg-purple-100 text-purple-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Upload className="h-5 w-5 inline-block mr-2" />
              Bulk Upload
            </button>
            <button
              onClick={() => {
                setActiveTab('add');
                setPreviewUsers([]);
                setCsvData([]);
                setMessage(null);
              }}
              className={`px-4 py-2 rounded-md ${
                activeTab === 'add'
                  ? 'bg-purple-100 text-purple-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <UserPlus className="h-5 w-5 inline-block mr-2" />
              Add User
            </button>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {message && (
          <div className={`mx-6 mt-4 p-4 rounded-md ${
            message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
          } flex items-center`}>
            {message.type === 'error' ? (
              <AlertCircle className="h-5 w-5 mr-2" />
            ) : (
              <Info className="h-5 w-5 mr-2" />
            )}
            {message.text}
          </div>
        )}

        <div className="p-6">
          {activeTab === 'upload' ? (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium text-gray-900">Upload Users CSV</h3>
                <button
                  onClick={downloadTemplate}
                  className="flex items-center text-sm text-purple-600 hover:text-purple-700"
                >
                  <Download className="h-4 w-4 mr-1" />
                  Download Template
                </button>
              </div>
              
              {previewUsers.length > 0 ? (
                <div className="space-y-4">
                  <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                    <div className="flex">
                      <AlertCircle className="h-5 w-5 text-yellow-400 mr-2" />
                      <p className="text-sm text-yellow-700">
                        Please review the data below before confirming the upload.
                      </p>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cohort</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Company</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Major</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {previewUsers.map((user, index) => (
                          <tr key={index}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.email}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.cohort}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {user.city && user.state ? `${user.city}, ${user.state}` : ''}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.role}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.company}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.major}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {user.is_international ? 'International' : 'Domestic'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex justify-end space-x-3">
                    <button
                      onClick={() => {
                        setPreviewUsers([]);
                        setCsvData([]);
                        setMessage(null);
                      }}
                      className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleConfirmUpload}
                      disabled={loading}
                      className="px-4 py-2 border border-transparent rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 disabled:opacity-50"
                    >
                      {loading ? 'Uploading...' : 'Confirm Upload'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="file-upload"
                    disabled={loading}
                  />
                  <label
                    htmlFor="file-upload"
                    className="cursor-pointer inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700"
                  >
                    {loading ? 'Processing...' : 'Choose CSV File'}
                  </label>
                  <p className="mt-2 text-sm text-gray-500">
                    Upload a CSV file with user information
                  </p>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleAddUser} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name *</label>
                  <input
                    type="text"
                    value={newUser.name}
                    onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm text-gray-900"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Cohort *</label>
                  <input
                    type="text"
                    value={newUser.cohort}
                    onChange={(e) => setNewUser({ ...newUser, cohort: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm text-gray-900"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <input
                    type="email"
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Major</label>
                  <input
                    type="text"
                    value={newUser.major}
                    onChange={(e) => setNewUser({ ...newUser, major: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">City</label>
                  <input
                    type="text"
                    value={newUser.city}
                    onChange={(e) => setNewUser({ ...newUser, city: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    {newUser.is_international ? 'Country' : 'State'}
                  </label>
                  <input
                    type="text"
                    value={newUser.state}
                    onChange={(e) => setNewUser({ ...newUser, state: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm text-gray-900"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={newUser.is_international}
                      onChange={(e) => setNewUser({ ...newUser, is_international: e.target.checked })}
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-700">International Location</span>
                  </label>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Role</label>
                  <input
                    type="text"
                    value={newUser.role}
                    onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Company</label>
                  <input
                    type="text"
                    value={newUser.company}
                    onChange={(e) => setNewUser({ ...newUser, company: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm text-gray-900"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">LinkedIn URL</label>
                  <input
                    type="url"
                    value={newUser.linkedin}
                    onChange={(e) => setNewUser({ ...newUser, linkedin: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm text-gray-900"
                    placeholder="https://www.linkedin.com/in/username"
                  />
                </div>
                <div className="md:col-span-2 flex items-center space-x-6">
                  <div className="flex items-center group relative">
                    <input
                      type="checkbox"
                      checked={newUser.visible}
                      onChange={(e) => setNewUser({ ...newUser, visible: e.target.checked })}
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-700">Visible</span>
                    <div className="hidden group-hover:block absolute left-0 bottom-6 bg-gray-800 text-white text-xs rounded py-1 px-2 w-48">
                      Visible profiles can be seen and searched for by all users.
                    </div>
                  </div>
                  <div className="flex items-center group relative">
                    <input
                      type="checkbox"
                      checked={newUser.admin}
                      onChange={(e) => setNewUser({ ...newUser, admin: e.target.checked })}
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-700">Admin</span>
                    <div className="hidden group-hover:block absolute left-0 bottom-6 bg-gray-800 text-white text-xs rounded py-1 px-2 w-48">
                      Admins can add, edit, and delete profiles.
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 disabled:opacity-50"
                >
                  {loading ? 'Adding...' : 'Add User'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminUploadModal;