// ---- Projects page settings: change these to change what the page lists ----
const GITHUB_SETTINGS = {
    username: 'shoimya',
    // How many repositories the Projects page shows
    projectCount: 5,
    // 'created' shows your newest repositories first;
    // 'pushed' shows the ones you committed to most recently first
    sortBy: 'created',
    // Repositories never listed (forks are always left out too)
    hiddenRepos: ['shoimya.github.io', 'OLD-shoimya.github.io', 'Shoimya']
};

document.addEventListener('DOMContentLoaded', function() {
    // Set current year in footer
    document.getElementById('current-year').textContent = new Date().getFullYear();
    
    // Navigation functionality
    const navLinks = document.querySelectorAll('.nav-links a');
    const sections = document.querySelectorAll('.section');
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const navLinksContainer = document.querySelector('.nav-links');
    
    // Theme toggle functionality
    const themeToggle = document.getElementById('theme-toggle');
    
    // Initialize theme from localStorage or default to light
    const savedTheme = localStorage.getItem('theme') || 'light-mode';
    document.body.className = savedTheme;
    
    // Theme toggle click handler
    themeToggle.addEventListener('click', function() {
        if (document.body.classList.contains('light-mode')) {
            document.body.classList.replace('light-mode', 'dark-mode');
            localStorage.setItem('theme', 'dark-mode');
        } else {
            document.body.classList.replace('dark-mode', 'light-mode');
            localStorage.setItem('theme', 'light-mode');
        }
    });
    
    // Navigation click handler
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all links
            navLinks.forEach(l => l.classList.remove('active'));
            
            // Add active class to clicked link
            this.classList.add('active');
            
            // Hide all sections
            sections.forEach(section => section.classList.remove('active'));
            
            // Show the corresponding section
            const targetId = this.getAttribute('href').substring(1);
            document.getElementById(targetId).classList.add('active');
            
            // Close mobile menu if open
            if (navLinksContainer.classList.contains('active')) {
                navLinksContainer.classList.remove('active');
            }
            
            // Smooth scroll to section
            window.scrollTo({
                top: document.getElementById(targetId).offsetTop - 80,
                behavior: 'smooth'
            });
        });
    });
    
    // Mobile menu toggle
    mobileMenuToggle.addEventListener('click', function() {
        navLinksContainer.classList.toggle('active');
    });
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', function(e) {
        if (!e.target.closest('nav') && navLinksContainer.classList.contains('active')) {
            navLinksContainer.classList.remove('active');
        }
    });
    
    // Resume download handler
    document.getElementById('download-resume').addEventListener('click', function(e) {
        // Check if the file exists before attempting download
        const resumePath = 'assets/resume.pdf';
        
        // Optional: Add analytics tracking
        console.log('Resume download initiated');
        
        // The download attribute in HTML will handle the actual download
        // This event listener can be used for tracking or additional functionality
    });
    
    // Handle window resize to fix navigation issues
    window.addEventListener('resize', function() {
        if (window.innerWidth > 768 && navLinksContainer.classList.contains('active')) {
            navLinksContainer.classList.remove('active');
        }
    });
    
    // Blog functionality
    initializeBlogFunctionality();
    
    // Projects functionality
    initializeProjectsFunctionality();

    // Papers functionality
    loadPapers();

    // Updates functionality
    loadUpdates();

    // YouTube videos functionality
    loadVideos();

    // Initialize the page by activating the first navigation link
    navLinks[0].click();
});

// Blog functionality
function initializeBlogFunctionality() {
    // Load LinkedIn posts automatically
    loadLinkedInPosts();
}

async function loadLinkedInPosts() {
    try {
        const response = await fetch('./assets/linkedin-posts.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const linkedInPosts = await response.json();
        const blogPostsContainer = document.getElementById('blog-posts');
        
        linkedInPosts.forEach((post, index) => {
            const postElement = document.createElement('article');
            postElement.className = 'blog-post';
            postElement.dataset.postType = 'linkedin';
            postElement.dataset.linkedinIndex = index;
            
            postElement.innerHTML = `
                <h3 class="post-title">${post.name}</h3>
                <div class="post-meta">
                    <span class="post-date">${post.date}</span>
                    <span class="post-type">LinkedIn Post</span>
                </div>
                <div class="post-content">
                    <p>${post.description}</p>
                    <div class="linkedin-link-container">
                        <a href="${post.link}" target="_blank" class="linkedin-link">
                            <i class="fab fa-linkedin"></i>
                            View on LinkedIn
                        </a>
                    </div>
                </div>
            `;
            
            blogPostsContainer.appendChild(postElement);
        });
        console.log(`Loaded ${linkedInPosts.length} LinkedIn posts successfully`);
    } catch (error) {
        console.error('Error loading LinkedIn posts:', error);
        // Fallback: show a message that posts couldn't be loaded
        const blogPostsContainer = document.getElementById('blog-posts');
        blogPostsContainer.innerHTML = '<p>LinkedIn posts are being loaded. Please refresh the page if this persists.</p>';
    }
}

// Updates functionality
async function loadUpdates() {
    const updatesList = document.getElementById('updates-list');

    try {
        const response = await fetch('./assets/updates.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const updates = await response.json();

        updates.forEach(update => {
            const updateElement = document.createElement('div');
            updateElement.className = 'update-item';

            // Date and link are both optional
            const dateMarkup = update.date && update.date.trim() !== ''
                ? `<span class="update-date">${update.date}</span>`
                : '';
            const linkMarkup = update.link && update.link.trim() !== ''
                ? ` <a href="${update.link}" target="_blank" rel="noopener" class="update-link">${update.linkText && update.linkText.trim() !== '' ? update.linkText : 'Read more'}</a>`
                : '';

            updateElement.innerHTML = `
                <div class="update-header">
                    <h4 class="update-title">${update.title}</h4>
                    ${dateMarkup}
                </div>
                <p class="update-description">${update.description}${linkMarkup}</p>
            `;

            updatesList.appendChild(updateElement);
        });
        console.log(`Loaded ${updates.length} updates successfully`);
    } catch (error) {
        console.error('Error loading updates:', error);
        updatesList.innerHTML = '<p>Updates are being loaded. Please refresh the page if this persists.</p>';
    }
}

// YouTube videos functionality
async function loadVideos() {
    const videosGrid = document.getElementById('videos-grid');

    try {
        const response = await fetch('./assets/youtube.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const videos = await response.json();

        videos.forEach(video => {
            const videoCard = document.createElement('a');
            videoCard.className = 'video-card';
            videoCard.href = video.link;
            videoCard.target = '_blank';
            videoCard.rel = 'noopener';

            // "2026-09-01" -> "Sep 1, 2026", read as UTC so the day never shifts
            const publishedDate = new Date(`${video.published}T00:00:00Z`).toLocaleDateString('en-US', {
                month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'
            });

            videoCard.innerHTML = `
                <div class="video-thumb">
                    <img src="https://i.ytimg.com/vi/${video.id}/hqdefault.jpg" alt="" loading="lazy">
                    <span class="video-play" aria-hidden="true"><i class="fas fa-play"></i></span>
                </div>
                <div class="video-info">
                    <h3 class="video-title"></h3>
                    <span class="video-date">${publishedDate}</span>
                </div>
            `;
            // Titles come from YouTube, so set them as text rather than HTML
            videoCard.querySelector('.video-title').textContent = video.title;

            videosGrid.appendChild(videoCard);
        });
        console.log(`Loaded ${videos.length} videos successfully`);
    } catch (error) {
        console.error('Error loading videos:', error);
        // Leave the "See all my videos" link as the way to the channel
        videosGrid.remove();
    }
}

// Papers functionality
async function loadPapers() {
    const papersList = document.getElementById('papers-list');

    try {
        const response = await fetch('./assets/papers.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const papers = await response.json();

        papers.forEach(paper => {
            const paperElement = document.createElement('article');
            paperElement.className = 'paper-item';

            // Authors and venue are optional; only render the line if we have one of them
            const metaParts = [paper.authors, paper.venue].filter(part => part && part.trim() !== '');
            const metaMarkup = metaParts.length
                ? `<div class="paper-meta">${metaParts.map(part => `<span>${part}</span>`).join('')}</div>`
                : '';
            const takeawayMarkup = paper.takeaway && paper.takeaway.trim() !== ''
                ? `<p class="paper-takeaway">${paper.takeaway}</p>`
                : '';
            const linkMarkup = paper.link && paper.link.trim() !== ''
                ? `<a href="${paper.link}" target="_blank" rel="noopener" class="paper-link">
                       Read the paper <i class="fas fa-arrow-up-right-from-square"></i>
                   </a>`
                : '';

            paperElement.innerHTML = `
                <div class="paper-icon">
                    <i class="fas fa-file-lines"></i>
                </div>
                <div class="paper-info">
                    <h3>${paper.title}</h3>
                    ${metaMarkup}
                    ${takeawayMarkup}
                    ${linkMarkup}
                </div>
            `;

            papersList.appendChild(paperElement);
        });
        console.log(`Loaded ${papers.length} papers successfully`);
    } catch (error) {
        console.error('Error loading papers:', error);
        papersList.innerHTML = '<p>Papers are being loaded. Please refresh the page if this persists.</p>';
    }
}

// Projects functionality
async function initializeProjectsFunctionality() {
    await loadProjects();
}

// Lists the newest repositories straight from GitHub, using GITHUB_SETTINGS at the top of this file
async function loadProjects() {
    const projectsList = document.getElementById('projects-list');
    const { username, projectCount, sortBy, hiddenRepos } = GITHUB_SETTINGS;
    const hidden = hiddenRepos.map(name => name.toLowerCase());

    try {
        // Ask for up to 100 so there are enough left after forks and hidden repos are taken out
        const response = await fetch(
            `https://api.github.com/users/${username}/repos?sort=${sortBy}&direction=desc&per_page=100`
        );
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const repos = (await response.json())
            .filter(repo => !repo.fork && !hidden.includes(repo.name.toLowerCase()))
            .slice(0, projectCount);

        repos.forEach(repo => {
            const projectElement = document.createElement('a');
            projectElement.className = 'project-item';
            projectElement.href = repo.html_url;
            projectElement.target = '_blank';
            projectElement.rel = 'noopener';

            // "Is-the-Judge-the-Bottleneck" -> "Is the Judge the Bottleneck"
            const displayName = repo.name.replace(/[-_]+/g, ' ').trim();
            const dateLabel = sortBy === 'pushed'
                ? `Updated ${formatMonthYear(repo.pushed_at)}`
                : `Started ${formatMonthYear(repo.created_at)}`;
            const metaParts = [repo.language, dateLabel].filter(Boolean);

            projectElement.innerHTML = `
                <div class="project-icon">
                    <i class="fab fa-github"></i>
                </div>
                <div class="project-info">
                    <h3></h3>
                    <p class="project-description"></p>
                    <div class="project-meta"></div>
                </div>
            `;
            // Names and descriptions come from GitHub, so set them as text rather than HTML
            projectElement.querySelector('h3').textContent = displayName;
            projectElement.querySelector('.project-meta').textContent = metaParts.join(' · ');
            const descriptionElement = projectElement.querySelector('.project-description');
            if (repo.description && repo.description.trim() !== '') {
                descriptionElement.textContent = repo.description;
            } else {
                descriptionElement.remove();
            }

            projectsList.appendChild(projectElement);
        });
        console.log(`Loaded ${repos.length} projects from GitHub successfully`);
    } catch (error) {
        console.error('Error loading projects:', error);
        // Most likely GitHub's limit of 60 requests an hour per visitor; the link below still works
        projectsList.innerHTML = '<p class="projects-error">My projects couldn\'t be loaded from GitHub just now. You can see them all on my GitHub profile below.</p>';
    }
}

// "2026-10-28T14:03:00Z" -> "Oct 2026"
function formatMonthYear(isoDate) {
    return new Date(isoDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}
