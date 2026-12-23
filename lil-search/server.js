const express = require('express');
const cheerio = require('cheerio');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(__dirname));

app.get('/search', async (req, res) => {
  const query = String(req.query.query || '').trim();

  if (!query) {
    return res.status(400).json({ error: 'Please enter a search term.' });
  }

  try {
    const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;

    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 LilSearch/1.0' }
    });

    if (!response.ok) {
      throw new Error(`Search provider returned ${response.status}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    const results = $('.result').map((_, element) => {
      const item = $(element);
      const link = item.find('.result__title a').first();

      return {
        title: link.text().trim(),
        url: link.attr('href'),
        snippet: item.find('.result__snippet').text().trim()
      };
    }).get().filter(result => result.title && result.url).slice(0, 10);

    res.json({ results });
  } catch (error) {
    console.error(error);
    res.status(502).json({
      error: 'Search is unavailable right now. Please try again later.'
    });
  }
});

app.listen(PORT, () => {
  console.log(`Lil' Search is running on port ${PORT}`);
});
