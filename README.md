# Whistle

## Deploy
1. Put this folder in a GitHub repo, then in Netlify choose Add new project and import it.
   (Or run: npx netlify-cli deploy --prod). Drag-and-drop may not build the function.
2. In the site's environment variables add:
   - OPENAI_API_KEY (required)
   - APP_PASSCODE (strongly advised: stops strangers spending your credits)
   - OPENAI_MODEL (optional, default gpt-6-luna)
3. Redeploy.

Never put the API key in index.html.
