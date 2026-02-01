#!/bin/bash

# Generate secrets
AUTH_SECRET=$(openssl rand -base64 32)
AUTH_SECRET_1=$(openssl rand -base64 32)
AUTH_SECRET_2=$(openssl rand -base64 32)

echo "Setting up Convex environment variables..."
echo ""
echo "AUTH_SECRET=$AUTH_SECRET"
echo "AUTH_SECRET_1=$AUTH_SECRET_1"
echo "AUTH_SECRET_2=$AUTH_SECRET_2"
echo ""

# Set them in Convex
npx convex env set AUTH_SECRET "$AUTH_SECRET"
npx convex env set AUTH_SECRET_1 "$AUTH_SECRET_1"
npx convex env set AUTH_SECRET_2 "$AUTH_SECRET_2"

echo ""
echo "✅ Auth secrets configured!"
echo ""
echo "⚠️  You still need to set your Google OAuth credentials:"
echo "npx convex env set AUTH_GOOGLE_ID \"your-client-id.apps.googleusercontent.com\""
echo "npx convex env set AUTH_GOOGLE_SECRET \"your-client-secret\""
