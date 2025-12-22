import React, { useEffect, useState } from 'react';
import { apiUrl } from '../utils/api';

const containerStyle = {
  minHeight: '100vh',
  background: 'linear-gradient(135deg, #0b1224 0%, #132a4a 100%)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: '20px',
  color: '#e5e7eb',
  fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
};

const cardStyle = {
  width: '100%',
  maxWidth: '900px',
  background: '#111827',
  border: '1px solid #1f2937',
  borderRadius: '16px',
  padding: '24px',
  boxShadow: '0 20px 45px rgba(0,0,0,0.25)'
};

const inputStyle = {
  width: '100%',
  padding: '12px 14px',
  borderRadius: '10px',
  border: '1px solid #374151',
  background: '#0f172a',
  color: '#e5e7eb',
  marginBottom: '12px'
};

const buttonStyle = {
  width: '100%',
  padding: '12px 14px',
  borderRadius: '10px',
  border: 'none',
  background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
  color: 'white',
  fontWeight: '700',
  cursor: 'pointer',
  marginTop: '4px'
};

const pillStyle = {
  display: 'inline-block',
  padding: '6px 12px',
  borderRadius: '999px',
  background: 'rgba(37, 99, 235, 0.15)',
  color: '#93c5fd',
  fontSize: '12px',
  border: '1px solid rgba(59, 130, 246, 0.35)'
};

const AdminPortal = () => {
  const [email, setEmail] = useState('admin@aivibe.com');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loadingTables, setLoadingTables] = useState(false);

  const fetchOverview = async () => {
    try {
      const response = await fetch(apiUrl('/api/admin/overview'), { credentials: 'include' });
      if (!response.ok) return;
      const data = await response.json();
      setOverview(data);
    } catch (err) {
      console.error('Failed to load admin overview', err);
    }
  };

  const fetchAdminData = async () => {
    try {
      setLoadingTables(true);
      const [usersRes, postsRes] = await Promise.all([
        fetch(apiUrl('/api/admin/users'), { credentials: 'include' }),
        fetch(apiUrl('/api/admin/posts'), { credentials: 'include' })
      ]);
      if (usersRes.ok) {
        setUsers(await usersRes.json());
      }
      if (postsRes.ok) {
        setPosts(await postsRes.json());
      }
    } catch (err) {
      console.error('Failed to load admin users/posts', err);
    } finally {
      setLoadingTables(false);
    }
  };

  useEffect(() => {
    fetchOverview();
    fetchAdminData();
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus('');

    try {
      const response = await fetch(apiUrl('/api/admin/login'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
        credentials: 'include'
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Admin login failed');
      }

      setStatus('✅ Admin verified. Overview loaded below.');
      await Promise.all([fetchOverview(), fetchAdminData()]);
    } catch (err) {
      setStatus(`❌ ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '24px' }}>Admin Portal</h1>
            <p style={{ margin: '4px 0 0', color: '#9ca3af' }}>Use the hardcoded admin credentials to access quick stats.</p>
          </div>
          <span style={pillStyle}>Email: admin@aivibe.com | Password: admin123</span>
        </div>

        <form onSubmit={handleLogin} style={{ marginBottom: '16px' }}>
          <input
            style={inputStyle}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Admin email"
            required
          />
          <input
            style={inputStyle}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Admin password"
            required
          />
          <button type="submit" style={buttonStyle} disabled={loading}>
            {loading ? 'Verifying...' : 'Login as Admin'}
          </button>
        </form>

        {status && (
          <div style={{
            padding: '10px 12px',
            borderRadius: '10px',
            background: status.startsWith('✅') ? 'rgba(16, 185, 129, 0.1)' : 'rgba(248, 113, 113, 0.1)',
            border: `1px solid ${status.startsWith('✅') ? '#10b981' : '#f87171'}`,
            color: status.startsWith('✅') ? '#34d399' : '#fca5a5',
            marginBottom: '12px'
          }}>
            {status}
          </div>
        )}

        {overview && (
          <div style={{ marginTop: '8px' }}>
            <h3 style={{ marginBottom: '12px' }}>Snapshot</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
              <div style={{ padding: '12px', borderRadius: '12px', background: '#0b1224', border: '1px solid #1f2937' }}>
                <p style={{ margin: '0 0 4px', color: '#9ca3af' }}>Users</p>
                <p style={{ margin: 0, fontSize: '24px', fontWeight: '700' }}>{overview.userCount}</p>
              </div>
              <div style={{ padding: '12px', borderRadius: '12px', background: '#0b1224', border: '1px solid #1f2937' }}>
                <p style={{ margin: '0 0 4px', color: '#9ca3af' }}>Posts</p>
                <p style={{ margin: 0, fontSize: '24px', fontWeight: '700' }}>{overview.postCount}</p>
              </div>
              <div style={{ padding: '12px', borderRadius: '12px', background: '#0b1224', border: '1px solid #1f2937' }}>
                <p style={{ margin: '0 0 4px', color: '#9ca3af' }}>Communities</p>
                <p style={{ margin: 0, fontSize: '24px', fontWeight: '700' }}>{overview.communityCount}</p>
              </div>
            </div>

            <div style={{ marginTop: '24px', display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '16px' }}>
              <div>
                <h3 style={{ marginBottom: '8px' }}>Users</h3>
                {loadingTables ? (
                  <p style={{ color: '#9ca3af' }}>Loading users...</p>
                ) : users.length === 0 ? (
                  <p style={{ color: '#9ca3af' }}>No users yet.</p>
                ) : (
                  <div style={{ maxHeight: '220px', overflowY: 'auto', borderRadius: '10px', border: '1px solid #1f2937' }}>
                    {users.map(u => (
                      <div key={u._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', borderBottom: '1px solid #111827', background: '#020617' }}>
                        <div>
                          <div style={{ fontSize: '14px' }}>{u.username || '(no name)'}</div>
                          <div style={{ fontSize: '12px', color: '#9ca3af' }}>{u.email}</div>
                        </div>
                        <button
                          onClick={async () => {
                            if (!window.confirm('Delete this user and all of their posts?')) return;
                            try {
                              await fetch(apiUrl(`/api/admin/users/${u._id}`), { method: 'DELETE', credentials: 'include' });
                              setUsers(prev => prev.filter(x => x._id !== u._id));
                              setPosts(prev => prev.filter(p => p.author?._id !== u._id));
                              setStatus('✅ User deleted');
                            } catch (err) {
                              console.error('Delete user failed', err);
                              setStatus('❌ Failed to delete user');
                            }
                          }}
                          style={{ ...buttonStyle, width: 'auto', padding: '6px 10px', background: 'linear-gradient(135deg, #b91c1c 0%, #dc2626 100%)', fontSize: '11px' }}
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 style={{ marginBottom: '8px' }}>All posts</h3>
                {loadingTables ? (
                  <p style={{ color: '#9ca3af' }}>Loading posts...</p>
                ) : posts.length === 0 ? (
                  <p style={{ color: '#9ca3af' }}>No posts yet.</p>
                ) : (
                  <div style={{ maxHeight: '220px', overflowY: 'auto', borderRadius: '10px', border: '1px solid #1f2937' }}>
                    {posts.map(p => (
                      <div key={p._id} style={{ padding: '8px 10px', borderBottom: '1px solid #111827', background: '#020617' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <div style={{ fontSize: '14px', fontWeight: '600' }}>{p.title}</div>
                            <div style={{ fontSize: '12px', color: '#9ca3af' }}>
                              {p.author?.username || 'Unknown'} • {new Date(p.createdAt).toLocaleString()}
                            </div>
                          </div>
                          <button
                            onClick={async () => {
                              if (!window.confirm('Delete this post?')) return;
                              try {
                                await fetch(apiUrl(`/api/admin/posts/${p._id}`), { method: 'DELETE', credentials: 'include' });
                                setPosts(prev => prev.filter(x => x._id !== p._id));
                                setStatus('✅ Post deleted');
                              } catch (err) {
                                console.error('Delete post failed', err);
                                setStatus('❌ Failed to delete post');
                              }
                            }}
                            style={{ ...buttonStyle, width: 'auto', padding: '6px 10px', background: 'linear-gradient(135deg, #b91c1c 0%, #dc2626 100%)', fontSize: '11px' }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div style={{ marginTop: '20px' }}>
              <h3 style={{ marginBottom: '10px' }}>Latest posts</h3>
              {(overview.latestPosts || []).length === 0 ? (
                <p style={{ color: '#9ca3af' }}>No posts yet.</p>
              ) : (
                (overview.latestPosts || []).map(post => (
                  <div key={post._id} style={{ padding: '12px', borderRadius: '10px', background: '#0f172a', border: '1px solid #1f2937', marginBottom: '10px' }}>
                    <p style={{ margin: '0 0 6px', fontWeight: '700' }}>{post.title}</p>
                    <p style={{ margin: 0, color: '#9ca3af' }}>
                      by {post.author?.username || 'Unknown'} • {new Date(post.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPortal;

