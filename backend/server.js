// backend/server.js
const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const axios = require('axios');
const FormData = require('form-data');
const JSZip = require('jszip');
require('dotenv').config();

const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const User = require('./models/User');
const Post = require('./models/Post'); // --- NEW: Import Post model ---

const app = express();
const PORT = process.env.PORT || 5001;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/aiAuth';

app.use(cors({
  origin: [
    'http://localhost:5173'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));
app.use(express.json({ limit: '10mb' }));
mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("MongoDB connected"))
.catch(err => console.error("MongoDB connection error:", err));

// Session setup
app.use(session({
  secret: process.env.SESSION_SECRET || 'your_secret_key',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: MONGO_URI }),
  cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 day
}));

// --- NEW: Authentication middleware ---
const requireAuth = (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }
  next();
};

// Middleware - Updated CORS for production


// Initialize Google GenAI
let genAI;
try {
  genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENAI_API_KEY);
} catch (err) {
  console.error("Failed to initialize AI:", err);
  process.exit(1); // Exit if API key is invalid
}

// Netlify API endpoints
const NETLIFY_API_BASE = 'https://api.netlify.com/api/v1';

// Validate and fix file structure for deployment
const validateAndFixFiles = (files) => {
  const validatedFiles = { ...files };
  
  // Ensure we have index.html
  if (!validatedFiles['index.html'] || !validatedFiles['index.html'].trim()) {
    validatedFiles['index.html'] = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI Generated Project</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <div class="container">
        <h1>Welcome</h1>
        <p>This is an AI-generated web application.</p>
    </div>
    <script src="script.js"></script>
</body>
</html>`;
  }
  
  // Ensure we have styles.css
  if (!validatedFiles['styles.css'] || !validatedFiles['styles.css'].trim()) {
    validatedFiles['styles.css'] = `body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    margin: 0;
    padding: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    min-height: 100vh;
}
.container {
    max-width: 800px;
    margin: 0 auto;
    background: white;
    padding: 30px;
    border-radius: 10px;
    box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}
h1 {
    color: #333;
    text-align: center;
}`;
  }
  
  // Ensure we have script.js
  if (!validatedFiles['script.js'] || !validatedFiles['script.js'].trim()) {
    validatedFiles['script.js'] = `console.log('AI Generated Project loaded successfully');
document.addEventListener('DOMContentLoaded', function() {
    console.log('Page is ready!');
});`;
  }
  
  // Ensure HTML links to external files
  let html = validatedFiles['index.html'];
  if (!html.includes('href="styles.css"')) {
    html = html.replace('</head>', '    <link rel="stylesheet" href="styles.css">\n</head>');
  }
  if (!html.includes('src="script.js"')) {
    html = html.replace('</body>', '    <script src="script.js"></script>\n</body>');
  }
  validatedFiles['index.html'] = html;
  
  console.log('File validation completed. Files:', Object.keys(validatedFiles));
  return validatedFiles;
};

// Publishing endpoints
app.post('/api/publish/netlify', async (req, res) => {
  try {
    const { files, projectName, apiToken } = req.body;
    
    // Use provided token or fall back to environment variable
    const netlifyToken = apiToken || process.env.NETLIFY_API_TOKEN;
    
    if (!netlifyToken) {
      return res.status(400).json({ error: 'Netlify API token is required' });
    }
    
    if (!files || Object.keys(files).length === 0) {
      return res.status(400).json({ error: 'No files provided' });
    }

    // Ensure we have an index.html file
    if (!files['index.html']) {
      return res.status(400).json({ error: 'index.html is required for Netlify deployment' });
    }

    console.log(`Deploying to Netlify with files: ${Object.keys(files).join(', ')}`);
    console.log('API token length:', netlifyToken ? netlifyToken.length : 'undefined');

    // Create a zip file with all the files
    const zip = new JSZip();
    for (const [filename, content] of Object.entries(files)) {
      zip.file(filename, content);
    }
    
    const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' });
    console.log('Zip buffer created, size:', zipBuffer.length, 'bytes');
    
    // Create a unique site name
    const siteName = `${projectName.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-')}-${Date.now()}`;

    // Create a site first, then deploy to it
    console.log('Making request to Netlify API...');
    const createSiteResponse = await axios.post(
      `${NETLIFY_API_BASE}/sites`,
      {
        name: projectName.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-') + '-' + Date.now()
      },
      {
        headers: {
          'Authorization': `Bearer ${netlifyToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const site = createSiteResponse.data;
    console.log('Created Netlify site:', site.id);

    // Now deploy the zip to the site
    const deployResponse = await axios.post(
      `${NETLIFY_API_BASE}/sites/${site.id}/deploys`,
      zipBuffer,
      {
        headers: {
          'Authorization': `Bearer ${netlifyToken}`,
          'Content-Type': 'application/zip',
        },
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      }
    );

    const deployment = deployResponse.data;
    console.log('Deployed to site:', deployment.id, 'URL:', site.ssl_url || site.url);

    // Return immediately with the deployment info - don't wait for build completion
    const result = {
      id: site.id,
      name: projectName,
      url: site.ssl_url || site.url,
      adminUrl: site.admin_url,
      service: 'netlify',
      timestamp: new Date().toISOString(),
      status: 'published',
      files: Object.keys(files)
    };

    console.log('Netlify deployment completed:', result.url);
    res.json(result);
  } catch (error) {
    console.error('Netlify publish error details:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      headers: error.response?.headers
    });
    res.status(500).json({ 
      error: `Failed to publish to Netlify: ${error.response?.data?.message || error.message}` 
    });
  }
});

// GitHub Pages publishing endpoint
app.post('/api/publish/github', async (req, res) => {
  try {
    const { files, projectName, token, username } = req.body;
    
    if (!token || !username) {
      return res.status(400).json({ error: 'GitHub token and username are required' });
    }
    
    if (!files || Object.keys(files).length === 0) {
      return res.status(400).json({ error: 'No files provided' });
    }

    const repoName = `${projectName.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`;
    
    // Create repository
    const createRepoResponse = await axios.post(
      'https://api.github.com/user/repos',
      {
        name: repoName,
        description: `AI Generated Web Project: ${projectName}`,
        public: true,
        auto_init: true
      },
      {
        headers: {
          'Authorization': `token ${token}`,
          'Content-Type': 'application/json',
        }
      }
    );
    
    const repo = createRepoResponse.data;
    
    // Upload files
    for (const [filename, content] of Object.entries(files)) {
      await axios.put(
        `https://api.github.com/repos/${username}/${repoName}/contents/${filename}`,
        {
          message: `Add ${filename}`,
          content: Buffer.from(content).toString('base64'),
          branch: 'main'
        },
        {
          headers: {
            'Authorization': `token ${token}`,
            'Content-Type': 'application/json',
          }
        }
      );
    }
    
    // Enable GitHub Pages
    try {
      await axios.post(
        `https://api.github.com/repos/${username}/${repoName}/pages`,
        {
          source: {
            branch: 'main',
            path: '/'
          }
        },
        {
          headers: {
            'Authorization': `token ${token}`,
            'Content-Type': 'application/json',
          }
        }
      );
    } catch (pagesError) {
      console.warn('Pages might already be enabled or repo is too new');
    }

    const result = {
      id: repo.id,
      name: projectName,
      url: `https://${username}.github.io/${repoName}`,
      githubUrl: repo.html_url,
      service: 'github-pages',
      timestamp: new Date().toISOString(),
      status: 'published',
      files: Object.keys(files)
    };

    res.json(result);
  } catch (error) {
    console.error('GitHub publish error:', error.response?.data || error.message);
    res.status(500).json({ 
      error: `Failed to publish to GitHub Pages: ${error.response?.data?.message || error.message}` 
    });
  }
});

// Routes
app.post('/api/generate', async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) throw new Error("Prompt is required");

    const enhancedPrompt = `
Generate a complete web application based on this request: "${prompt}"

IMPORTANT: Please provide THREE separate files with clean separation of concerns:

1. HTML file (index.html): Structure only, no inline CSS or JavaScript
2. CSS file (styles.css): All styling, including responsive design and animations
3. JavaScript file (script.js): All interactive functionality

Please provide the response in this EXACT JSON format:
{
  "files": {
    "index.html": "HTML structure with proper links to external CSS and JS files",
    "styles.css": "Complete CSS styling including responsive design and animations", 
    "script.js": "All JavaScript functionality and event handlers"
  }
}

Requirements:
- HTML should link to styles.css and script.js using: <link rel="stylesheet" href="styles.css"> and <script src="script.js"></script>
- Create a fully functional, responsive web application
- Include modern CSS with animations/transitions
- Make it interactive with JavaScript
- Ensure all files work together seamlessly
- Use modern web development best practices
- Make it visually appealing and professional
- Include proper error handling in JavaScript
- Make the design responsive for mobile and desktop

The application should be: ${prompt}
`;

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" }); // Flash model (lower rate limits)
    const result = await model.generateContent(enhancedPrompt);
    const response = await result.response;
    
    // Try to parse the AI response as JSON
    let aiResponse = response.text();
    
    // Clean up the response to extract JSON
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        const parsedResponse = JSON.parse(jsonMatch[0]);
        
        // Validate and fix file structure
        const validatedFiles = validateAndFixFiles(parsedResponse.files || {});
        
        res.json({ files: validatedFiles });
      } catch (parseError) {
        // If JSON parsing fails, create a basic structure with separated files
        const fallbackFiles = {
          'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Generated App</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <div class="container">
        <h1>Generated Application</h1>
        <div class="content">
            <p>AI Response:</p>
            <pre class="ai-response">${aiResponse.substring(0, 500)}...</pre>
        </div>
    </div>
    <script src="script.js"></script>
</body>
</html>`,
          'styles.css': `body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    margin: 0;
    padding: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    min-height: 100vh;
}
.container {
    max-width: 800px;
    margin: 0 auto;
    background: white;
    padding: 30px;
    border-radius: 10px;
    box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}
.ai-response {
    background: #f5f5f5;
    padding: 15px;
    border-radius: 5px;
    overflow-x: auto;
}`,
          'script.js': `console.log('Generated app loaded successfully');
// Add any interactive functionality here`
        };
        
        // Validate the fallback files too
        const validatedFiles = validateAndFixFiles(fallbackFiles);
        res.json({ files: validatedFiles });
      }
    } else {
      // Fallback if no JSON structure found - create proper separated files
      res.json({
        files: {
          'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI Generated Response</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <div class="container">
        <h1>AI Generated Response</h1>
        <div class="response-content">${aiResponse.replace(/\n/g, '<br>')}</div>
    </div>
    <script src="script.js"></script>
</body>
</html>`,
          'styles.css': `body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    margin: 0;
    padding: 20px;
    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    min-height: 100vh;
}
.container {
    max-width: 900px;
    margin: 0 auto;
    background: white;
    padding: 40px;
    border-radius: 15px;
    box-shadow: 0 15px 35px rgba(0,0,0,0.1);
}
h1 {
    color: #333;
    text-align: center;
    margin-bottom: 30px;
}
.response-content {
    background: #f8f9fa;
    padding: 20px;
    border-radius: 8px;
    border-left: 4px solid #007acc;
    line-height: 1.6;
}`,
          'script.js': `document.addEventListener('DOMContentLoaded', function() {
    console.log('AI Web Builder - Response loaded');
    // Add smooth scroll behavior
    document.documentElement.style.scrollBehavior = 'smooth';
});`
        }
      });
    }
  } catch (error) {
    console.error("Error:", error);
    // Even on error, provide valid files with a better error message
    const errorFiles = validateAndFixFiles({
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI Service Temporarily Unavailable</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <div class="container">
        <h1>🤖 AI Service Temporarily Unavailable</h1>
        <p>The AI service is currently experiencing high demand. Please try again in a few minutes.</p>
        <p>This is a temporary issue with Google's AI service, not with our application.</p>
        <button onclick="window.history.back()" style="background: #667eea; color: white; padding: 10px 20px; border: none; border-radius: 5px; cursor: pointer;">Go Back</button>
    </div>
    <script src="script.js"></script>
</body>
</html>`
    });
    res.status(503).json({ files: errorFiles });
  }
});

// Health check endpoints
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    apiVersion: '1.0.0',
    endpoints: ['/api/generate', '/api/publish/netlify']
  });
});

// Sign up
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password)
      return res.status(400).json({ error: 'All fields are required' });

    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ error: 'Email already in use' });

    const user = new User({ username, email, password });
    await user.save();

    // Store user in session
    req.session.userId = user._id;

    res.json({ message: 'User registered successfully', user: { username, email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Sign in
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: 'Email and password are required' });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });

    // Store user in session
    req.session.userId = user._id;

    res.json({ message: 'Logged in successfully', user: { username: user.username, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Logout
app.post('/api/auth/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ error: 'Logout failed' });
    res.clearCookie('connect.sid'); // clear cookie
    res.json({ message: 'Logged out successfully' });
  });
});

// Get current user
app.get('/api/auth/me', async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });

  const user = await User.findById(req.session.userId).select('-password');
  res.json({ user });
});

// --- NEW: Community Post Routes ---

// GET all posts
app.get('/api/posts', async (req, res) => {
  try {
    const posts = await Post.find()
                            .populate('author', 'username email') // Populate author details
                            .sort({ createdAt: -1 }); // Show newest first
    res.json(posts);
  } catch (err) {
    console.error('Error fetching posts:', err);
    res.status(500).json({ error: 'Server error fetching posts' });
  }
});

// POST a new post
app.post('/api/posts', requireAuth, async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required' });
    }
    
    const post = new Post({
      title,
      content,
      author: req.session.userId // Get author from session
    });
    
    await post.save();
    
    // Populate author info before sending back
    const populatedPost = await Post.findById(post._id).populate('author', 'username email');
    
    res.status(201).json(populatedPost);
  } catch (err) {
    console.error('Error creating post:', err);
    res.status(500).json({ error: 'Server error creating post' });
  }
});

// GET a single post by ID
app.get('/api/posts/:postId', async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId)
                           .populate('author', 'username email') // Populate post author
                           .populate('comments.author', 'username email'); // Populate comment authors

    if (!post) {
      return res.status(4404).json({ error: 'Post not found' });
    }
    res.json(post);
  } catch (err) {
    console.error('Error fetching single post:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST a new comment on a post
app.post('/api/posts/:postId/comments', requireAuth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'Comment text is required' });
    }

    const post = await Post.findById(req.params.postId);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    const newComment = {
      text,
      author: req.session.userId
    };
    
    post.comments.push(newComment);
    await post.save();

    // Re-fetch the post with all comments and authors populated to send back
    const populatedPost = await Post.findById(req.params.postId)
                                    .populate('author', 'username email')
                                    .populate('comments.author', 'username email');

    res.status(201).json(populatedPost);
  } catch (err) {
    console.error('Error adding comment:', err);
    res.status(500).json({ error: 'Server error adding comment' });
  }
});

// --- End of new routes ---

// Start server
const server = app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

server.on('error', (err) => {
  console.error("Server error:", err);
});