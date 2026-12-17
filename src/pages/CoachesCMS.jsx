import { useState, useEffect } from 'react';
import axios from 'axios';
import { Trash2, Plus, Edit3, Upload, User, Star } from 'lucide-react';

export default function CoachesCMS() {
  const [coaches, setCoaches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingCoach, setEditingCoach] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [uploadingId, setUploadingId] = useState(null);

  // Form states
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [sessionsCompleted, setSessionsCompleted] = useState('');
  const [rating, setRating] = useState(5.0);

  useEffect(() => {
    fetchCoaches();
  }, []);

  const fetchCoaches = async () => {
    try {
      const response = await axios.get(`${window.API_BASE_URL}/api/admin/coaches`);
      setCoaches(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching coaches:', error);
      setLoading(false);
    }
  };

  const handleCreateCoach = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${window.API_BASE_URL}/api/admin/coaches`, {
        name,
        category,
        sessionsCompleted,
        rating: Number(rating)
      });
      setName('');
      setCategory('');
      setSessionsCompleted('');
      setRating(5.0);
      setShowAddForm(false);
      fetchCoaches();
    } catch (error) {
      console.error('Error creating coach:', error);
    }
  };

  const handleUpdateCoach = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${window.API_BASE_URL}/api/admin/coaches/${editingCoach._id}`, {
        name: editingCoach.name,
        category: editingCoach.category,
        sessionsCompleted: editingCoach.sessionsCompleted,
        rating: Number(editingCoach.rating)
      });
      setEditingCoach(null);
      fetchCoaches();
    } catch (error) {
      console.error('Error updating coach:', error);
    }
  };

  const handleDeleteCoach = async (id) => {
    if (!window.confirm('Delete this coach?')) return;
    try {
      await axios.delete(`${window.API_BASE_URL}/api/admin/coaches/${id}`);
      fetchCoaches();
    } catch (error) {
      console.error('Error deleting coach:', error);
    }
  };

  const getImageUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${window.API_BASE_URL}${url}`;
  };

  const handleImageUpload = async (coachId, file) => {
    if (!file) return;
    setUploadingId(coachId);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const uploadRes = await axios.post(`${window.API_BASE_URL}/api/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      const imageUrl = uploadRes.data.imageUrl;

      await axios.put(`${window.API_BASE_URL}/api/admin/coaches/${coachId}`, {
        imageUrl
      });

      fetchCoaches();
    } catch (error) {
      console.error('Upload failed', error);
      alert('Upload failed. Check console.');
    } finally {
      setUploadingId(null);
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-2xl font-bold text-textMain mb-1">Coaches CMS</h1>
          <p className="text-textMuted text-sm">Manage the top rated coaches list shown on the App's Homepage.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-primary hover:bg-primaryHover text-[#09090B] font-semibold px-4 py-2.5 rounded-xl transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Coach
        </button>
      </div>

      {showAddForm && (
        <div className="glass rounded-2xl p-6 border border-borderLine/50 mb-8 max-w-xl">
          <h2 className="text-lg font-semibold mb-4 text-textMain">Add New Coach</h2>
          <form onSubmit={handleCreateCoach} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-textMuted mb-1">Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Arun Kumar" className="w-full bg-surfaceLight/50 border border-borderLine text-textMain text-sm rounded-xl py-2.5 px-4 focus:outline-none focus:border-primary/50" />
            </div>
            <div>
              <label className="block text-xs text-textMuted mb-1">Category / Specialty</label>
              <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} required placeholder="e.g. Strength Coach" className="w-full bg-surfaceLight/50 border border-borderLine text-textMain text-sm rounded-xl py-2.5 px-4 focus:outline-none focus:border-primary/50" />
            </div>
            <div>
              <label className="block text-xs text-textMuted mb-1">Sessions Completed</label>
              <input type="text" value={sessionsCompleted} onChange={(e) => setSessionsCompleted(e.target.value)} required placeholder="e.g. 250+ Sessions" className="w-full bg-surfaceLight/50 border border-borderLine text-textMain text-sm rounded-xl py-2.5 px-4 focus:outline-none focus:border-primary/50" />
            </div>
            <div>
              <label className="block text-xs text-textMuted mb-1">Rating</label>
              <input type="number" step="0.1" min="1" max="5" value={rating} onChange={(e) => setRating(e.target.value)} required className="w-full bg-surfaceLight/50 border border-borderLine text-textMain text-sm rounded-xl py-2.5 px-4 focus:outline-none focus:border-primary/50" />
            </div>
            <div className="md:col-span-2 flex justify-end gap-3 mt-2">
              <button type="button" onClick={() => setShowAddForm(false)} className="px-4 py-2 border border-borderLine rounded-xl text-sm text-textMuted hover:text-textMain transition-colors">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-primary text-[#09090B] font-semibold rounded-xl text-sm hover:bg-primaryHover transition-all">Save Coach</button>
            </div>
          </form>
        </div>
      )}

      {editingCoach && (
        <div className="glass rounded-2xl p-6 border border-borderLine/50 mb-8 max-w-xl">
          <h2 className="text-lg font-semibold mb-4 text-textMain">Edit Coach</h2>
          <form onSubmit={handleUpdateCoach} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-textMuted mb-1">Name</label>
              <input type="text" value={editingCoach.name} onChange={(e) => setEditingCoach({ ...editingCoach, name: e.target.value })} required className="w-full bg-surfaceLight/50 border border-borderLine text-textMain text-sm rounded-xl py-2.5 px-4 focus:outline-none focus:border-primary/50" />
            </div>
            <div>
              <label className="block text-xs text-textMuted mb-1">Category / Specialty</label>
              <input type="text" value={editingCoach.category} onChange={(e) => setEditingCoach({ ...editingCoach, category: e.target.value })} required className="w-full bg-surfaceLight/50 border border-borderLine text-textMain text-sm rounded-xl py-2.5 px-4 focus:outline-none focus:border-primary/50" />
            </div>
            <div>
              <label className="block text-xs text-textMuted mb-1">Sessions Completed</label>
              <input type="text" value={editingCoach.sessionsCompleted} onChange={(e) => setEditingCoach({ ...editingCoach, sessionsCompleted: e.target.value })} required className="w-full bg-surfaceLight/50 border border-borderLine text-textMain text-sm rounded-xl py-2.5 px-4 focus:outline-none focus:border-primary/50" />
            </div>
            <div>
              <label className="block text-xs text-textMuted mb-1">Rating</label>
              <input type="number" step="0.1" min="1" max="5" value={editingCoach.rating} onChange={(e) => setEditingCoach({ ...editingCoach, rating: e.target.value })} required className="w-full bg-surfaceLight/50 border border-borderLine text-textMain text-sm rounded-xl py-2.5 px-4 focus:outline-none focus:border-primary/50" />
            </div>
            <div className="md:col-span-2 flex justify-end gap-3 mt-2">
              <button type="button" onClick={() => setEditingCoach(null)} className="px-4 py-2 border border-borderLine rounded-xl text-sm text-textMuted hover:text-textMain transition-colors">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-primary text-[#09090B] font-semibold rounded-xl text-sm hover:bg-primaryHover transition-all">Save Changes</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <p className="text-textMuted">Loading coaches...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {coaches.map((coach) => (
            <div key={coach._id} className="glass rounded-2xl overflow-hidden border border-borderLine/50 flex flex-col">
              <div className="relative aspect-square bg-surfaceLight/50 flex items-center justify-center border-b border-borderLine/50 overflow-hidden">
                {coach.imageUrl ? (
                  <img src={getImageUrl(coach.imageUrl)} alt={coach.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-surfaceLight/50 text-textMuted">
                    <User className="w-16 h-16 opacity-30" />
                    <span className="text-xs mt-2 opacity-50">No Image Uploaded</span>
                  </div>
                )}
                
                {/* Rating Badge */}
                <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md border border-white/10 px-2 py-0.5 rounded-lg flex items-center gap-1 text-xs font-semibold text-yellow-400">
                  <Star className="w-3 h-3 fill-yellow-400" />
                  {Number(coach.rating).toFixed(1)}
                </div>

                {/* Upload Image Overlay */}
                <label className="absolute inset-0 bg-black/60 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer text-white text-xs font-semibold gap-2">
                  <Upload className="w-4 h-4" />
                  {uploadingId === coach._id ? 'Uploading...' : 'Upload Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload(coach._id, e.target.files[0])}
                    disabled={uploadingId !== null}
                  />
                </label>
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <div className="mb-2">
                  <h3 className="font-bold text-textMain text-lg leading-tight">{coach.name}</h3>
                  <p className="text-primary text-xs font-medium mt-0.5">{coach.category}</p>
                </div>

                <div className="text-xs text-textMuted mt-1 mb-6 flex-1">
                  <p className="flex items-center gap-1.5">
                    <span>📅</span> {coach.sessionsCompleted}
                  </p>
                </div>

                <div className="flex gap-2 border-t border-borderLine/50 pt-4">
                  <button 
                    onClick={() => setEditingCoach(coach)}
                    className="flex-1 py-2 bg-surfaceLight border border-borderLine rounded-xl text-xs font-semibold text-textMain hover:bg-surfaceLight/80 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button 
                    onClick={() => handleDeleteCoach(coach._id)}
                    className="p-2 border border-borderLine rounded-xl text-textMuted hover:text-red-400 hover:border-red-500/30 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
