# YouTube comment analyzer

Open the Chrome extension on a YouTube watch page to see how the discussion breaks down into positive, neutral and negative comments. The popup shows a distribution chart, monthly trends, a word cloud and the first 25 classified comments.

## Local setup

1. Start the [Flask backend](https://github.com/saurav3k2/yt-comment-sentiment-analysis) at `http://localhost:5000` with a matching model and TF-IDF vectorizer.
2. Download this repository. Open `chrome://extensions`, enable Developer mode and choose **Load unpacked**. Select the directory containing [manifest.json](manifest.json).
3. Open a public video using a URL beginning with `https://www.youtube.com/watch?v=`. Select the extension, enter your own restricted YouTube Data API key in the popup and click **Analyze**. Keep the popup open while the request runs.

The popup clears the key field on submission and does not save the key. Use it only on a trusted device. Only the YouTube API receives the key. Comment text and publication times go to the local prediction service. Author IDs stay in the popup for counting unique commenters.

## Interpret the results

The extension requests up to 500 nonblank top-level comments in API order. Replies and comments outside this sample do not contribute to the score. A score of 5/10 means the mean label is zero, which can reflect neutral comments or an equal mix of positive and negative reactions. It is not an accuracy or satisfaction percentage.

## Offline verification

Run `node --test popup.test.cjs` with Node.js 20 or later. The tests simulate the tab, popup and network responses without a key, a running server or a Chrome installation.
