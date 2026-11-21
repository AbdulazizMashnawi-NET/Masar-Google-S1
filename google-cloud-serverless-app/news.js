#!/usr/bin/env node

/**
 * Google News CLI
 * Fetches the latest headlines from Google News RSS feeds directly into your terminal.
 */

const https = require('https');

// Parse simple CLI arguments
const args = process.argv.slice(2);
let searchQuery = '';
let topic = '';
let count = 10;

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--search' || args[i] === '-s') {
    searchQuery = args[i + 1] || '';
    i++;
  } else if (args[i] === '--topic' || args[i] === '-t') {
    topic = (args[i + 1] || '').toUpperCase();
    i++;
  } else if (args[i] === '--count' || args[i] === '-c') {
    count = parseInt(args[i + 1], 10) || 10;
    i++;
  } else if (args[i] === '--help' || args[i] === '-h') {
    printHelp();
    process.exit(0);
  }
}

function printHelp() {
  console.log(`
\x1b[1m\x1b[36mGoogle News CLI\x1b[0m
Usage:
  node news.js [options]

Options:
  -s, --search <keyword>   Search news for a specific term
  -t, --topic <topic>      Topic (e.g. TECHNOLOGY, BUSINESS, SCIENCE, SPORTS, HEALTH)
  -c, --count <number>     Number of headlines to display (default: 10)
  -h, --help               Display this help guide

Examples:
  node news.js
  node news.js --search "Artificial Intelligence"
  node news.js --topic TECHNOLOGY --count 5
`);
}

// Build Google News RSS URL
function buildUrl() {
  const base = 'https://news.google.com/rss';
  if (searchQuery) {
    return `${base}/search?q=${encodeURIComponent(searchQuery)}&hl=en-US&gl=US&ceid=US:en`;
  }
  if (topic) {
    const topicMap = {
      TECH: 'TECHNOLOGY',
      TECHNOLOGY: 'TECHNOLOGY',
      BUSINESS: 'BUSINESS',
      SCIENCE: 'SCIENCE',
      SPORTS: 'SPORTS',
      HEALTH: 'HEALTH',
      ENTERTAINMENT: 'ENTERTAINMENT',
      WORLD: 'WORLD'
    };
    const validTopic = topicMap[topic] || topic;
    return `${base}/headlines/section/topic/${validTopic}?hl=en-US&gl=US&ceid=US:en`;
  }
  return `${base}?hl=en-US&gl=US&ceid=US:en`;
}

// Simple XML Item Extractor (No external dependencies required)
function parseRssXml(xmlText) {
  const items = [];
  const itemMatches = xmlText.match(/<item>([\s\S]*?)<\/item>/g) || [];

  for (const itemXml of itemMatches) {
    const titleMatch = itemXml.match(/<title>([\s\S]*?)<\/title>/);
    const linkMatch = itemXml.match(/<link>([\s\S]*?)<\/link>/);
    const pubDateMatch = itemXml.match(/<pubDate>([\s\S]*?)<\/pubDate>/);
    const sourceMatch = itemXml.match(/<source[^>]*>([\s\S]*?)<\/source>/);

    const title = titleMatch ? cleanText(titleMatch[1]) : 'No Title';
    const link = linkMatch ? linkMatch[1].trim() : '';
    const pubDate = pubDateMatch ? pubDateMatch[1].trim() : '';
    const source = sourceMatch ? cleanText(sourceMatch[1]) : '';

    items.push({ title, link, pubDate, source });
  }

  return items;
}

function cleanText(text) {
  return text
    .replace(/<!\[CDATA\[(.*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function fetchNews() {
  const url = buildUrl();
  const label = searchQuery
    ? `Search Results for "${searchQuery}"`
    : topic
    ? `Headlines for Topic: ${topic}`
    : 'Top Stories';

  console.log(`\n\x1b[1m\x1b[32m=== Google News: ${label} ===\x1b[0m\n`);

  https.get(url, (res) => {
    let data = '';

    res.on('data', (chunk) => {
      data += chunk;
    });

    res.on('end', () => {
      const articles = parseRssXml(data);

      if (articles.length === 0) {
        console.log('\x1b[33mNo news articles found for this query.\x1b[0m\n');
        return;
      }

      articles.slice(0, count).forEach((article, index) => {
        const num = `\x1b[36m[${index + 1}]\x1b[0m`;
        const source = article.source ? ` \x1b[90m(${article.source})\x1b[0m` : '';
        const date = article.pubDate ? ` \x1b[33m• ${new Date(article.pubDate).toLocaleString()}\x1b[0m` : '';

        console.log(`${num} \x1b[1m${article.title}\x1b[0m${source}${date}`);
        if (article.link) {
          console.log(`    \x1b[4m\x1b[34m${article.link}\x1b[0m`);
        }
        console.log('');
      });

      console.log(`\x1b[90mShowing ${Math.min(articles.length, count)} of ${articles.length} headlines.\x1b[0m\n`);
    });
  }).on('error', (err) => {
    console.error(`\x1b[31mError fetching Google News: ${err.message}\x1b[0m`);
  });
}

fetchNews();
