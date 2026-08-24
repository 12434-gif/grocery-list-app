# Grocery List App - Vercel Deployment Setup Guide

## Prerequisites
- MongoDB Atlas account (free tier available)
- Vercel account connected to your GitHub

## Step 1: Set Up MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Create a database user with username and password
4. Whitelist your IP address (or use 0.0.0.0/0 for development)
5. Get your connection string: `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>?retryWrites=true&w=majority`

## Step 2: Local Development

1. Update `.env.local` in the root directory with your MongoDB URI:
   ```
   MONGO_URI=mongodb+srv://your_username:your_password@your_cluster.mongodb.net/grocery_db?retryWrites=true&w=majority
   PORT=5000
   ```

2. Update `frontend/.env.local`:
   ```
   VITE_API_URL=http://localhost:5000
   ```

3. Install dependencies:
   ```bash
   npm run install-all
   ```

4. Start the development servers:
   ```bash
   npm start
   ```

## Step 3: Deploy to Vercel

1. Push your code to GitHub
2. Go to [Vercel](https://vercel.com)
3. Import your repository
4. Add Environment Variables in Vercel Project Settings:
   - Key: `MONGO_URI`
   - Value: `mongodb+srv://your_username:your_password@your_cluster.mongodb.net/grocery_db?retryWrites=true&w=majority`
5. Deploy!

## Step 4: Update Frontend for Production

After Vercel deployment, update your frontend environment:

In Vercel Project Settings, add:
- Key: `VITE_API_URL`
- Value: `https://your-vercel-domain.vercel.app/api` (your backend API endpoint)

## Important Notes

- **Never commit** `.env` or `.env.local` files (they're in .gitignore)
- Keep your MongoDB credentials secure
- Use environment variables for all sensitive data
- Test locally before deploying to Vercel

## Troubleshooting

### Data not persisting
- Check that `MONGO_URI` is set correctly in Vercel environment variables
- Verify MongoDB Atlas firewall allows Vercel IP addresses

### API connection errors
- Ensure `VITE_API_URL` matches your deployed backend URL
- Check browser console for CORS errors
- Verify backend is running and accessible

### Local development issues
- Run `npm run install-all` to install all dependencies
- Ensure MongoDB is accessible from your machine
- Check that ports 5000 (backend) and 5173 (frontend) are available
