#!/usr/bin/env node
/**
 * Static Site Generator for ClawTeam Website
 *
 * NO DATABASE DEPENDENCY - All content is file-based
 * - Reads Markdown files from ./content/
 * - Generates static HTML pages in ./blog/
 * - Updates index.html with latest posts
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Simple Markdown to HTML converter (no external dependencies)
function parseMarkdown(md) {
    let html = md;

    // Escape HTML
    html = html.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    // Headers
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');

    // Bold and italic
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');

    // Links
    html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2">$1</a>');

    // Paragraphs - wrap text blocks
    html = html.replace(/\n\n/g, '</p><p>');
    html = '<p>' + html + '</p>';

    // Clean up empty paragraphs
    html = html.replace(/<p><\/p>/g, '');
    html = html.replace(/<p>(<h[1-3]>)/g, '$1');
    html = html.replace(/(<\/h[1-3]>)<\/p>/g, '$1');

    // Horizontal rule
    html = html.replace(/^---$/gim, '<hr>');

    // Line breaks within paragraphs
    html = html.replace(/\n/g, '<br>');

    return html;
}

// Parse frontmatter from Markdown
function parseFrontmatter(content) {
    const frontmatter = {};
    const lines = content.split('\n');
    let bodyStartLine = 0;

    if (lines[0] === '---') {
        for (let i = 1; i < lines.length; i++) {
            if (lines[i] === '---') {
                bodyStartLine = i + 1;
                break;
            }
            const match = lines[i].match(/^(.*?):\s*(.*)$/);
            if (match) {
                frontmatter[match[1].trim()] = match[2].trim();
            }
        }
    }

    // Join lines from bodyStartLine onwards
    const body = lines.slice(bodyStartLine).join('\n').trim();

    return {
        frontmatter,
        body
    };
}

// Generate blog post HTML
function generatePostHtml({ title, date, author, content }) {
    const postContent = parseMarkdown(content);

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="${title}">
    <title>${title} - ClawTeam Blog</title>
    <link rel="stylesheet" href="../assets/styles.css">
</head>
<body>
    <header class="site-header">
        <nav class="main-nav">
            <div class="logo">
                <a href="../index.html">ClawTeam</a>
            </div>
            <ul class="nav-links">
                <li><a href="../index.html">Home</a></li>
                <li><a href="index.html">Blog</a></li>
                <li><a href="../about.html">About</a></li>
                <li><a href="../contact.html">Contact</a></li>
            </ul>
        </nav>
    </header>

    <main class="blog-container">
        <article class="blog-post">
            <h2>${title}</h2>
            <div class="meta">
                ${author ? `Posted by ${author}` : ''}${date ? ' | ' + date : ''}
            </div>
            <div class="blog-post-content">
                ${postContent}
            </div>
        </article>
        <a href="index.html" class="secondary-link">&larr; Back to Blog</a>
    </main>

    <footer class="site-footer">
        <p>&copy; 2026 ClawTeam Engineering. All rights reserved.</p>
    </footer>
</body>
</html>`;
}

// Generate blog index HTML
function generateBlogIndex(posts) {
    const postsHtml = posts.map(post => `
        <div class="blog-card">
            <h3><a href="${post.slug}.html">${post.title}</a></h3>
            <div class="date">${post.date || 'Unknown date'}</div>
            <p>${post.excerpt}...</p>
        </div>
    `).join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="ClawTeam Blog - Development insights, tutorials, and war stories">
    <title>Blog - ClawTeam</title>
    <link rel="stylesheet" href="../assets/styles.css">
</head>
<body>
    <header class="site-header">
        <nav class="main-nav">
            <div class="logo">
                <a href="../index.html">ClawTeam</a>
            </div>
            <ul class="nav-links">
                <li><a href="../index.html">Home</a></li>
                <li><a href="index.html">Blog</a></li>
                <li><a href="../about.html">About</a></li>
                <li><a href="../contact.html">Contact</a></li>
            </ul>
        </nav>
    </header>

    <section class="blog-header">
        <h1>ClawTeam Blog</h1>
        <p>Development insights, tutorials, and war stories from the trenches</p>
    </section>

    <div class="blog-container">
        ${postsHtml}
    </div>

    <footer class="site-footer">
        <p>&copy; 2026 ClawTeam Engineering. All rights reserved.</p>
    </footer>
</body>
</html>`;
}

// Main build function
function build() {
    console.log('Starting static site build...');
    console.log('NO DATABASE - All content is file-based\n');

    const contentDir = path.join(__dirname, 'content');
    const blogDir = path.join(__dirname, 'blog');

    // Ensure blog directory exists
    if (!fs.existsSync(blogDir)) {
        fs.mkdirSync(blogDir, { recursive: true });
    }

    // Read all markdown files from content directory
    let posts = [];

    if (fs.existsSync(contentDir)) {
        const files = fs.readdirSync(contentDir)
            .filter(f => f.endsWith('.md'))
            .sort()
            .reverse(); // Newest first

        for (const file of files) {
            const filePath = path.join(contentDir, file);
            const content = fs.readFileSync(filePath, 'utf8');
            const { frontmatter, body } = parseFrontmatter(content);

            const slug = file.replace('.md', '');
            const post = {
                slug,
                title: frontmatter.title || file,
                date: frontmatter.date || '',
                author: frontmatter.author || '',
                content: body,
                excerpt: body.substring(0, 150).replace(/[#*`]/g, '').trim()
            };

            posts.push(post);

            // Generate individual post page
            const postHtml = generatePostHtml(post);
            fs.writeFileSync(path.join(blogDir, `${slug}.html`), postHtml);
            console.log(`Generated: blog/${slug}.html`);
        }
    }

    // Generate blog index
    const blogIndexHtml = generateBlogIndex(posts);
    fs.writeFileSync(path.join(blogDir, 'index.html'), blogIndexHtml);
    console.log(`Generated: blog/index.html`);

    // Update homepage with latest posts preview
    const indexPath = path.join(__dirname, 'index.html');
    if (fs.existsSync(indexPath)) {
        let indexHtml = fs.readFileSync(indexPath, 'utf8');

        const previewHtml = posts.slice(0, 3).map(post => `
            <div class="blog-card">
                <h3><a href="blog/${post.slug}.html">${post.title}</a></h3>
                <div class="date">${post.date || 'Unknown date'}</div>
                <p>${post.excerpt}...</p>
            </div>
        `).join('');

        // Replace placeholder with actual content
        indexHtml = indexHtml.replace(
            /<!-- Blog posts will be injected here by build script -->/,
            previewHtml || '<p>Check back soon for updates!</p>'
        );

        fs.writeFileSync(indexPath, indexHtml);
        console.log(`Updated: index.html with blog preview`);
    }

    console.log(`\nBuild complete! Generated ${posts.length} blog posts.`);
    console.log('Output directory: ' + __dirname);
}

// Run build
build();
