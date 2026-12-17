import React, { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'https://mrcoachclientbackend-production.up.railway.app/api';

const authHeaders = () => {
  const token = localStorage.getItem('adminToken') || localStorage.getItem('token') || '';
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export default function CommunityChallengesCMS() {
  const [tab, setTab] = useState('challenges');
  const [challenges, setChallenges] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('walking');
  const [targetValue, setTargetValue] = useState(10);
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [chRes, lbRes] = await Promise.all([
        fetch(`${API_BASE}/rewards/admin/challenges`, { headers: authHeaders() }),
        fetch(`${API_BASE}/rewards/challenges/leaderboard`, { headers: authHeaders() }),
      ]);
      const chJson = await chRes.json();
      const lbJson = await lbRes.json();
      setChallenges(Array.isArray(chJson.data) ? chJson.data : []);
      setLeaderboard(Array.isArray(lbJson.data) ? lbJson.data : []);
    } catch (err) {
      setError('Failed to load community challenges data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/rewards/admin/challenges`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          category,
          targetValue: Number(targetValue),
          isActive: true,
        }),
      });
      if (res.ok) {
        setTitle('');
        setDescription('');
        await loadData();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    await fetch(`${API_BASE}/rewards/admin/challenges/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    await loadData();
  };

  return (
    <div style={{ padding: '24px', maxWidth: 1100 }}>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 6 }}>Community Challenges</h1>
      <p style={{ color: '#64748b', marginBottom: 20 }}>
        Publish community challenges for the customer app and track the completion leaderboard.
      </p>

      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        <button
          onClick={() => setTab('challenges')}
          style={{
            padding: '10px 18px',
            borderRadius: 10,
            border: 'none',
            cursor: 'pointer',
            fontWeight: 700,
            background: tab === 'challenges' ? '#1a1c21' : '#e2e8f0',
            color: tab === 'challenges' ? '#fff' : '#1e293b',
          }}
        >
          Challenges ({challenges.length})
        </button>
        <button
          onClick={() => setTab('leaderboard')}
          style={{
            padding: '10px 18px',
            borderRadius: 10,
            border: 'none',
            cursor: 'pointer',
            fontWeight: 700,
            background: tab === 'leaderboard' ? '#1a1c21' : '#e2e8f0',
            color: tab === 'leaderboard' ? '#fff' : '#1e293b',
          }}
        >
          Leaderboard ({leaderboard.length})
        </button>
      </div>

      {error && <div style={{ color: '#dc2626', marginBottom: 12 }}>{error}</div>}

      {tab === 'challenges' ? (
        <div>
          <form
            onSubmit={handleCreate}
            style={{
              background: '#fff',
              padding: 20,
              borderRadius: 14,
              border: '1px solid #e2e8f0',
              marginBottom: 24,
              display: 'grid',
              gap: 14,
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              alignItems: 'end',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>
                Challenge Title *
              </label>
              <input
                placeholder="e.g. 10km Weekend Walk"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                style={{ padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>
                Description
              </label>
              <input
                placeholder="Short description for members"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                style={{ padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>
                Activity Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{ padding: 10, borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff' }}
              >
                <option value="walking">Walking (km)</option>
                <option value="jogging">Jogging (km)</option>
                <option value="cycling">Cycling (km)</option>
                <option value="swimming">Swimming (laps)</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>
                Target ({category === 'swimming' ? 'laps' : 'km'})
              </label>
              <input
                type="number"
                min="1"
                placeholder="e.g. 10"
                value={targetValue}
                onChange={(e) => setTargetValue(e.target.value)}
                style={{ padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              style={{
                padding: '11px 16px',
                borderRadius: 8,
                border: 'none',
                background: '#f5b921',
                color: '#15171c',
                fontWeight: 800,
                cursor: 'pointer',
                height: 40,
              }}
            >
              {submitting ? 'Publishing...' : '+ Publish Challenge'}
            </button>
          </form>

          {loading ? (
            <p>Loading...</p>
          ) : (
            <div style={{ display: 'grid', gap: 12 }}>
              {challenges.map((c) => (
                <div
                  key={c._id}
                  style={{
                    background: '#fff',
                    padding: 16,
                    borderRadius: 12,
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 16 }}>{c.title}</div>
                    <div style={{ color: '#64748b', fontSize: 13 }}>
                      {c.category} • Target: {c.targetValue}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(c._id)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 8,
                      border: '1px solid #fecaca',
                      background: '#fef2f2',
                      color: '#dc2626',
                      cursor: 'pointer',
                      fontWeight: 600,
                    }}
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <tr>
                <th style={{ padding: 14 }}>Rank</th>
                <th style={{ padding: 14 }}>Customer</th>
                <th style={{ padding: 14 }}>Email</th>
                <th style={{ padding: 14 }}>Completed Challenges</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ padding: 20, textAlign: 'center', color: '#64748b' }}>
                    No completed challenges yet.
                  </td>
                </tr>
              ) : (
                leaderboard.map((row) => (
                  <tr key={row.userId} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: 14, fontWeight: 800 }}>#{row.rank}</td>
                    <td style={{ padding: 14, fontWeight: 600 }}>{row.name}</td>
                    <td style={{ padding: 14, color: '#64748b' }}>{row.email || '—'}</td>
                    <td style={{ padding: 14, fontWeight: 700, color: '#1e7a44' }}>{row.completions}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
