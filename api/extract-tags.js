// Vercel Serverless Function
// This code runs on Vercel's servers, not in the user's browser.

export default async function handler(request, response) {
    // 1. Get the video URL that the frontend sends.
    const videoUrl = request.query.url;

    if (!videoUrl) {
        return response.status(400).json({ error: 'Video URL is required' });
    }

    // 2. Extract the unique video ID from the URL.
    let videoId;
    try {
        const urlObject = new URL(videoUrl);
        if (urlObject.hostname === 'youtu.be') {
            videoId = urlObject.pathname.slice(1);
        } else {
            videoId = urlObject.searchParams.get('v');
        }
        if (!videoId) {
            throw new Error('Could not find video ID');
        }
    } catch (error) {
        return response.status(400).json({ error: 'Invalid or malformed YouTube URL' });
    }

    // 3. Get your secret API key. Vercel provides this from your settings.
    const apiKey = process.env.YOUTUBE_API_KEY;

    // 4. Prepare the request to the official YouTube API.
    const apiUrl = `https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${videoId}&key=${apiKey}`;

    // 5. Execute the request and handle the response.
    try {
        const youtubeResponse = await fetch(apiUrl);
        if (!youtubeResponse.ok) {
            const errorData = await youtubeResponse.json();
            console.error('YouTube API Error:', errorData);
            return response.status(500).json({ error: 'Failed to fetch data from YouTube. Check the video URL and your API key.' });
        }

        const data = await youtubeResponse.json();

        // 6. Pull the tags out of the data and send them back to the frontend.
        // If the video has no tags, send an empty array.
        const tags = data.items?.[0]?.snippet?.tags || [];
        
        return response.status(200).json({ tags });

    } catch (error) {
        console.error('Server Error:', error);
        return response.status(500).json({ error: 'An internal server error occurred' });
    }
}
