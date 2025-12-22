import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getHashCode } from '../utils/helpers'; // <-- 1. IMPORT ADDED

// === STYLES ===

const wrapperStyle = {
  background: '#212121',
  color: 'white',
  fontFamily: 'sans-serif',
  minHeight: '100vh',
  padding: '20px 0'
};

const pageStyle = {
  padding: '20px',
  maxWidth: '1400px',
  margin: '0 auto',
  backgroundColor: '#09152dff',
  color: 'white',
  borderRadius: '10px',
  fontFamily: 'sans-serif',
  border: '1px solid #333'
};

const headerStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  borderBottom: '1px solid #333',
  paddingBottom: '10px',
  marginBottom: '20px'
};

const buttonGroupStyle = {
  display: 'flex',
  gap: '10px'
};

const buttonStyle = {
  padding: '10px 15px',
  background: 'linear-gradient(135deg, #142b4aff 100%)',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  fontSize: '14px',
  textDecoration: 'none',
  fontWeight: '600',
  display: 'inline-block'
};

const controlsStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '20px',
  gap: '20px',
  flexWrap: 'wrap'
};

const searchBarStyle = {
  flexGrow: 1,
  padding: '10px 15px',
  fontSize: '14px',
  background: '#142b4aff',
  border: '1px solid #333',
  borderRadius: '8px',
  color: 'white',
  minWidth: '250px'
};

const sortTabsStyle = {
  display: 'flex',
  background: '#0d213fff',
  borderRadius: '8px',
  overflow: 'hidden'
};

const tabStyle = {
  padding: '10px 15px',
  background: 'none',
  border: 'none',
  color: '#aaa',
  cursor: 'pointer',
  fontWeight: '600'
};

const activeTabStyle = {
  ...tabStyle,
  background: '#142b4aff',
  color: 'white'
};

const postListStyle = {
  listStyle: 'none',
  padding: 0
};

const postItemStyle = {
  backgroundColor: '#2a2a2a',
  padding: '15px 20px',
  borderRadius: '8px',
  marginBottom: '15px',
  border: '1px solid #333',
  transition: 'background-color 0.2s, transform 0.2s',
};

const postLinkStyle = {
  textDecoration: 'none',
  color: '#e0e0e0',
};

const postTitleStyle = {
  fontSize: '20px',
  fontWeight: '600',
  margin: '0 0 10px 0',
  color: '#fff'
};

const postMetaStyle = {
  fontSize: '12px',
  color: '#aaa',
  marginBottom: '10px'
};

const postSnippetStyle = {
  margin: '10px 0',
  color: '#ccc',
  lineHeight: '1.5'
};

const postInteractionsStyle = {
  display: 'flex',
  gap: '20px',
  fontSize: '12px',
  color: '#aaa',
  marginTop: '15px',
  borderTop: '1px solid #333',
  paddingTop: '10px'
};

// === COMPONENT ===

const CommunityFeed = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortType, setSortType] = useState('newest');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/posts`, {
          credentials: 'include'
        });
        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || 'Failed to fetch posts');
        }
        const data = await response.json();
        setPosts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const filteredAndSortedPosts = posts
    .filter(post =>
      post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.content.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      if (sortType === 'newest') {
        return new Date(b.createdAt) - new Date(a.createdAt);
      } else {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }
    });

  if (loading) return <div style={{...wrapperStyle, ...pageStyle, textAlign: 'center'}}>Loading posts...</div>;
  if (error) return <div style={{...wrapperStyle, ...pageStyle, textAlign: 'center'}}>Error: {error}</div>;

  return (
    <div style={wrapperStyle}>
      <div style={pageStyle}>
        <div style={headerStyle}>
          <h1 style={{ margin: 0 }}>Community Feed</h1>
          <div style={buttonGroupStyle}>
            <Link to="/community/new" style={buttonStyle}>
              Create New Post
            </Link>
            <Link to="/communities/new" style={{...buttonStyle, background: '#0d213fff'}}>
              Create Community
            </Link>
          </div>
        </div>

        <div style={controlsStyle}>
          <input
            type="text"
            placeholder="Search posts..."
            style={searchBarStyle}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div style={sortTabsStyle}>
            <button
              style={sortType === 'newest' ? activeTabStyle : tabStyle}
              onClick={() => setSortType('newest')}
            >
              Newest
            </button>
            <button
              style={sortType === 'oldest' ? activeTabStyle : tabStyle}
              onClick={() => setSortType('oldest')}
            >
              Oldest
            </button>
          </div>
        </div>

        <ul style={postListStyle}>
          {filteredAndSortedPosts.length === 0 ? (
            <p>{searchTerm ? 'No posts match your search.' : 'No posts yet. Be the first to create one!'}</p>
          ) : (
            filteredAndSortedPosts.map(post => (
              <li key={post._id} style={postItemStyle}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#3a3a3a'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2a2a2a'}>
                <Link to={`/community/post/${post._id}`} style={postLinkStyle}>
                  <p style={postMetaStyle}>
                    Posted by: {post.author?.username || 'Unknown'} on {new Date(post.createdAt).toLocaleDateString()}
                  </p>
                  <h2 style={postTitleStyle}>{post.title}</h2>
                  <p style={postSnippetStyle}>
                    {post.content.substring(0, 150)}{post.content.length > 150 ? '...' : ''}
                  </p>
                  {/* 2. INTERACTIONS UPDATED */}
                  <div style={postInteractionsStyle}>
                    <span>💬 {Math.abs(getHashCode(post._id) % 20)} Comments</span>
                  </div>
                </Link>
              </li>
            ))
          )}
        </ul>
        <button onClick={() => navigate('/')} style={{...buttonStyle, background: '#142b4aff', marginTop: '20px'}}>
          Back to Editor
        </button>
      </div>
    </div>
  );
};

// 3. String.prototype.hashCode function is now REMOVED from the bottom of this file.

export default CommunityFeed;

