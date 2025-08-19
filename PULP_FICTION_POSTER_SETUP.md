# Setting Up the Pulp Fiction Movie Poster

## Overview
This guide will help you add the Pulp Fiction movie poster to your movie booking application. The application currently has a Pulp Fiction movie entry but is missing the poster and other movie details.

## Current Status
- ✅ Pulp Fiction movie exists in the database
- ❌ Missing poster, genre, duration, and rating fields
- ❌ Frontend expects these fields but they don't exist in the database

## Step 1: Add Missing Database Columns

### Option A: Using Supabase Dashboard (Recommended)
1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Go to **SQL Editor** in the left sidebar
4. Copy and paste the contents of `add_movie_columns.sql`
5. Click **Run** to execute the SQL

### Option B: Using Supabase CLI
If you have Supabase CLI installed:
```bash
supabase db push
```

## Step 2: Add the Pulp Fiction Poster Image

### Option A: Save Image to Uploads Folder
1. Download the Pulp Fiction movie poster image
2. Save it as `pulp-fiction-poster.jpg` in the `server/uploads/` folder
3. The image should be approximately 300x450 pixels for optimal display

### Option B: Use External URL
If you prefer to host the image elsewhere:
1. Upload the image to an image hosting service (Imgur, Cloudinary, etc.)
2. Update the poster URL in the database to point to the external URL

## Step 3: Verify the Setup

### Check Database
After running the SQL, verify the columns were added:
```sql
SELECT id, title, genre, duration, rating, poster FROM movies ORDER BY id;
```

### Check API Response
Test the API endpoint:
```bash
curl http://localhost:5001/api/movies | jq '.[0]'
```

### Check Frontend
1. Start your frontend application
2. Navigate to the Movies page
3. Verify Pulp Fiction displays with:
   - Poster image
   - Genre: Crime
   - Duration: 154 min
   - Rating: R

## Expected Result

After completing the setup, the Pulp Fiction movie should display like this:

```
Title: Pulp Fiction
Genre: Crime
Duration: 154 min
Rating: R
Poster: [Pulp Fiction movie poster image]
Price: ₹120
Available Seats: 132
```

## Troubleshooting

### If columns still don't exist:
1. Check if you have the right permissions in Supabase
2. Verify the SQL executed without errors
3. Try adding columns one by one

### If poster doesn't display:
1. Check the file path in `server/uploads/`
2. Verify the image file exists and is readable
3. Check browser console for any 404 errors

### If frontend shows errors:
1. Check browser console for JavaScript errors
2. Verify the API is returning the expected data
3. Check if the Movie model is handling missing fields gracefully

## File Structure
```
final/
├── server/
│   ├── uploads/
│   │   └── pulp-fiction-poster.jpg  ← Add your poster here
│   └── models/
│       └── Movie.js                 ← Already updated to handle missing fields
├── add_movie_columns.sql            ← SQL to run in Supabase
└── PULP_FICTION_POSTER_SETUP.md    ← This file
```

## Next Steps
Once the poster is working:
1. Add posters for other movies (The Dark Knight, Fight Club)
2. Consider adding more movie details (cast, director, release year)
3. Implement image upload functionality in the admin panel

## Support
If you encounter issues:
1. Check the Supabase logs in your dashboard
2. Verify the database connection in your server logs
3. Test the API endpoints individually 